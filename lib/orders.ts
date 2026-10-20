import { db } from "./db";
import { notifyNewOrder } from "./mail";

export const newOrderNumber = () => `JH-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.floor(10 + Math.random() * 90)}`;

// Called after a payment is verified (browser callback AND webhook). Safe to call twice.
export async function markPaid(by: { id?: string; razorpayOrderId?: string }, paymentId: string) {
  const order = await db.order.findFirst({ where: by, include: { items: true } });
  if (!order) return false;
  if (order.paymentStatus === "PAID") return true;
  await db.$transaction([
    db.order.update({ where: { id: order.id }, data: { status: "PLACED", paymentStatus: "PAID", razorpayPaymentId: paymentId } }),
    ...order.items.filter((i) => i.productId).map((i) => db.product.update({ where: { id: i.productId! }, data: { stock: { decrement: i.qty } } })),
  ]);
  await notifyNewOrder(order);
  return true;
}
