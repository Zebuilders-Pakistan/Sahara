import type { PinAdapter } from "./types";

const ITERATIONS = 120_000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  return Uint8Array.from(hex.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16));
}

async function derive(pin: string, salt: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: saltBuffer, iterations: ITERATIONS, hash: "SHA-256" }, key, 256);
  return bytesToHex(new Uint8Array(bits));
}

export const webPin: PinAdapter = {
  createHash: async (pin) => {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    return { salt: bytesToHex(salt), hash: await derive(pin, salt) };
  },
  verify: async (pin, salt, hash) => {
    if (!/^[\da-f]{32}$/i.test(salt) || !/^[\da-f]{64}$/i.test(hash)) return false;
    return (await derive(pin, hexToBytes(salt))) === hash;
  },
};
