import "server-only";
import { randomInt } from "crypto";

// No 0/O or 1/I, so a code survives being read aloud or typed from a screenshot.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const block = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export const generateCode = () => `VANTH-${block()}-${block()}`;

export const CODES_PER_MEMBER = 3;
