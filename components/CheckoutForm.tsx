"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiCreditCard, FiLock, FiTruck } from "react-icons/fi";
import Photo from "./Photo";
import { useCart, useHydrated } from "@/lib/store";
import { rupees, site } from "@/lib/data";
import type { Quote } from "@/lib/pricing";

type Q = Quote & { onlineEnabled?: boolean };
declare global { interface Window { Razorpay?: any } } // eslint-disable-line @typescript-eslint/no-explicit-any

const loadRazorpay = () => new Promise<boolean>((resolve) => {
  if (window.Razorpay) return resolve(true);
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => resolve(true); s.onerror = () => resolve(false);
  document.body.appendChild(s);
});
const post = (url: string, body: unknown, signal?: AbortSignal) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });

export default function CheckoutForm({ customer }: { customer: { name: string; email: string } | null }) {
  const router = useRouter();
  const ready = useHydrated();
  const { lines, clear } = useCart();
  const [f, setF] = useState({ name: customer?.name ?? "", phone: "", email: customer?.email ?? "", address: "", city: "", state: "", pincode: "" });
  const [method, setMethod] = useState<"ONLINE">("ONLINE");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [quote, setQuote] = useState<Q | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const key = JSON.stringify(lines.map((l) => [l.id, l.qty]));
  useEffect(() => {
    if (!lines.length) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      post("/api/quote", { items: lines.map((l) => ({ id: l.id, qty: l.qty })), pincode: /^\d{6}$/.test(f.pincode) ? f.pincode : undefined, method, coupon: coupon || undefined }, ctl.signal)
        .then((r) => r.json()).then(setQuote).catch(() => {});
    }, 250);
    return () => { clearTimeout(t); ctl.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, f.pincode, method, coupon]);

  async function place(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const res = await post("/api/checkout", {
      items: lines.map((l) => ({ id: l.id, qty: l.qty })), method, coupon: coupon || undefined,
      customer: { ...f, phone: f.phone.replace(/\D/g, "").slice(-10) },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Something went wrong. Please try again."); setBusy(false); return; }
    const done = () => { clear(); router.push(`/order/${data.orderId}?new=1`); };

    if (!(await loadRazorpay())) { setError("Could not open the payment window. Please check your connection."); setBusy(false); return; }
    const rzp = new window.Razorpay({
      key: data.key, amount: data.amount, currency: "INR", name: site.name, description: `Order ${data.number}`, order_id: data.razorpayOrderId,
      prefill: { name: f.name, contact: f.phone, email: f.email }, theme: { color: "#C8372D" },
      modal: { ondismiss: () => setBusy(false) },
      handler: async (r: Record<string, string>) => {
        const v = await post("/api/payment/verify", { orderId: data.orderId, ...r });
        if (v.ok) return done();
        setError(`We received your payment but could not confirm it yet. Please contact us with order ${data.number}.`); setBusy(false);
      },
    });
    rzp.on("payment.failed", () => { setError("Payment failed. You can try again."); setBusy(false); });
    rzp.open();
  }

  if (!ready) return null;
  if (!lines.length)
    return (
      <div className="py-16 text-center">
        <p className="text-xl">Your cart is empty</p>
        <Link href="/#shop" className="btn btn-primary mt-5">Continue shopping</Link>
      </div>
    );

  const card = "rounded-3xl border border-line bg-surface p-5 sm:p-6";
  const subtotal = quote?.subtotal ?? lines.reduce((n, l) => n + l.price * l.qty, 0);

  return (
    <form onSubmit={place} className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-6">
        <section className={card}>
          <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-xl">Your details</h2><p className="mt-1 text-sm text-muted">An account is optional. You can place an order as a guest.</p></div>{!customer && <Link href="/login?next=%2Fcheckout" className="text-sm font-semibold text-accent underline-offset-4 hover:underline">Sign in to prefill details</Link>}</div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input required placeholder="Full name" aria-label="Full name" value={f.name} onChange={set("name")} className="input" autoComplete="name" />
            <input required placeholder="Mobile number" aria-label="Mobile number" inputMode="tel" value={f.phone} onChange={set("phone")} className="input" autoComplete="tel" />
            <input type="email" placeholder="Email (optional, for order updates)" aria-label="Email" value={f.email} onChange={set("email")} className="input sm:col-span-2" autoComplete="email" />
            <textarea required rows={2} placeholder="Address (house, street, area)" aria-label="Address" value={f.address} onChange={set("address")} className="input sm:col-span-2" autoComplete="street-address" />
            <input required placeholder="City" aria-label="City" value={f.city} onChange={set("city")} className="input" autoComplete="address-level2" />
            <input required placeholder="State" aria-label="State" value={f.state} onChange={set("state")} className="input" autoComplete="address-level1" />
            <input required placeholder="Pincode" aria-label="Pincode" inputMode="numeric" maxLength={6} value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value.replace(/\D/g, "") })} className="input" autoComplete="postal-code" />
          </div>
          {quote?.eta && <p className="mt-3 flex items-center gap-2 text-sm text-muted"><FiTruck /> Delivery to {quote.zone} in {quote.eta}</p>}
        </section>

        <section className={card}>
          <h2 className="text-xl">Payment and collection</h2>
          <div className="mt-4 rounded-2xl border border-accent bg-accent-soft p-4">
            <p className="flex items-center gap-2 font-semibold"><FiCreditCard /> Pay online</p>
            <p className="mt-1 text-sm text-muted">UPI, cards and netbanking through Razorpay. Payment is required before pickup or dispatch.</p>
          </div>
          <div className="mt-3 rounded-2xl border border-line p-4">
            <p className="font-semibold">Pickup or courier</p>
            <p className="mt-1 text-sm text-muted">After payment, we will coordinate collection with you. Shop pickup can be arranged where practical; otherwise, we will confirm courier or parcel options with you. Please wait for confirmation before assuming a delivery method.</p>
          </div>
        </section>
      </div>

      <aside className={`${card} h-fit lg:sticky lg:top-24`}>
        <h2 className="text-xl">Order summary</h2>
        <ul className="mt-4 space-y-3">
          {lines.map((l) => (
            <li key={l.id} className="flex items-center gap-3">
              <div className="w-14 shrink-0 overflow-hidden rounded-xl"><Photo name={l.name} slug={l.slug} src={l.image} /></div>
              <p className="flex-1 text-sm leading-snug">{l.name} <span className="text-muted">× {l.qty}</span></p>
              <p className="text-sm">{rupees(l.price * l.qty)}</p>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex gap-2">
          <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code" aria-label="Coupon code" className="input uppercase" />
          <button type="button" onClick={() => setCoupon(couponInput.trim())} className="btn btn-ghost">Apply</button>
        </div>
        {quote?.couponError && <p className="mt-2 text-sm text-accent">{quote.couponError}</p>}
        {quote?.couponCode && <p className="mt-2 text-sm text-muted">Coupon {quote.couponCode} applied</p>}

        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rupees(subtotal)}</dd></div>
          {!!quote?.discount && <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="text-accent">−{rupees(quote.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{quote?.shippingKnown ? (quote.shipping === 0 ? "Free" : rupees(quote.shipping)) : "Enter pincode"}</dd></div>
          
          <div className="flex justify-between border-t border-line pt-3 text-lg"><dt>Total</dt><dd>{rupees(quote?.total ?? subtotal)}</dd></div>
        </dl>

        {(error || quote?.error) && <p role="alert" className="mt-4 text-sm text-accent">{error || quote?.error}</p>}
        <button disabled={busy || !!quote?.error} className="btn btn-primary mt-5 w-full disabled:opacity-60">
          <FiLock size={16} /> {busy ? "Please wait…" : "Pay securely"}
        </button>
        <p className="mt-3 text-center text-xs text-muted">By ordering you agree to our <Link href="/policies/terms" className="underline">terms</Link> and <Link href="/policies/returns" className="underline">return policy</Link>.</p>
      </aside>
    </form>
  );
}
