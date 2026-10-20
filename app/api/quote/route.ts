import { z } from "zod";
import { priceOrder } from "@/lib/pricing";
import { razorpayEnabled } from "@/lib/payments";

const Body = z.object({
  items: z.array(z.object({ id: z.string(), qty: z.number().int().min(1).max(10) })).max(30),
  pincode: z.string().optional(), method: z.enum(["ONLINE"]), coupon: z.string().max(30).optional(),
});

export async function POST(req: Request) {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Invalid request" }, { status: 400 });
  return Response.json({ ...(await priceOrder(body.data)), onlineEnabled: razorpayEnabled() });
}
