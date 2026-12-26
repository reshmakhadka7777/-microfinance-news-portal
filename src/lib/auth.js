
import { SignJWT, jwtVerify } from "jose";

// Read the secret from .env.local
const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT_SECRET is missing from .env.local");
}

// Convert the secret into a format JOSE can use
const secretKey = new TextEncoder().encode(secret);

// Create an admin authentication token
export async function createAdminToken(username) {
  return await new SignJWT({
    username,
    role: "admin",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secretKey);
}

// Verify an admin authentication token
export async function verifyAdminToken(token) {
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (payload.role !== "admin" || typeof payload.username !== "string") {
      return null;
    }

    return payload;
  } catch (error) {
    return null;
  }
}
