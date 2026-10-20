import { db } from "./db";
import { toView } from "./types";

export const getProducts = async () =>
  (await db.product.findMany({ where: { active: true }, orderBy: { createdAt: "desc" } })).map(toView);

export const getProduct = async (slug: string) => {
  const p = await db.product.findFirst({ where: { slug, active: true } });
  return p ? toView(p) : null;
};
