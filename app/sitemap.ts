import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { site } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.product.findMany({ where: { active: true }, select: { slug: true } });
  return [
    { url: site.url }, { url: `${site.url}/track` },
    ...products.map((p) => ({ url: `${site.url}/product/${p.slug}` })),
  ];
}
