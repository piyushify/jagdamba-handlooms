"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import { useCart } from "@/lib/store";
import { MAX_QTY, toLine, type ProductView } from "@/lib/types";

export default function AddToCart({ p }: { p: ProductView }) {
  const router = useRouter();
  const { add, setOpen } = useCart();
  const max = Math.min(p.stock, MAX_QTY);
  const [qty, setQty] = useState(1);

  if (p.stock <= 0) return <button disabled className="btn btn-ghost opacity-60">Sold out</button>;
  const step = "grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ink disabled:opacity-40";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-3 rounded-full border border-line bg-surface px-2 py-1">
        <button aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} className={step}><FiMinus size={16} /></button>
        <span className="w-6 text-center">{qty}</span>
        <button aria-label="Increase" onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} className={step}><FiPlus size={16} /></button>
      </div>
      <button onClick={() => add(toLine(p), qty)} className="btn btn-ghost"><FiShoppingBag size={18} /> Add to cart</button>
      <button onClick={() => { add(toLine(p), qty); setOpen(false); router.push("/checkout"); }} className="btn btn-primary">Buy now</button>
    </div>
  );
}
