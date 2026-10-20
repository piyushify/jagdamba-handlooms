import Link from "next/link";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { db } from "@/lib/db";
import { rupees } from "@/lib/data";
import { STATUSES, fmt, statusLabel } from "@/lib/status";
import { updateOrder } from "@/app/admin/actions";

export default async function OrderAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const o = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) notFound();
  const card = "rounded-3xl border border-line bg-surface p-5";
  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="text-sm text-muted hover:text-ink">← All orders</Link>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl">Order {o.number}</h1>
        <p className="text-sm text-muted">{fmt(o.createdAt)}</p>
      </div>
      {saved && <p className="rounded-2xl bg-accent-soft p-3 text-sm">Saved.</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <h2 className="text-xl">Customer</h2>
          <p className="mt-2 text-muted">{o.name}<br />{o.phone}{o.email && <><br />{o.email}</>}<br />{o.address}, {o.city}, {o.state} {o.pincode}</p>
          <a href={`https://wa.me/91${o.phone}?text=${encodeURIComponent(`Hello ${o.name}, about your order ${o.number} from Jagdamba Handlooms:`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-4"><FaWhatsapp /> WhatsApp customer</a>
        </section>

        <form action={updateOrder} className={`${card} space-y-3`}>
          <h2 className="text-xl">Update order</h2>
          <input type="hidden" name="id" value={o.id} />
          <label className="block text-sm text-muted">Status
            <select name="status" defaultValue={o.status} className="input mt-1 text-ink">{STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}</select>
          </label>
          <input name="courier" defaultValue={o.courier ?? ""} placeholder="Courier name (e.g. India Post, DTDC)" aria-label="Courier" className="input" />
          <input name="trackingId" defaultValue={o.trackingId ?? ""} placeholder="Tracking number" aria-label="Tracking number" className="input" />
          <button className="btn btn-primary w-full">Save</button>
          <p className="text-xs text-muted">Cancelling puts the items back in stock. Refund paid online orders from your Razorpay dashboard. Customers get an email when you mark shipped.</p>
        </form>
      </div>

      <section className={card}>
        <ul className="divide-y divide-line">
          {o.items.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2"><span>{i.name} × {i.qty}</span><span>{rupees(i.price * i.qty)}</span></li>)}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm text-muted">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{rupees(o.subtotal)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between"><dt>Discount {o.couponCode}</dt><dd>−{rupees(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Delivery</dt><dd>{rupees(o.shipping)}</dd></div>
          
          <div className="flex justify-between text-lg text-ink"><dt>Total</dt><dd>{rupees(o.total)}</dd></div>
          <div className="flex justify-between"><dt>Payment</dt><dd>{o.paymentMethod} · {o.paymentStatus}{o.razorpayPaymentId && ` · ${o.razorpayPaymentId}`}</dd></div>
        </dl>
      </section>
    </div>
  );
}
