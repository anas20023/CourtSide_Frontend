# CourtSide · Web app

**Find a court, book a slot and keep your payment record in one place.**

[Features](#features) · [Demo accounts](#admin-login-and-demo-accounts) · [Local setup](#run-locally) · [Frontend](https://github.com/anas20023/CourtSide_Frontend) · [API](https://github.com/anas20023/Court_Side_Backend)

## Problem

Players need to know which courts are free, what a slot costs and whether payment secured it. Providers need a schedule that stays accurate as reservations change. CourtSide connects both sides through a shared booking record.

## Live links

Public web and API links are awaiting confirmation. For local development, open the [web app](http://localhost:3000) or check [API health](http://localhost:5000/health).

## Features

| Role | Workspace |
| --- | --- |
| Player | Compare courts and turfs, reserve a slot, pay with SSLCOMMERZ and review completed visits. |
| Provider | Publish photos and descriptions, manage prices and availability, approve bookings and read feedback from your venues. |
| Admin | Decide provider applications, manage users and courts, monitor platform activity and publish or hide reviews. |

- **Dashboards** show booking and payment charts for your account, your courts or the whole platform. Past records stay in Bookings and Payments.
- **Invoices** are available under Payments for paid or refunded bookings. Only the booking player, court provider and admins can download the A4 PDF.
- **Reviews** start in Bookings → History after completion. Players can submit one rating and comment per booking. Only reviews published by an admin appear on the homepage.
- **Email** keeps applicants and decision makers informed. Players and providers receive payment and booking updates. Schedule edits notify the venue owner and affected players.

## Tech stack

| Area | Technologies |
| --- | --- |
| Web app | Next.js 16 App Router, React 19, TypeScript 5 |
| Interface | Tailwind CSS 4, shadcn/ui, Base UI, Lucide icons |
| Charts and Markdown | Recharts, React MD Editor, React Markdown, remark-gfm |
| Accounts and data | Better Auth, Prisma 7, PostgreSQL |
| Media and email | ImageKit, Nodemailer |
| Payments | SSLCOMMERZ sandbox through the CourtSide API |

## SSLCOMMERZ sandbox

**Checkout is for testing only.** Use sandbox payment details. The gateway simulates the transaction, but CourtSide saves the booking and payment status in the configured database.

1. Sign in as a player and reserve a slot priced at **BDT 10 or more**.
2. Open **Bookings**, select **Pay now** and complete the billing form.
3. Choose a test outcome on `sandbox.sslcommerz.com`. After returning to CourtSide, check **Payments** for the result. If confirmation is pending, use **Check status** in Bookings.

The frontend accepts checkout links only from `https://sandbox.sslcommerz.com`. Keep store credentials in the backend environment.

## Design decision

We save email jobs in the same database transaction as the change they describe. A cancelled transaction cannot send a false confirmation. If SMTP is temporarily unavailable, the worker retries delivery without asking the player to repeat checkout.

## Admin login and demo accounts

Use the [local login page](http://localhost:3000/login) after creating the accounts below at [registration](http://localhost:3000/register). These are local examples only. The project does not seed them.

| Role | Email | Example password |
| --- | --- | --- |
| Player | `player@ph.com` | `player@ph.com` |
| Provider | `provider@ph.com` | `provider@ph.com` |
| Admin | `admin@ph.com` | `admin@ph.com` |

New accounts start as players. In the local database, use `npx prisma studio --config prisma7.config.ts` to set the admin account's `user.role` to `admin`. Sign in as admin and assign the provider role in Users. Sign back in after role changes.

## Run locally

Use Node.js 24, PostgreSQL and the CourtSide backend.

1. Copy `.env.example` to `.env`. Set `DATABASE_URL` to the same database as the API and choose a unique `BETTER_AUTH_SECRET`.
2. Keep `BETTER_AUTH_URL=http://localhost:3000` and `NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1`. Configure SMTP for email, ImageKit for uploads and Google credentials for Google sign-in.
3. Run the following from the frontend directory. This repository owns the shared database migrations.

```sh
npm ci
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npm run dev
```

Start the API in a second terminal and open [CourtSide](http://localhost:3000).

Run tests with `npx tsx --test tests/*.test.ts`. For production, run `npm run build` then `npm start`.
