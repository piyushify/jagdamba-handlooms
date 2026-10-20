"use client";
import Link from "next/link";
import { useEffect } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiMinus, FiPlus, FiShoppingBag, FiTrash2, FiX } from "react-icons/fi";
import Photo from "./Photo";
import { useCart } from "@/lib/store";
import { delivery, rupees, waLink } from "@/lib/data";

export default function CartDrawer() {
  const { lines, open, setOpen, setQty } = useCart();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = open ? "hidden" : "";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, setOpen]);

  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const left = delivery.freeAbove - subtotal;

  return (
    <div className={`fixed inset-0 z-40 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
      <aside role="dialog" aria-modal="true" aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-bg shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-xl">Your cart</h2>
          <button onClick={() => setOpen(false)} aria-label="Close cart" className="grid h-9 w-9 place-items-center rounded-full hover:bg-soft"><FiX size={20} /></button>
        </div>

        {lines.length === 0 ? (
          <div className="grid flex-1 place-items-center px-6 text-center">
            <div>
              <FiShoppingBag size={36} className="mx-auto text-muted" />
              <p className="mt-3">Your cart is empty</p>
              <button onClick={() => setOpen(false)} className="btn btn-primary mt-5">Continue shopping</button>
            </div>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-5 py-3 text-sm">
              <p className="text-muted">{left > 0 ? `Add ${rupees(left)} more for free delivery` : "You’ve unlocked free delivery"}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-soft">
                <div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, (subtotal / delivery.freeAbove) * 100)}%` }} />
              </div>
            </div>
            <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {lines.map((l) => (
                <li key={l.id} className="flex gap-3">
                  <Link href={`/product/${l.slug}`} onClick={() => setOpen(false)} className="w-20 shrink-0 overflow-hidden rounded-2xl"><Photo name={l.name} slug={l.slug} src={l.image} /></Link>
                  <div className="flex-1">
                    <p className="leading-snug">{l.name}</p>
                    <p className="text-sm text-muted">{rupees(l.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button aria-label="Decrease quantity" onClick={() => setQty(l.id, l.qty - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-ink"><FiMinus size={14} /></button>
                      <span className="w-6 text-center">{l.qty}</span>
                      <button aria-label="Increase quantity" disabled={l.qty >= l.max} onClick={() => setQty(l.id, l.qty + 1)} className="grid h-8 w-8 place-items-center rounded-full border border-line hover:border-ink disabled:opacity-40"><FiPlus size={14} /></button>
                      <button aria-label={`Remove ${l.name}`} onClick={() => setQty(l.id, 0)} className="ml-auto text-muted hover:text-accent"><FiTrash2 size={18} /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-line px-5 py-5">
              <p className="flex justify-between text-lg"><span>Subtotal</span><span>{rupees(subtotal)}</span></p>
              <p className="text-xs text-muted">Delivery and any coupon are calculated at checkout.</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-primary w-full">Checkout</Link>
              <a href={waLink("Hello, I need help with my order.")} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-sm text-muted hover:text-ink">
                <FaWhatsapp /> Need help? Chat with us
              </a>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
