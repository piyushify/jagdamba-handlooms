import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import AddToCart from "@/components/AddToCart";
import Gallery from "@/components/Gallery";
import PincodeCheck from "@/components/PincodeCheck";
import ProductCard from "@/components/ProductCard";
import WishlistButton from "@/components/WishlistButton";
import { getProduct, getProducts } from "@/lib/products";
import { rupees, site, waLink } from "@/lib/data";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description, openGraph: { images: p.images[0] ? [p.images[0]] : [] } } : {};
}

export default async function ProductPage({ params }: Params) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const related = (await getProducts()).filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const off = p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, image: p.images,
    offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `${site.url}/product/${p.slug}` },
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Link href="/#shop" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><FiArrowLeft /> All products</Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <Gallery name={p.name} slug={p.slug} images={p.images} />
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted">{p.category}</p>
              <h1 className="mt-1 text-3xl leading-tight sm:text-4xl">{p.name}</h1>
            </div>
            <WishlistButton slug={p.slug} className="border border-line" />
          </div>
          <p className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl">{rupees(p.price)}</span>
            {p.mrp && <span className="text-muted line-through">{rupees(p.mrp)}</span>}
            {off > 0 && <span className="rounded-full bg-accent-soft px-3 py-0.5 text-sm text-accent">{off}% off</span>}
          </p>
          <p className="mt-2 text-sm text-muted">Inclusive of all taxes</p>
          {p.stock <= 0 ? <p className="mt-3 text-accent">Currently sold out</p>
            : p.stock <= 5 && <p className="mt-3 text-accent">Only {p.stock} left in stock</p>}

          <p className="mt-5 text-muted">{p.description}</p>
          <ul className="mt-5 space-y-2">
            {p.details.map((d) => <li key={d} className="flex items-center gap-2 text-muted"><FiCheck className="shrink-0 text-accent" />{d}</li>)}
          </ul>

          <div className="mt-8"><AddToCart p={p} /></div>
          <div className="mt-6"><PincodeCheck price={p.price} /></div>
          <a href={waLink(`Hello, I have a question about: ${p.name}`)} target="_blank" rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-muted underline underline-offset-4"><FaWhatsapp /> Ask us about this product</a>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
