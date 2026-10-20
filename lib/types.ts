import type { Product } from "@prisma/client";

export type ProductView = {
  id: string; slug: string; name: string; category: string; price: number; mrp: number | null;
  tag: string | null; description: string; details: string[]; images: string[]; stock: number;
};

export const toView = (p: Product): ProductView => ({
  id: p.id, slug: p.slug, name: p.name, category: p.category, price: p.price, mrp: p.mrp, tag: p.tag,
  description: p.description, details: p.details, images: p.images, stock: p.stock,
});

export const MAX_QTY = 10;
export const toLine = (p: ProductView) => ({
  id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0], max: Math.min(p.stock, MAX_QTY),
});
