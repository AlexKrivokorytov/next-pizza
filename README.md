# Next Pizza 🍕

Full-stack pizza ordering app: catalog with filters, pizza constructor, cart, checkout, customer profile and an admin panel.

![Catalog](docs/screenshots/home.jpg)

<details>
<summary>Pizza constructor</summary>

![Product page](docs/screenshots/product.jpg)

</details>

## Features

- Catalog with filtering by price, size, dough and ingredients, plus sorting
- Pizza constructor with optional extras
- Typo-tolerant search (Meilisearch, with a PostgreSQL fallback)
- Cart persisted in the browser, checkout with server-side price calculation
- Card payment through Stripe Checkout and webhooks; without Stripe keys orders are paid on delivery
- Profile: order history, live order status, favourites, one-click reorder
- Admin panel: products, ingredients, categories, orders, users and sales charts
- Background email worker (BullMQ + Redis, Ethereal test SMTP)

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · PostgreSQL + Prisma 7 · NextAuth · Zod · Zustand · Tailwind CSS 4 · Redis · BullMQ · Meilisearch · Docker · GitHub Actions · Vitest

## Architecture

```mermaid
graph LR
    UI[React client] --> API[Route handlers and server actions]
    API --> PG[(PostgreSQL)]
    API --> Cache[(Redis: cache, rate limits)]
    API --> Search[(Meilisearch)]
    API --> Stripe[Stripe Checkout]
    Stripe -- webhook --> API
    API --> Queue[(BullMQ queue)]
    Queue --> Worker[Email worker]
```

## Run with Docker

```bash
docker compose up -d --build
```

Open http://localhost:3000. A one-off `migrate` service creates the schema and loads demo data.
Demo customer: `Jane@example.com` / `123456` (local seed data only).

## Local development

```bash
cp .env.example .env
docker compose up -d db redis meilisearch
npm ci
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev       # web app
npm run worker    # email worker, in a second terminal
```

To open the admin panel, register and then run `npm run make-admin -- you@example.com`.

## Security notes

- Prices and totals are computed on the server from the database; the client only sends product IDs and quantities.
- Admin pages, server actions and API routes check the user's role.
- Customers can read only their own orders.
- Stripe webhooks are signature-verified; login and registration are rate-limited.

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
