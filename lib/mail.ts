import { rupees, site } from "./data";

export async function sendMail(to: string | null | undefined, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM || "onboarding@resend.dev", to, subject, html }),
    });
  } catch {}
}

type O = { id: string; number: string; name: string; email: string | null; total: number; paymentMethod: string; phone: string;
  address: string; city: string; pincode: string; items: { name: string; qty: number; price: number }[] };

export async function notifyNewOrder(o: O) {
  const rows = o.items.map((i) => `<li>${i.name} × ${i.qty} = ${rupees(i.price * i.qty)}</li>`).join("");
  const link = `${site.url}/order/${o.id}`;
  await sendMail(o.email, `Your order ${o.number} is confirmed`,
    `<p>Hi ${o.name}, thank you for shopping with ${site.name}.</p><ul>${rows}</ul><p>Total: <b>${rupees(o.total)}</b> (paid online; pickup or courier arrangements will be confirmed separately)</p><p><a href="${link}">Track your order</a></p>`);
  await sendMail(process.env.ADMIN_EMAIL, `New order ${o.number}: ${rupees(o.total)}`,
    `<p>${o.name}, ${o.phone}<br>${o.address}, ${o.city} ${o.pincode}</p><ul>${rows}</ul><p>Total ${rupees(o.total)} (${o.paymentMethod})</p><p><a href="${site.url}/admin/orders/${o.id}">Open in admin</a></p>`);
}
