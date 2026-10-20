import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { deleteProduct, saveProduct } from "@/app/admin/actions";

export default async function ProductForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const p = isNew ? null : await db.product.findUnique({ where: { id } });
  if (!isNew && !p) notFound();
  const cats = (await db.product.findMany({ distinct: ["category"], select: { category: true } })).map((c) => c.category);
  const label = "block text-sm text-muted";
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/products" className="text-sm text-muted hover:text-ink">← All products</Link>
      <h1 className="mt-2 text-3xl">{isNew ? "Add product" : "Edit product"}</h1>

      <form action={saveProduct} className="mt-6 space-y-4 rounded-3xl border border-line bg-surface p-6">
        <input type="hidden" name="id" value={id} />
        <label className={label}>Name<input name="name" required defaultValue={p?.name} className="input mt-1 text-ink" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Category<input name="category" required list="cats" defaultValue={p?.category} placeholder="e.g. Naga shawls" className="input mt-1 text-ink" /></label>
          <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
          <label className={label}>Badge (optional)<input name="tag" defaultValue={p?.tag ?? ""} placeholder="New, Bestseller…" className="input mt-1 text-ink" /></label>
          <label className={label}>Price (₹)<input name="price" type="number" min={1} required defaultValue={p?.price} className="input mt-1 text-ink" /></label>
          <label className={label}>Original price (₹, optional)<input name="mrp" type="number" min={0} defaultValue={p?.mrp ?? ""} className="input mt-1 text-ink" /></label>
          <label className={label}>Stock<input name="stock" type="number" min={0} required defaultValue={p?.stock ?? 0} className="input mt-1 text-ink" /></label>
          <label className={label}>Web address (optional)<input name="slug" defaultValue={p?.slug} placeholder="made from the name" className="input mt-1 text-ink" /></label>
        </div>
        <label className={label}>Description<textarea name="description" rows={3} required defaultValue={p?.description} className="input mt-1 text-ink" /></label>
        <label className={label}>Details, one per line<textarea name="details" rows={4} defaultValue={p?.details.join("\n")} placeholder={"100% cotton\nAbout 2 m × 1.2 m"} className="input mt-1 text-ink" /></label>

        <div>
          <p className={label}>Photos</p>
          {p && p.images.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-3">
              {p.images.map((src) => (
                <label key={src} className="w-20 text-center text-xs text-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="aspect-square w-full rounded-xl object-cover" />
                  <input type="checkbox" name="keep" value={src} defaultChecked className="mr-1 accent-[var(--accent)]" />keep
                </label>
              ))}
            </div>
          )}
          <input name="files" type="file" accept="image/*" multiple className="input mt-3 text-ink" />
          <p className="mt-1 text-xs text-muted">Upload up to about 4 MB in total per save (needs Vercel Blob set up). First photo is the main one.</p>
          <textarea name="imageUrls" rows={2} placeholder="Or paste image links, one per line" aria-label="Image links" className="input mt-3 text-ink" />
        </div>

        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} className="accent-[var(--accent)]" /> Show in shop</label>
        <button className="btn btn-primary w-full">Save product</button>
      </form>

      {!isNew && (
        <form action={deleteProduct} className="mt-4 text-center">
          <input type="hidden" name="id" value={id} />
          <button className="text-sm text-muted underline underline-offset-4 hover:text-accent">Delete this product</button>
        </form>
      )}
    </div>
  );
}
