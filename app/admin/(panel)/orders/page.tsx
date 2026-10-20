import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/data";
import { STATUSES, fmt, statusLabel, type Status } from "@/lib/status";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const valid = STATUSES.includes(status as Status);
  const orders = await db.order.findMany({ where: valid ? { status: status as Status } : {}, orderBy: { createdAt: "desc" }, take: 100 });
  const chip = (on: boolean) => `rounded-full border px-4 py-1.5 text-sm ${on ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface text-muted hover:border-ink"}`;
  return (
    <div>
      <h1 className="text-3xl">Orders</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/admin/orders" className={chip(!valid)}>All</Link>
        {STATUSES.map((s) => <Link key={s} href={`/admin/orders?status=${s}`} className={chip(status === s)}>{statusLabel[s]}</Link>)}
      </div>
      <ul className="mt-6 divide-y divide-line rounded-3xl border border-line bg-surface">
        {orders.length === 0 && <li className="p-5 text-muted">No orders.</li>}
        {orders.map((o) => (
          <li key={o.id}>
            <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-soft">
              <span>{o.number} <span className="text-sm text-muted">· {o.name} · {o.city}</span></span>
              <span className="text-sm text-muted">{fmt(o.createdAt)} · {o.paymentStatus === "PAID" ? "Paid" : "Unpaid"} · {rupees(o.total)} · <span className="text-ink">{statusLabel[o.status as Status]}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
