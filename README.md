# Jagdamba Handlooms: online shop

Next.js 15 (App Router) · TypeScript · Tailwind v4 · Prisma + Postgres · Razorpay · zustand · next-themes · react-icons · zod

## What it does
Customers: browse and search products, use a local wishlist and cart, check estimated delivery by pincode, checkout with or without an account, pay online, apply coupons, track orders as a guest using order number and phone, and receive order emails when configured. Signed-in customers can view orders linked to their account. Pickup or courier/parcel arrangements are confirmed with the shop after payment.
You: admin panel at `/admin` for orders (status, courier, tracking), products (photos, price, stock), coupons.

## Set up (about 30 minutes)
1. `npm install`
2. Create a Postgres database (for example Neon) and copy `.env.example` to `.env`. Fill `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_PASSWORD`, and `ADMIN_SECRET`. Keep `.env` private and never commit it.
3. `npm run db:push` then `npm run db:seed` (adds sample products and coupon WELCOME10)
4. `npm run dev`, open http://localhost:3000 and http://localhost:3000/admin

## Customer accounts and guest checkout
- Creating an account is optional. Customers can browse, use the cart/wishlist, checkout, and track orders without signing in.
- Sign-in is useful for viewing account-linked orders. Orders placed as a guest will not automatically be attached to a newly created account.
- Configure a unique `AUTH_SECRET` before enabling customer accounts in production.

## Go live
- Push to GitHub and import on vercel.com. Add the same env vars. Set `url` in `lib/data.ts` to your domain.
- Online payments: create a Razorpay account (needs business/PAN KYC), put keys in env. Test with TEST keys first.
  Webhook: Razorpay dashboard > Webhooks > `https://YOUR-SITE/api/payment/webhook`, event `payment.captured`, set the same secret in `RAZORPAY_WEBHOOK_SECRET`.
- Photos: add a Vercel Blob store to the project (sets `BLOB_READ_WRITE_TOKEN`), or paste image links.
- Emails (optional): Resend key in `RESEND_API_KEY`, verified sender in `MAIL_FROM`, and your address in `ADMIN_EMAIL`.
- Before launch, replace the example domain, WhatsApp number, phone, email and shop address in `lib/data.ts`; confirm delivery fees, dispatch times, returns policy, and all product photos/prices. Test a full order with Razorpay test keys first.

## Change shop settings
`lib/data.ts`: contact details, homepage text, delivery charges by pincode, free-delivery amount, delivery settings, policy pages. Review the policy text before launch.
