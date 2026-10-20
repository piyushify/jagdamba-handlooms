import Catalog from "@/components/Catalog";
import { getProducts } from "@/lib/products";
import { site } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await getProducts();

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pb-2 pt-7 sm:pt-10">
        <div className="max-w-2xl">
          <p className="section-kicker mb-2">Jagdamba Handlooms · Shillong</p>
          <h1 className="text-3xl leading-tight sm:text-4xl">Find something you’ll love.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted sm:text-base">
            {site.hero.text}
          </p>
        </div>
      </section>

      <Catalog products={products} />

      <section id="about" className="mx-auto max-w-4xl scroll-mt-20 px-5 pb-14 pt-8 text-center sm:pb-20">
        <p className="section-kicker mb-3">A family shop in Shillong</p>
        <h2 className="text-2xl sm:text-3xl">Jagdamba Handlooms</h2>
        <p className="mt-4 text-muted">{site.about}</p>
      </section>
    </>
  );
}
