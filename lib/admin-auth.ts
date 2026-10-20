import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeEqual } from "./payments";

const sign = (v: string) => crypto.createHmac("sha256", process.env.ADMIN_SECRET ?? "").update(v).digest("hex");

export async function adminLogin(password: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !process.env.ADMIN_SECRET || !safeEqual(password, real)) return false;
  const exp = String(Date.now() + 7 * 24 * 3600 * 1000);
  (await cookies()).set("admin", `${exp}.${sign(exp)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 7 * 24 * 3600 });
  return true;
}
export async function adminLogout() { (await cookies()).delete("admin"); }

export async function isAdmin() {
  const v = (await cookies()).get("admin")?.value;
  if (!v || !process.env.ADMIN_SECRET) return false;
  const [exp, sig] = v.split(".");
  return !!exp && !!sig && Number(exp) > Date.now() && safeEqual(sig, sign(exp));
}
export async function requireAdmin() { if (!(await isAdmin())) redirect("/admin/login"); }
