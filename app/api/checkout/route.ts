import { z } from "zod";
import { db } from "@/lib/db";
import { priceOrder } from "@/lib/pricing";
import { createRazorpayOrder, razorpayEnabled } from "@/lib/payments";
import { newOrderNumber } from "@/lib/orders";
import { notifyNewOrder } from "@/lib/mail";
import { getCustomer } from "@/lib/customer-auth";

const Body = z.object({
  items: z.array(z.object({ id: z.string(), qty: z.number().int().min(1).max(10) })).min(1).max(30),
  method: z.enum(["ONLINE"]),
  coupon: z.string().trim().max(30).optional(),
  customer: z.object({
    name: z.string().trim().min(2).max(80),
    phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    email: z.string().email().optional().or(z.literal("")),
    address: z.string().trim().min(8).max(300),
    city: z.string().trim().min(2).max(60),
    state: z.string().trim().min(2).max(60),
    pincode: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"),
  }),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Please check your details." }, { status: 400 });
  const { items, method, coupon, customer: c } = parsed.data;
  const signedInCustomer = await getCustomer();

  if (method === "ONLINE" && !razorpayEnabled()) return Response.json({ error: "Online payment is not available right now." }, { status: 400 });

  const q = await priceOrder({ items, method, coupon, pincode: c.pincode, requirePincode: true });
  if (q.error) return Response.json({ error: q.error }, { status: 409 });
  if (q.couponError) return Response.json({ error: q.couponError }, { status: 400 });

  const number = newOrderNumber();
  try {
    const order = await db.$transaction(async (tx) => {
      const o = await tx.order.create({
        data: {
          number, status: "PENDING", paymentMethod: method, userId: signedInCustomer?.id ?? null,
          name: c.name, phone: c.phone, email: c.email || null, address: c.address, city: c.city, state: c.state, pincode: c.pincode,
          subtotal: q.subtotal, discount: q.discount, shipping: q.shipping, codFee: q.codFee, total: q.total, couponCode: q.couponCode,
          items: { create: q.lines.map((l) => ({ productId: l.id, name: l.name, price: l.price, qty: l.qty, image: l.image })) },
        },
        include: { items: true },
      });
      return o;
    });

    const rzp = await createRazorpayOrder(q.total, number);
    await db.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzp.id } });
    return Response.json({ orderId: order.id, number, razorpayOrderId: rzp.id, amount: q.total * 100, key: process.env.RAZORPAY_KEY_ID });
  } catch (e) {
    if (e instanceof Error && e.message === "SOLD_OUT") return Response.json({ error: "Sorry, an item just sold out. Please review your cart." }, { status: 409 });
    console.error(e);
    return Response.json({ error: "Could not place the order. Please try again." }, { status: 500 });
  }
}
