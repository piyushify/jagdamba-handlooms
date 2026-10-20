import Link from "next/link";
import Photo from "@/components/Photo";
import { db } from "@/lib/db";
import { rupees } from "@/lib/data";
import { quickStock } from "@/app/admin/actions";

export default async function Products() {
  const products = await db.product.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl">Products</h1>
        <Link href="/admin/products/new" className="btn btn-primary">Add product</Link>
      </div>
      <ul className="mt-6 divide-y divide-line rounded-3xl border border-line bg-surface">
        {products.length === 0 && <li className="p-5 text-muted">No products yet.</li>}
        {products.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
            <div className="w-14 shrink-0 overflow-hidden rounded-xl"><Photo name={p.name} slug={p.slug} src={p.images[0]} /></div>
            <Link href={`/admin/products/${p.id}`} className="min-w-0 flex-1 hover:text-accent">
              <p className="truncate">{p.name}</p>
              <p className="text-sm text-muted">{p.category} · {rupees(p.price)}{!p.active && " · Hidden"}</p>
            </Link>
            <form action={quickStock} className="flex items-center gap-2">
              <input type="hidden" name="id" value={p.id} />
              <input name="stock" type="number" min={0} defaultValue={p.stock} aria-label={`Stock for ${p.name}`} className="input w-20" />
              <button className="btn btn-ghost px-4 py-2 text-sm">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
