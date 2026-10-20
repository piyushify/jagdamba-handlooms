"use client";
import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import ProductCard from "./ProductCard";
import type { ProductView } from "@/lib/types";

export default function Catalog({ products }: { products: ProductView[] }) {
  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((p) => p.category)))], [products]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const out = products.filter((p) =>
      (cat === "All" || p.category === cat) && (!s || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(s)));
    if (sort === "low") out.sort((a, b) => a.price - b.price);
    if (sort === "high") out.sort((a, b) => b.price - a.price);
    return out;
  }, [products, cat, q, sort]);

  return (
    <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-12 pt-5 sm:pb-14 sm:pt-7">
      <div className="flex items-end justify-between gap-3"><div><h2 className="text-2xl sm:text-3xl">Shop the collection</h2><p className="mt-1 text-sm text-muted">Browse the products available in our shop.</p></div><span className="hidden text-sm text-muted sm:inline">{products.length} {products.length === 1 ? "product" : "products"}</span></div>
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface text-muted hover:border-ink"}`}>
              {c}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <label className="relative flex-1 md:w-60">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search products" className="input pl-10" />
          </label>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" className="input w-auto">
            <option value="featured">Newest</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>
      {list.length === 0 ? (
        <p className="mt-12 text-center text-muted">No products found. Try a different search.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </section>
  );
}
