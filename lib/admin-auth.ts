import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { createServiceClient } from "@/lib/supabase";

export const ADMIN_COOKIE = "vanth_admin";
export const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const MIN_SECRET_LENGTH = 32;

function getSecret(): string {
  const secret = process.env.ADMIN_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        `ADMIN_SECRET is missing or shorter than ${MIN_SECRET_LENGTH} characters. ` +
          "Refusing to run without a strong signing secret.",
      );
    }
    return "dev-fallback-secret-change-in-prod-0000000000";
  }
  return secret;
}

// --- password hashing -------------------------------------------------------
//
// Stored as `scrypt:<log2N>:<r>:<p>:<saltB64url>:<hashB64url>`. Colons, not
// `$`, because Next's dotenv loader expands `$NAME` inside .env values and
// would silently corrupt a `$`-delimited hash.

const SCRYPT = { log2N: 17, r: 8, p: 1, keyLen: 64, saltLen: 16 };

function scryptAsync(
  password: string,
  salt: Buffer,
  keyLen: number,
  opts: { N: number; r: number; p: number },
): Promise<Buffer> {
  // scrypt needs ~128·N·r bytes; raise Node's 32 MB default accordingly.
  const maxmem = 256 * opts.N * opts.r;
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLen, { ...opts, maxmem }, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SCRYPT.saltLen);
  const key = await scryptAsync(password, salt, SCRYPT.keyLen, {
    N: 2 ** SCRYPT.log2N,
    r: SCRYPT.r,
    p: SCRYPT.p,
  });
  return [
    "scrypt",
    SCRYPT.log2N,
    SCRYPT.r,
    SCRYPT.p,
    salt.toString("base64url"),
    key.toString("base64url"),
  ].join(":");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.trim().split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;

  const [, log2N, r, p, saltB64, hashB64] = parts;
  const N = 2 ** Number(log2N);
  const salt = Buffer.from(saltB64, "base64url");
  const expected = Buffer.from(hashB64, "base64url");
  if (!Number.isInteger(Number(log2N)) || Number(log2N) < 14 || Number(log2N) > 20) return false;
  if (!salt.length || !expected.length) return false;

  try {
    const actual = await scryptAsync(password, salt, expected.length, {
      N,
      r: Number(r),
      p: Number(p),
    });
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

// --- session token ----------------------------------------------------------
//
// `<issuedAt>.<nonce>.<subject>.<hmac>`. The subject is "owner" for the shared
// password, or `<admin_users.id>:<session_version>` for a personal account.

export type AdminRole = "OWNER" | "REVIEWER";
export type AdminSession = { id: string | null; name: string; role: AdminRole };

const SHARED = "owner";
/** Not available as a personal username, so the activity log is never ambiguous. */
export const SHARED_OWNER_NAME = "owner";
/** Usernames that mean the shared password. Browsers saved it under "vanth-admin". */
export const SHARED_USERNAMES = ["", SHARED_OWNER_NAME, "vanth-admin"];

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function signAdminToken(user?: { id: string; session_version: number }): string {
  const subject = user ? `${user.id}:${user.session_version}` : SHARED;
  const payload = `${Date.now()}.${randomBytes(16).toString("base64url")}.${subject}`;
  return `${payload}.${sign(payload)}`;
}

/** Returns the token's subject, or null if it is forged or expired. */
function readToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [issued, nonce, subject, sig] = parts;

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(sign(`${issued}.${nonce}.${subject}`));
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) return null;

  const age = Date.now() - Number(issued);
  return Number.isFinite(age) && age >= 0 && age <= TOKEN_TTL_MS ? subject : null;
}

/** Who is signed in. Personal accounts are re-read each time, so disabling one takes effect at once. */
export async function getAdmin(): Promise<AdminSession | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const subject = token ? readToken(token) : null;
  if (!subject) return null;
  if (subject === SHARED) return { id: null, name: SHARED_OWNER_NAME, role: "OWNER" };

  const [id, version] = subject.split(":");
  const { data } = await createServiceClient()
    .from("admin_users")
    .select("id, username, role")
    .eq("id", id)
    .eq("active", true)
    .eq("session_version", Number(version))
    .maybeSingle();
  return data ? { id: data.id, name: data.username, role: data.role as AdminRole } : null;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return (await getAdmin()) !== null;
}

/** For route handlers: the signed-in admin, or the response to send instead. */
export async function requireAdmin(role?: "OWNER"): Promise<AdminSession | NextResponse> {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (role && admin.role !== role) {
    return NextResponse.json({ error: "Only an owner can do this." }, { status: 403 });
  }
  return admin;
}

/** Checks the password of the account that is signed in, before a sensitive change. */
export async function confirmPassword(admin: AdminSession, password: unknown): Promise<boolean> {
  if (typeof password !== "string" || !password || password.length > 256) return false;
  let hash = process.env.ADMIN_PASSWORD_HASH;
  if (admin.id) {
    const { data } = await createServiceClient()
      .from("admin_users")
      .select("password_hash")
      .eq("id", admin.id)
      .maybeSingle();
    hash = data?.password_hash;
  }
  return hash ? verifyPassword(password, hash) : false;
}
