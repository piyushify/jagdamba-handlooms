"use client";
import Link from "next/link";
import { FiHeart } from "react-icons/fi";
import ProductCard from "./ProductCard";
import { useCart, useHydrated } from "@/lib/store";
import type { ProductView } from "@/lib/types";

export default function WishlistView({ products }: { products: ProductView[] }) {
  const ready = useHydrated();
  const wish = useCart((s) => s.wishlist);
  const list = products.filter((p) => wish.includes(p.slug));
  if (!ready) return null;
  if (list.length === 0)
    return (
      <div className="py-16 text-center">
        <FiHeart size={36} className="mx-auto text-muted" />
        <p className="mt-3">Nothing saved yet</p>
        <Link href="/#shop" className="btn btn-primary mt-5">Browse products</Link>
      </div>
    );
  return (
    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {list.map((p) => <ProductCard key={p.id} p={p} />)}
    </div>
  );
}
