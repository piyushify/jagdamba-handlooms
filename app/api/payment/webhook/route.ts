import crypto from "node:crypto";
import { markPaid } from "@/lib/orders";
import { safeEqual } from "@/lib/payments";

// Razorpay dashboard > Webhooks: URL https://YOUR-SITE/api/payment/webhook, event payment.captured
// Backup in case a customer closes the tab right after paying.
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook not configured", { status: 503 });
  const raw = await req.text();
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  if (!safeEqual(expected, req.headers.get("x-razorpay-signature") ?? "")) return new Response("Bad signature", { status: 400 });
  const evt = JSON.parse(raw);
  if (evt.event === "payment.captured" || evt.event === "order.paid") {
    const pay = evt.payload?.payment?.entity;
    if (pay?.order_id) await markPaid({ razorpayOrderId: pay.order_id }, pay.id);
  }
  return new Response("ok");
}
