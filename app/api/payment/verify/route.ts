import { z } from "zod";
import { db } from "@/lib/db";
import { verifyPayment } from "@/lib/payments";
import { markPaid } from "@/lib/orders";

const Body = z.object({ orderId: z.string(), razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string() });

export async function POST(req: Request) {
  const b = Body.safeParse(await req.json().catch(() => null));
  if (!b.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  const order = await db.order.findUnique({ where: { id: b.data.orderId } });
  if (!order || order.razorpayOrderId !== b.data.razorpay_order_id) return Response.json({ error: "Order not found" }, { status: 404 });
  if (!verifyPayment(b.data.razorpay_order_id, b.data.razorpay_payment_id, b.data.razorpay_signature))
    return Response.json({ error: "Payment could not be verified" }, { status: 400 });
  await markPaid({ id: order.id }, b.data.razorpay_payment_id);
  return Response.json({ ok: true });
}
