# Sharath

A travel company site with **customer accounts**, **trip tracking** and an **owner dashboard**. It is a working demo: everything runs in the browser, with no server and no database.

> Sample content. The trips, customers and payments are made-up demo data, the prices are samples, and the photos are free Unsplash images (see `/credits`). Nothing here is a real booking.

## What you can do

There is no login. The bar at the top of every page switches the view in one click.

**Visitor / customer**
- Browse 18 destinations, filter by trip style, see the best months for each place.
- Build a trip: travellers, places, nights, how you travel between stops, dates, budget. A live estimate updates as you go.
- Send the request. Your name and phone number create your trip page (no password). Come back any time with your trip reference and phone number.
- On the trip page: the three plans side by side (Economy, Comfort, Premium), approve one, pay the advance by UPI or bank transfer, message the owner, and follow the full history.

**Owner**
- Dashboard: new requests, payments to confirm, money received and still to collect, revenue by month, the request-to-travelled funnel, what needs action today, upcoming departures.
- Build the three plans for a request from line items and a margin, and send them.
- Confirm payments, reply to messages, mark trips completed or cancelled.
- Customers list and payment settings.

## How it works

The "backend" is `lib/mock`: a small in-browser database stored in `localStorage`, seeded with 28 customers and about 45 trips across every status. `lib/mock/api.ts` exposes the same operations a real API would (create a request, send quotes, approve, submit and confirm a payment, send a message). The screens only call those functions, so a real server can replace the mock without changing the screens.

Resetting the demo data is deliberately not offered in the interface: it would be a super-admin action, and that role is not built yet. To start over, clear this site's data in the browser (or bump `DB_VERSION` in `lib/mock/seed.ts`).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export in ./out
```

Requires Node 20.9 or newer.

## Tech

Next.js (App Router, static export), React, TypeScript, Tailwind CSS. No UI library and no chart library: the charts are small SVG components.

```
app/(site)/     public pages: home, destinations, plan, my-trips, credits
app/owner/      owner area: dashboard, trips, customers, settings
components/     UI, including components/trip (shared) and components/owner
lib/mock/       the in-browser backend: store, API functions, seed data
lib/            destinations, pricing, types and trip helpers
public/images/  destination photos (WebP, two sizes)
```

## What is not built yet

This is a demo of the product, not a production system. Before a real launch it needs: real accounts and a role model (staff and admin), a real database and API, online payment, email and WhatsApp notifications, the company's own photos and content, and its registrations.

## Photo credits

Photos are from [Unsplash](https://unsplash.com) under the Unsplash License. Each one is credited with a link on the `/credits` page.
