import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/customer-auth";
import { db } from "@/lib/db";
import SignOutButton from "@/components/SignOutButton";
export const metadata: Metadata = { title: "My account" };
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
export default async function AccountPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/login?next=/account");
  const orders = await db.order.findMany({ where: { userId: customer.id }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, number: true, status: true, paymentStatus: true, total: true, createdAt: true } });
  return <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="section-kicker">My account</p><h1 className="mt-2 text-4xl">Hello, {customer.name.split(" ")[0]}.</h1><p className="mt-2 text-muted">{customer.email}</p></div><SignOutButton /></div>
    <div className="mt-9 grid gap-6 md:grid-cols-[.8fr_1.2fr]">
      <div className="rounded-2xl border border-line bg-surface p-5"><h2 className="text-2xl">Account details</h2><dl className="mt-4 space-y-3 text-sm"><div><dt className="text-muted">Name</dt><dd className="font-semibold">{customer.name}</dd></div><div><dt className="text-muted">Email</dt><dd className="font-semibold break-all">{customer.email}</dd></div><div><dt className="text-muted">Member since</dt><dd className="font-semibold">{customer.createdAt.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</dd></div></dl><Link href="/#shop" className="btn btn-primary mt-6 w-full">Continue shopping</Link></div>
      <div className="rounded-2xl border border-line bg-surface p-5"><div className="flex items-center justify-between gap-3"><h2 className="text-2xl">Your orders</h2><Link href="/track" className="text-sm font-semibold text-accent">Track order</Link></div>
      {orders.length ? <div className="mt-4 divide-y divide-line">{orders.map(order => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-semibold">Order {order.number}</p><p className="text-xs text-muted">{order.createdAt.toLocaleDateString("en-IN")} · {order.paymentStatus.toLowerCase()}</p></div><div className="text-right"><p className="font-semibold">{money(order.total)}</p><Link className="text-xs text-accent underline-offset-4 hover:underline" href={`/order/${order.id}`}>View order</Link></div></div>)}</div> : <div className="mt-5 rounded-xl bg-soft p-5"><p className="font-semibold">No orders linked to this account yet.</p><p className="mt-1 text-sm text-muted">Orders placed before you signed in may not appear here.</p><Link href="/#shop" className="mt-3 inline-block text-sm font-semibold text-accent">Explore the collection →</Link></div>}</div>
    </div>
  </section>;
}
