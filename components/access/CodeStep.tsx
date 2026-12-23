"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { SOCIAL_LINKS } from "@/lib/config/links";
import { Check, X, Lock, AlertTriangle, Loader2 } from "lucide-react";

interface CodeStepProps {
  onValidCode: (code: string) => void;
}

export function CodeStep({ onValidCode }: CodeStepProps) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "valid" | "locked" | "invalid">("idle");
  const [message, setMessage] = useState("");

  async function handleValidate() {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch(`/api/access/validate?code=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (data.valid) {
        trackEvent("access_code_valid");
        setStatus("valid");
        setMessage(data.message ?? "Code accepted.");
      } else if (data.state === "LOCKED") {
        trackEvent("access_code_rejected", { reason: "locked" });
        setStatus("locked");
        setMessage(data.message ?? "This code is currently locked.");
      } else {
        trackEvent("access_code_rejected", { reason: "invalid" });
        setStatus("invalid");
        setMessage(data.message ?? "Invalid access code.");
      }
    } catch {
      setStatus("invalid");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="access-code" className="block text-sm font-mono text-white/70 mb-2">
          Access Code
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="access-code"
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              if (status !== "idle") setStatus("idle");
            }}
            placeholder="VANTH-XXXX-XXXX"
            className="min-w-0 flex-1 bg-white/5 border border-white/15 rounded-sm px-4 py-3 text-white placeholder:text-white/45 font-mono text-sm focus:outline-none focus:border-white/60 transition-colors"
            onKeyDown={(e) => e.key === "Enter" && handleValidate()}
            disabled={status === "loading" || status === "valid"}
          />
          <button
            onClick={handleValidate}
            disabled={status === "loading" || !code.trim() || status === "valid"}
            className="min-h-11 justify-center px-5 py-3 rounded-sm bg-white text-black font-mono text-xs font-bold uppercase tracking-[0.18em] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/90 transition-colors flex items-center gap-2 shrink-0"
          >
            {status === "loading" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : "Validate"}
          </button>
        </div>
      </div>

      {status !== "valid" && (
        <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-white/70">
            <span className="font-semibold text-white">No code yet?</span> Codes are only shared
            through our official channels, and they are always free.
          </p>
          <div className="flex shrink-0 gap-3">
            <Button href={SOCIAL_LINKS.discord.url} external variant="secondary" size="sm">
              Discord
            </Button>
            <Button href={SOCIAL_LINKS.x.url} external variant="secondary" size="sm">
              X
            </Button>
          </div>
        </div>
      )}

      {status === "valid" && (
        <div className="flex items-start gap-3 p-4 bg-white/8 border border-white/15 rounded-sm">
          <Check className="w-4 h-4 text-white/70 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-white/70 text-sm font-semibold">{message}</p>
          </div>
          <button
            onClick={() => onValidCode(code.trim().toUpperCase())}
            className="px-4 py-1.5 rounded-sm bg-white text-black text-sm font-semibold hover:bg-white/90 transition-colors shrink-0"
          >
            Continue →
          </button>
        </div>
      )}

      {status === "locked" && (
        <div className="flex items-start gap-3 p-4 bg-white/5 border border-white/10 rounded-sm">
          <Lock className="w-4 h-4 text-white/50 shrink-0 mt-0.5" />
          <p className="text-white/50 text-sm">{message}</p>
        </div>
      )}

      {status === "invalid" && (
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-4 bg-white/5 border border-white/10 rounded-sm">
            <X className="w-4 h-4 text-white/50 shrink-0 mt-0.5" />
            <p className="text-white/50 text-sm">{message}</p>
          </div>
          <div className="flex items-start gap-3 p-4 bg-white/3 border border-white/8 rounded-sm">
            <AlertTriangle className="w-4 h-4 text-white/60 shrink-0 mt-0.5" />
            <p className="text-white/60 text-xs">
              <span className="text-white/55 font-semibold">Stay safe:</span>{" "}
              Access codes are distributed only through official VANTH channels. Never pay for an access code.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
