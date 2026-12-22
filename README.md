# FlowLedger SA

**Live:** https://flow-ledger-sa.vercel.app

FlowLedger SA helps South African small businesses see who owes them money, which invoices are late, and how cash is moving.

## How it works
1. Register your business and complete your **Business profile** (address, VAT number if registered).
2. Add **Customers**.
3. Create **Invoices**. Subtotal, 15% VAT and total are calculated as you type. Download the PDF or send a WhatsApp reminder.
4. Mark invoices **paid** and record **Expenses**.
5. The **Dashboard** and **Ledger** update from those records.

## Pages
| Page | What it does |
| --- | --- |
| Dashboard | Owed, overdue, received, spent, due soon, monthly chart and top debtors |
| Invoices | Create, search, download, remind, mark paid |
| Customers | Contacts and amounts owing |
| Expenses | Money going out |
| Ledger | Debits and credits derived from invoices and expenses |
| Business profile | Details printed on invoices |

## Ledger rules
| Event | Debit | Credit |
| --- | --- | --- |
| Invoice issued | Accounts receivable | Sales, VAT payable |
| Invoice paid | Bank | Accounts receivable |
| Expense | Expenses | Bank |

## Tech
Next.js (App Router, server actions), TypeScript, Tailwind CSS, Neon Postgres, jsPDF, Vercel.
Database tables: `businesses`, `customers`, `invoices`, `expenses`.

## Security
Passwords are hashed with bcrypt, sessions are signed HTTP-only cookies, and queries are limited to the signed-in business.

## Run locally
1. In a Neon SQL Editor run `schema.sql`, then `upgrade-vat.sql`.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` and `AUTH_SECRET` (32+ characters).
3. Run `npm install`, then `npm run dev`.

## Deploy
Import the repository into Vercel and add the same two environment variables.

## Not yet built
Editing and deleting records, password reset, login rate limiting, automatic reminders, multi-line invoices and multiple businesses per login.
