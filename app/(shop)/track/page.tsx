import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Track your order" };

async function find(fd: FormData) {
  "use server";
  const number = String(fd.get("number") ?? "").trim().toUpperCase();
  const phone = String(fd.get("phone") ?? "").replace(/\D/g, "").slice(-10);
  const order = number && phone ? await db.order.findUnique({ where: { number } }) : null;
  if (!order || order.phone !== phone) redirect("/track?error=1");
  redirect(`/order/${order.id}`);
}

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <h1 className="text-3xl">Track your order</h1>
      <p className="mt-2 text-muted">Enter your order number and the mobile number you used.</p>
      <form action={find} className="mt-6 space-y-3">
        <input name="number" required placeholder="Order number, e.g. JH-AB123" aria-label="Order number" className="input uppercase" />
        <input name="phone" required inputMode="tel" placeholder="Mobile number" aria-label="Mobile number" className="input" />
        {error && <p role="alert" className="text-sm text-accent">We couldn’t find that order. Please check the details.</p>}
        <button className="btn btn-primary w-full">Track order</button>
      </form>
    </div>
  );
}
