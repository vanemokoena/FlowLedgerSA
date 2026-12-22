# FlowLedger SA
https://flow-ledger-sa.vercel.app/
Invoicing and cash-flow tracking for South African small businesses.

## Features
Business login, customers, VAT invoices with PDF, WhatsApp reminders, expenses, dashboard analytics and a general ledger.

## Built with
Next.js, TypeScript, Tailwind CSS, Neon Postgres, jsPDF, Vercel.

## Run it
1. Create a Neon project. In its SQL Editor run `schema.sql`, then `upgrade-vat.sql`.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` and `AUTH_SECRET` (32+ characters).
3. `npm install`, then `npm run dev`.

## Deploy
Import the repo into Vercel and add the same two environment variables.

## Limits
The ledger is derived from invoices and expenses (cash-paid expenses only) and is not a full accounting system. No editing of records, password reset or login rate limiting yet.
