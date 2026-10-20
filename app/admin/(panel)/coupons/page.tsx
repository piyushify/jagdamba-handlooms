import { db } from "@/lib/db";
import { rupees } from "@/lib/data";
import { deleteCoupon, saveCoupon, toggleCoupon } from "@/app/admin/actions";

export default async function Coupons() {
  const coupons = await db.coupon.findMany({ orderBy: { code: "asc" } });
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl">Coupons</h1>
      <form action={saveCoupon} className="mt-6 grid gap-3 rounded-3xl border border-line bg-surface p-5 sm:grid-cols-4">
        <input name="code" required placeholder="CODE" aria-label="Coupon code" className="input uppercase" />
        <select name="type" aria-label="Type" className="input"><option value="PERCENT">% off</option><option value="FLAT">₹ off</option></select>
        <input name="value" type="number" min={1} required placeholder="Value" aria-label="Value" className="input" />
        <input name="minOrder" type="number" min={0} placeholder="Min order ₹" aria-label="Minimum order" className="input" />
        <button className="btn btn-primary sm:col-span-4">Save coupon</button>
      </form>
      <ul className="mt-6 divide-y divide-line rounded-3xl border border-line bg-surface">
        {coupons.length === 0 && <li className="p-5 text-muted">No coupons yet.</li>}
        {coupons.map((c) => (
          <li key={c.code} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <span>{c.code} <span className="text-sm text-muted">· {c.type === "PERCENT" ? `${c.value}% off` : `${rupees(c.value)} off`}{c.minOrder > 0 && ` above ${rupees(c.minOrder)}`}{!c.active && " · Off"}</span></span>
            <span className="flex gap-3 text-sm">
              <form action={toggleCoupon}><input type="hidden" name="code" value={c.code} /><button className="underline underline-offset-4">{c.active ? "Turn off" : "Turn on"}</button></form>
              <form action={deleteCoupon}><input type="hidden" name="code" value={c.code} /><button className="text-muted underline underline-offset-4 hover:text-accent">Delete</button></form>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
