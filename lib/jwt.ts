import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { Role } from "@/app/generated/prisma/enums";

// Kept free of `server-only` and `next/headers` on purpose so it can also be
// imported by `proxy.ts` (which runs on the Node.js runtime in Next.js 16).

export interface SessionPayload extends JWTPayload {
  userId: string;
  role: Role;
}

const secretKey = process.env.SESSION_SECRET;

if (!secretKey) {
  throw new Error("SESSION_SECRET environment variable is not set.");
}

const encodedKey = new TextEncoder().encode(secretKey);

export async function encryptSession(
  payload: SessionPayload,
  expiresAt: Date,
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(encodedKey);
}

export async function decryptSession(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify<SessionPayload>(token, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload;
  } catch {
    // Invalid/expired/tampered token.
    return null;
  }
}
