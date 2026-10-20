import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/data";
import { statusLabel, type Status } from "@/lib/status";

const live = ["PLACED", "PACKED", "SHIPPED", "DELIVERED"] as const;

export default async function Dashboard() {
  const [toShip, revenue, count, low, recent] = await Promise.all([
    db.order.count({ where: { status: { in: ["PLACED", "PACKED"] } } }),
    db.order.aggregate({ _sum: { total: true }, where: { status: { in: [...live] } } }),
    db.order.count({ where: { status: { in: [...live] } } }),
    db.product.findMany({ where: { active: true, stock: { lte: 3 } }, orderBy: { stock: "asc" }, take: 8 }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const card = "rounded-3xl border border-line bg-surface p-5";
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={card}><p className="text-sm text-muted">To pack and ship</p><p className="mt-1 text-3xl">{toShip}</p></div>
        <div className={card}><p className="text-sm text-muted">Orders (all time)</p><p className="mt-1 text-3xl">{count}</p></div>
        <div className={card}><p className="text-sm text-muted">Sales (all time)</p><p className="mt-1 text-3xl">{rupees(revenue._sum.total ?? 0)}</p></div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="text-xl">Recent orders</h2>
          <ul className="mt-3 divide-y divide-line">
            {recent.length === 0 && <li className="py-3 text-muted">No orders yet.</li>}
            {recent.map((o) => (
              <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-accent">
                <span>{o.number} <span className="text-sm text-muted">{o.name}</span></span>
                <span className="text-sm">{rupees(o.total)} · {statusLabel[o.status as Status]}</span>
              </Link></li>
            ))}
          </ul>
        </section>
        <section className={card}>
          <h2 className="text-xl">Low stock</h2>
          <ul className="mt-3 divide-y divide-line">
            {low.length === 0 && <li className="py-3 text-muted">All products are well stocked.</li>}
            {low.map((p) => (
              <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex justify-between py-3 hover:text-accent"><span>{p.name}</span><span className="text-sm">{p.stock <= 0 ? "Sold out" : `${p.stock} left`}</span></Link></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
