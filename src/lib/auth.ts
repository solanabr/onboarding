import { SignJWT, jwtVerify, JWTPayload } from "jose";
import type { AdminRole } from "@/lib/models/Admin";

const getSecret = (): Uint8Array => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not set");
  return new TextEncoder().encode(secret);
};

export interface AdminTokenPayload extends JWTPayload {
  username: string;
  role: AdminRole;
  adminId: string;
}

export async function signAdminToken(
  username: string,
  role: AdminRole,
  adminId: string
): Promise<string> {
  return new SignJWT({ username, role, adminId } satisfies AdminTokenPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecret());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminTokenPayload> {
  const { payload } = await jwtVerify(token, getSecret());
  return payload as AdminTokenPayload;
}
