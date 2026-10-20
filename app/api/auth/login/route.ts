import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createCustomerSession, verifyPassword } from "@/lib/customer-auth";

const schema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) });
export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    await createCustomerSession(user.id);
    return NextResponse.json({ ok: true, redirect: "/account" });
  } catch (error) {
    console.error("Customer login failed", error);
    return NextResponse.json({ error: "We couldn't sign you in right now. Please try again." }, { status: 500 });
  }
}
