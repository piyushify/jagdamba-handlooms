import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

// Sample products. Replace them from the admin panel (/admin/products).
const products = [
  { slug: "naga-shawl-red-black", name: "Naga shawl, red and black", category: "Naga shawls", price: 2499, mrp: 2999, tag: "Bestseller", stock: 8,
    description: "A traditional Naga shawl in bold red and black stripes. Warm, durable and made on a handloom.", details: ["Handloom", "About 2 m × 1.2 m", "Dry clean or gentle hand wash"] },
  { slug: "naga-shawl-striped", name: "Naga shawl, fine stripes", category: "Naga shawls", price: 2899, stock: 5,
    description: "A Naga shawl with fine woven stripes. A classic for gifting or daily wear.", details: ["Handloom", "About 2 m × 1.2 m", "Dry clean or gentle hand wash"] },
  { slug: "naga-shawl-festive", name: "Naga shawl, festive weave", category: "Naga shawls", price: 3499, tag: "New", stock: 3,
    description: "A richly patterned Naga shawl for festivals and special days.", details: ["Handloom", "About 2 m × 1.2 m", "Dry clean only"] },
  { slug: "cotton-lungi-check", name: "Cotton lungi, check", category: "Lungis", price: 599, stock: 20,
    description: "A soft cotton lungi in a classic check. Light and comfortable for everyday wear.", details: ["100% cotton", "Handloom", "Machine wash, cold"] },
  { slug: "cotton-lungi-plain", name: "Cotton lungi, plain border", category: "Lungis", price: 549, mrp: 649, stock: 14,
    description: "A plain cotton lungi with a simple border. Gets softer with every wash.", details: ["100% cotton", "Handloom", "Machine wash, cold"] },
  { slug: "wool-shawl", name: "Handloom wool shawl", category: "Shawls", price: 1799, stock: 10,
    description: "A warm handloom shawl for winter. Soft on the skin and easy to carry.", details: ["Handloom", "About 2 m × 1 m", "Dry clean recommended"] },
  { slug: "cotton-stole", name: "Handloom cotton stole", category: "Shawls", price: 799, tag: "New", stock: 2,
    description: "A light cotton stole to wear all year round.", details: ["Handloom", "About 2 m × 0.7 m", "Gentle hand wash"] },
  { slug: "woven-table-runner", name: "Woven table runner", category: "Home", price: 999, stock: 0,
    description: "A woven table runner that adds colour and texture to your table.", details: ["Cotton", "About 1.5 m × 0.35 m", "Machine wash, cold"] },
];

async function main() {
  for (const p of products) await db.product.upsert({ where: { slug: p.slug }, update: {}, create: { ...p, images: [] } });
  await db.coupon.upsert({ where: { code: "WELCOME10" }, update: {}, create: { code: "WELCOME10", type: "PERCENT", value: 10, minOrder: 999 } });
  console.log("Seeded.");
}
main().finally(() => db.$disconnect());
