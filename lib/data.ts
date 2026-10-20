// Shop settings, homepage text, delivery rules and policy pages.
// Products, stock, orders and coupons are managed in the admin panel at /admin.

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const site = {
  name: "Jagdamba Handlooms",
  url: "https://example.com",
  whatsapp: "910000000000", // country code + number, no + or spaces. Used for customer support chat.
  phone: "+91 00000 00000",
  email: "hello@example.com",
  address: "Your shop address, Shillong, Meghalaya, PIN code",
  hours: "Mon–Sat, 10 am – 8 pm",
  hero: {
    title: "Handloom favourites, delivered to your door",
    text: "Handloom products sourced from different makers and markets, available from our family shop in Shillong. Pay online, then arrange pickup or courier delivery with us.",
  },
  perks: [
    { icon: "feather", title: "Sourced from different places", text: "Products from multiple makers and markets" },
    { icon: "truck", title: "Pickup or parcel", text: "Pickup where possible; courier can be arranged" },
    { icon: "card", title: "Pay online", text: "Online payment before pickup or dispatch" },
  ] as { icon: "feather" | "truck" | "card"; title: string; text: string }[],
  about:
    "Jagdamba Handlooms is a family shop in Shillong. We source handloom shawls, lungis and other products from different places and suppliers. Place your order and pay online; collect it from the shop where possible, or contact us to arrange courier or parcel delivery.",
};

export const delivery = {
  freeAbove: 1999, // free delivery when the order is above this amount
  // First matching pincode prefix wins. Anything else uses `rest`.
  zones: [
    { name: "Shillong & Meghalaya", prefixes: ["793", "794"], fee: 49, eta: "1–3 days" },
    { name: "North-East India", prefixes: ["78", "790", "791", "792", "795", "796", "797", "798", "799", "737"], fee: 89, eta: "3–6 days" },
  ],
  rest: { name: "Rest of India", fee: 129, eta: "6–10 days" },
  dispatchDays: "1–2 working days",
};

const d = delivery;
export const policies: Record<string, { title: string; body: string[] }> = {
  shipping: {
    title: "Shipping and delivery",
    body: [
      `We dispatch orders within ${d.dispatchDays} of confirmation, Monday to Saturday. You get a courier name and tracking number on your order page.`,
      `Delivery charges: ${d.zones.map((z) => `${z.name} ${rupees(z.fee)} (${z.eta})`).join(", ")}, ${d.rest.name} ${rupees(d.rest.fee)} (${d.rest.eta}). Delivery is free on orders above ${rupees(d.freeAbove)}.`,
      "Orders are paid online before pickup or dispatch. Shop pickup can be arranged where possible; otherwise contact us to confirm courier or parcel delivery and its availability.",
    ],
  },
  returns: {
    title: "Returns and refunds",
    body: [
      "If your item is damaged, defective or not what you ordered, tell us within 7 days of delivery on WhatsApp with a photo and your order number. We will replace it or refund you.",
      "You can also return unused items with tags within 7 days of delivery. The return courier cost is paid by the customer unless the item was wrong or damaged.",
      "Approved refunds go back to the original payment method within 5–7 working days after we receive the item.",
      "Handloom products have small natural variations in weave and colour. These are not defects.",
    ],
  },
  privacy: {
    title: "Privacy policy",
    body: [
      "We collect your name, phone, email and delivery address only to process and deliver your order and to contact you about it.",
      "Online payments are handled by Razorpay. We never see or store your card, UPI or bank details.",
      "We do not sell your information. We share it only with courier partners and payment providers as needed to complete your order.",
      `To ask us to correct or delete your data, write to ${site.email}.`,
    ],
  },
  terms: {
    title: "Terms of use",
    body: [
      "By placing an order you agree that the details you give are correct. Prices and availability can change without notice. If an item you ordered is unavailable we will contact you and refund any payment.",
      "Colours on screen may look slightly different from the real product.",
      "These terms are governed by the laws of India. Disputes are subject to the courts of Shillong, Meghalaya.",
    ],
  },
};

export const waLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
