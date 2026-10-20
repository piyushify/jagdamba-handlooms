"use server";
import { put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { adminLogin, adminLogout, requireAdmin } from "@/lib/admin-auth";
import { sendMail } from "@/lib/mail";
import { site } from "@/lib/data";
import { STATUSES, type Status } from "@/lib/status";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string) => Math.max(0, Math.round(Number(fd.get(k)) || 0));
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";

export async function login(fd: FormData) {
  redirect((await adminLogin(str(fd, "password"))) ? "/admin" : "/admin/login?error=1");
}
export async function logout() { await adminLogout(); redirect("/admin/login"); }

export async function updateOrder(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id"), status = str(fd, "status") as Status;
  if (!STATUSES.includes(status)) return;
  const prev = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!prev) return;
  const courier = str(fd, "courier") || null, trackingId = str(fd, "trackingId") || null;
  const restock = status === "CANCELLED" && prev.status !== "CANCELLED" && prev.status !== "PENDING";
  await db.$transaction([
    db.order.update({ where: { id }, data: { status, courier, trackingId,  } }),
    ...(restock ? prev.items.filter((i) => i.productId).map((i) => db.product.update({ where: { id: i.productId! }, data: { stock: { increment: i.qty } } })) : []),
  ]);
  if (status === "SHIPPED" && prev.status !== "SHIPPED")
    await sendMail(prev.email, `Your order ${prev.number} has shipped`,
      `<p>Hi ${prev.name}, your order is on its way.</p><p>Courier: ${courier ?? "-"}<br>Tracking number: ${trackingId ?? "-"}</p><p><a href="${site.url}/order/${prev.id}">Track your order</a></p>`);
  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const name = str(fd, "name");
  if (!name) return;
  const base = slugify(str(fd, "slug") || name);
  const clash = await db.product.findFirst({ where: { slug: base, ...(id !== "new" ? { NOT: { id } } : {}) } });
  const slug = clash ? `${base}-${Math.random().toString(36).slice(2, 6)}` : base;

  const kept = fd.getAll("keep").map(String);
  const urls = str(fd, "imageUrls").split("\n").map((s) => s.trim()).filter(Boolean);
  const uploaded: string[] = [];
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    for (const f of fd.getAll("files")) {
      if (f instanceof File && f.size > 0) uploaded.push((await put(`products/${slug}-${f.name}`, f, { access: "public", addRandomSuffix: true })).url);
    }
  }
  const data = {
    slug, name, category: str(fd, "category") || "General", price: num(fd, "price"), mrp: num(fd, "mrp") || null,
    tag: str(fd, "tag") || null, description: str(fd, "description"), stock: num(fd, "stock"),
    details: str(fd, "details").split("\n").map((s) => s.trim()).filter(Boolean),
    images: [...kept, ...uploaded, ...urls], active: fd.get("active") === "on",
  };
  if (id === "new") await db.product.create({ data }); else await db.product.update({ where: { id }, data });
  redirect("/admin/products");
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  await db.product.delete({ where: { id: str(fd, "id") } }).catch(() => {});
  redirect("/admin/products");
}

export async function quickStock(fd: FormData) {
  await requireAdmin();
  await db.product.update({ where: { id: str(fd, "id") }, data: { stock: num(fd, "stock") } });
  revalidatePath("/admin/products");
}

export async function saveCoupon(fd: FormData) {
  await requireAdmin();
  const code = str(fd, "code").toUpperCase().replace(/\s/g, "");
  if (!code) return;
  const data = { type: str(fd, "type") === "FLAT" ? ("FLAT" as const) : ("PERCENT" as const), value: num(fd, "value"), minOrder: num(fd, "minOrder"), active: true };
  await db.coupon.upsert({ where: { code }, update: data, create: { code, ...data } });
  revalidatePath("/admin/coupons");
}
export async function toggleCoupon(fd: FormData) {
  await requireAdmin();
  const code = str(fd, "code");
  const c = await db.coupon.findUnique({ where: { code } });
  if (c) await db.coupon.update({ where: { code }, data: { active: !c.active } });
  revalidatePath("/admin/coupons");
}
export async function deleteCoupon(fd: FormData) {
  await requireAdmin();
  await db.coupon.delete({ where: { code: str(fd, "code") } }).catch(() => {});
  revalidatePath("/admin/coupons");
}
