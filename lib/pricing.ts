import { db } from "./db";
import { rupees } from "./data";
import { shippingFor } from "./shipping";

export type Method = "ONLINE";
export type Quote = {
  error?: string; couponError?: string;
  lines: { id: string; name: string; price: number; qty: number; image?: string }[];
  subtotal: number; discount: number; shipping: number; shippingKnown: boolean; codFee: number; total: number;
  eta?: string; zone?: string; couponCode?: string;
};
const empty: Quote = { lines: [], subtotal: 0, discount: 0, shipping: 0, shippingKnown: false, codFee: 0, total: 0 };
const fail = (error: string): Quote => ({ ...empty, error });

// The ONLY place prices, stock, coupons and delivery are decided. Never trust the browser.
export async function priceOrder(i: {
  items: { id: string; qty: number }[]; pincode?: string; method: Method; coupon?: string; requirePincode?: boolean;
}): Promise<Quote> {
  const wanted = new Map<string, number>();
  for (const it of i.items) wanted.set(it.id, (wanted.get(it.id) ?? 0) + it.qty);
  if (wanted.size === 0) return fail("Your cart is empty.");

  const found = await db.product.findMany({ where: { id: { in: [...wanted.keys()] }, active: true } });
  const lines: Quote["lines"] = [];
  for (const [id, qty] of wanted) {
    const p = found.find((f) => f.id === id);
    if (!p) return fail("An item in your cart is no longer available. Please remove it.");
    if (p.stock < qty) return fail(p.stock > 0 ? `${p.name}: only ${p.stock} left.` : `${p.name} is sold out.`);
    lines.push({ id: p.id, name: p.name, price: p.price, qty, image: p.images[0] });
  }
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);

  let discount = 0, couponCode: string | undefined, couponError: string | undefined;
  if (i.coupon) {
    const c = await db.coupon.findUnique({ where: { code: i.coupon.trim().toUpperCase() } });
    if (!c || !c.active) couponError = "This coupon code is not valid.";
    else if (subtotal < c.minOrder) couponError = `Add items worth ${rupees(c.minOrder)} to use this coupon.`;
    else { discount = c.type === "PERCENT" ? Math.floor((subtotal * c.value) / 100) : Math.min(c.value, subtotal); couponCode = c.code; }
  }

  const ship = i.pincode ? shippingFor(i.pincode, subtotal - discount) : null;
  if (!ship && i.requirePincode) return fail("Please enter a valid 6-digit pincode.");
  const codFee = 0;
  const shipping = ship?.fee ?? 0;

  return { lines, subtotal, discount, shipping, shippingKnown: !!ship, codFee, total: subtotal - discount + shipping + codFee,
    eta: ship?.eta, zone: ship?.zone, couponCode, couponError };
}
