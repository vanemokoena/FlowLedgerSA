import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("Set AUTH_SECRET (32+ characters)");
  return new TextEncoder().encode(s);
}
export async function signIn(id: number) {
  const token = await new SignJWT({ id }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(key());
  (await cookies()).set("session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 604800 });
}
export async function businessId(): Promise<number> {
  const token = (await cookies()).get("session")?.value;
  try { return (await jwtVerify(token!, key())).payload.id as number; } catch { redirect("/login"); }
}
export async function currentId(): Promise<number | null> {
  const token = (await cookies()).get("session")?.value;
  try { return (await jwtVerify(token!, key())).payload.id as number; } catch { return null; }
}
export async function signOut() { (await cookies()).delete("session"); }
