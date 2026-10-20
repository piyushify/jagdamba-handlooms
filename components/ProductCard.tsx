"use client";
import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import Photo from "./Photo";
import WishlistButton from "./WishlistButton";
import { useCart } from "@/lib/store";
import { rupees } from "@/lib/data";
import { toLine, type ProductView } from "@/lib/types";

export default function ProductCard({ p }: { p: ProductView }) {
  const add = useCart((s) => s.add);
  const sold = p.stock <= 0;
  const off = p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  return (
    <article className="group">
      <div className="relative overflow-hidden rounded-[1.35rem] border border-line/80 bg-surface soft-shadow">
        <Link href={`/product/${p.slug}`} aria-label={p.name}>
          <Photo name={p.name} slug={p.slug} src={p.images[0]} className={`transition-transform duration-300 group-hover:scale-[1.03] ${sold ? "opacity-60" : ""}`} />
        </Link>
        {sold
          ? <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs text-bg">Sold out</span>
          : p.tag && <span className="absolute left-3 top-3 rounded-full bg-gold-soft px-3 py-1 text-xs text-gold-ink">{p.tag}</span>}
        <WishlistButton slug={p.slug} className="absolute right-3 top-3" />
        {!sold && (
          <button onClick={() => add(toLine(p))} aria-label={`Add ${p.name} to cart`}
            className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-accent text-on-accent shadow-md hover:bg-[var(--accent-hover)]">
            <FiPlus size={20} />
          </button>
        )}
      </div>
      <Link href={`/product/${p.slug}`} className="mt-3 block px-1">
        <h3 className="product-card-title text-sm leading-snug sm:text-base">{p.name}</h3>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span>{rupees(p.price)}</span>
          {p.mrp && <span className="text-sm text-muted line-through">{rupees(p.mrp)}</span>}
          {off > 0 && <span className="text-sm text-accent">{off}% off</span>}
        </p>
        {p.stock > 0 && p.stock <= 5 && <p className="mt-0.5 text-xs text-accent">Only {p.stock} left</p>}
      </Link>
    </article>
  );
}
