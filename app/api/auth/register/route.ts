import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createCustomerSession, hashPassword } from "@/lib/customer-auth";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email").max(254),
  password: z.string().min(8, "Use at least 8 characters").max(128),
});

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check your details." }, { status: 400 });
    const name = parsed.data.name;
    const email = parsed.data.email.toLowerCase();
    const exists = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (exists) return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
    const user = await db.user.create({ data: { name, email, passwordHash: await hashPassword(parsed.data.password) }, select: { id: true } });
    await createCustomerSession(user.id);
    return NextResponse.json({ ok: true, redirect: "/account" });
  } catch (error) {
    console.error("Customer registration failed", error);
    return NextResponse.json({ error: "We couldn't create your account right now. Please try again." }, { status: 500 });
  }
}
