import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { FiBox, FiCheck, FiHome, FiPackage, FiTruck } from "react-icons/fi";
import Photo from "@/components/Photo";
import { db } from "@/lib/db";
import { rupees, waLink } from "@/lib/data";
import { statusLabel, type Status } from "@/lib/status";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };
export const dynamic = "force-dynamic";

const steps = [
  { s: "PLACED", icon: FiCheck }, { s: "PACKED", icon: FiPackage }, { s: "SHIPPED", icon: FiTruck }, { s: "DELIVERED", icon: FiHome },
] as const;

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const [{ id }, { new: isNew }] = await Promise.all([params, searchParams]);
  const o = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) notFound();
  const at = steps.findIndex((x) => x.s === o.status);
  const cancelled = o.status === "CANCELLED";

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      {isNew && !cancelled && (
        <div className="mb-8 rounded-3xl bg-accent-soft p-6 text-center">
          <FiBox size={30} className="mx-auto text-accent" />
          <h1 className="mt-2 text-3xl">Thank you, {o.name.split(" ")[0]}!</h1>
          <p className="mt-1 text-muted">{o.paymentStatus === "PAID" ? "Your payment is received. We will coordinate pickup or dispatch with you." : "Your order is awaiting payment confirmation."}</p>
        </div>
      )}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl">Order {o.number}</h2>
        <p className="text-sm text-muted">{o.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
      </div>

      <section className="mt-5 rounded-3xl border border-line bg-surface p-6">
        {cancelled || o.status === "PENDING" ? (
          <p className="text-lg">{statusLabel[o.status as Status]}</p>
        ) : (
          <ol className="grid grid-cols-4 gap-2 text-center">
            {steps.map(({ s, icon: Icon }, n) => (
              <li key={s} className={n <= at ? "text-accent" : "text-muted"}>
                <span className={`mx-auto grid h-11 w-11 place-items-center rounded-full border ${n <= at ? "border-accent bg-accent-soft" : "border-line"}`}><Icon size={18} /></span>
                <p className="mt-2 text-xs sm:text-sm">{statusLabel[s]}</p>
              </li>
            ))}
          </ol>
        )}
        {o.status === "PENDING" && <p className="mt-2 text-sm text-muted">We are waiting for your payment. If you already paid, this updates in a few minutes.</p>}
        {(o.courier || o.trackingId) && <p className="mt-5 border-t border-line pt-4 text-sm text-muted">Courier: {o.courier ?? "—"} · Tracking number: {o.trackingId ?? "—"}</p>}
      </section>

      <section className="mt-5 rounded-3xl border border-line bg-surface p-6">
        <ul className="space-y-4">
          {o.items.map((i) => (
            <li key={i.id} className="flex items-center gap-3">
              <div className="w-14 shrink-0 overflow-hidden rounded-xl"><Photo name={i.name} slug={i.name} src={i.image ?? undefined} /></div>
              <p className="flex-1 leading-snug">{i.name} <span className="text-muted">× {i.qty}</span></p>
              <p>{rupees(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rupees(o.subtotal)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Discount {o.couponCode && `(${o.couponCode})`}</dt><dd>−{rupees(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{o.shipping ? rupees(o.shipping) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-lg"><dt>Total</dt><dd>{rupees(o.total)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Payment</dt><dd>{o.paymentStatus === "PAID" ? "Paid online" : "Awaiting payment"}</dd></div>
        </dl>
      </section>

      <section className="mt-5 rounded-3xl border border-line bg-surface p-6 text-sm text-muted">
        <p className="text-base text-ink">Delivering to</p>
        <p className="mt-1">{o.name}, {o.phone}<br />{o.address}, {o.city}, {o.state} {o.pincode}</p><p className="mt-2">Pickup or courier arrangements will be confirmed with you.</p>
      </section>

      <a href={waLink(`Hello, I need help with order ${o.number}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-6">
        <FaWhatsapp size={18} /> Need help with this order?
      </a>
    </div>
  );
}
