This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### Enquiries: production setup and testing

- Use a strong, unique `ADMIN_PASSWORD` and a random `ADMIN_SESSION_SECRET` in Vercel. There is no fallback password. Changing these values invalidates previous sessions.
- Set `GOOGLE_SHEETS_WEBHOOK_URL` to the approved booking register integration. Without it the admin register is unavailable. Never publish the webhook URL or commit customer data. The current Apps Script deployment uses a private URL as its only access control; review its access settings separately.
- A receipt requires a positive acknowledgement from the booking Sheet or a configured delivery provider. The receipt page never looks up a guest by reference. Vercel BotID Basic covers the enquiry POST across the five site form types; no paid Deep Analysis setting is required.
- Run the isolated synthetic tests from this directory (Node 22+): `node scripts/test-enquiry-flow.mjs`, `node scripts/test-enquiry-flow.mjs bot`, and `node scripts/test-enquiry-flow.mjs defaults`. Run them sequentially with the local dev server stopped.
