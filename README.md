# Harbor & Rye

Restaurant reservation and pickup desk for Harbor & Rye, 18 Commercial Wharf, Portland, Maine. Guests request a table against the real floor and place pickup orders from the menu. Hosts run the book. There is no card processor and no delivery network.

Website: https://imrandev.bd

## Features

- **Inventory is the tables.** A reservation is not a headcount against a vague cap. It is a party, a start, an end, and either one table or none. Requested and seated holds block that table. Completed, cancelled, and no-show do not.
- **The host rule.** When you request a table, the server looks for the smallest active table that seats the party and is free for the whole hold. A party of two gets Bar 1 before it gets the Rye Room. If nothing fits, the status stays requested and the note explains the wait.
- **Auto-seat.** The setting autoSeatEnabled decides what happens after a table is found. On, the reservation is marked seated. Off, the table is suggested and the status stays requested until a host confirms. The same rule runs again from a RESERVATION_ASSIGN job.
- **Pickup priced on the server.** You send quantities. The server reads the current price of each available dish, stores that unit price in cents on the line, and saves the total. A later menu change does not rewrite an order that was already placed. Unavailable dishes are rejected.
- **The host board.** Hosts see the evening, move a party to seated, completed, cancelled, or no-show, and can point a reservation at a different free table. They can queue the host rule again when a table opens. Admins export the book as CSV.
- **What this desk does not do.** There is no card processor and no courier network. Notifications stay inside the app. A note that says “window if you have it” is for the host to read. The rule does not parse zone wishes, and it does not split one party across two tables.

## What it does

- A reservation stores a party size, a start, an end, and either one table or none.
- The host rule picks the smallest active table that seats the party and is free for the whole hold. Requested and seated reservations block a table. Completed, cancelled, and no-show do not.
- If nothing fits, the status stays `requested` and the note says the party is waiting.
- `autoSeatEnabled` decides the next step when a table is found. On, the party is marked seated. Off, the table is only suggested.
- Pickup orders send quantities only. The server copies each dish price in cents onto the line and stores the total. A later menu edit does not change an order already placed.
- `RESERVATION_ASSIGN` jobs rerun the host rule. Use the button on the jobs screen or `npm run jobs`.

## Stack

Next.js 15 App Router, TypeScript, Tailwind, Prisma, SQLite, bcryptjs, and httpOnly JWT sessions (jose). Permissions live on roles in the database. Middleware only checks that the session cookie is valid. Server actions check the role permissions again.

Hosts cannot edit roles or delete users, even if someone tries to grant those two permissions. Admins can.

## Setup

```powershell
cd apps\restaurant-reservation-agent
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Job runner, separate from the web server:

```powershell
npm run jobs
```

Copy `.env.example` to `.env` if you are starting clean. `JWT_SECRET` must be at least 32 characters. `DATABASE_URL` points at the SQLite file under `prisma/`.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@restaurant.test | Admin12345! |
| Host | staff@restaurant.test | Staff12345! |
| Guest | user@restaurant.test | User12345! |

## Routes

Public: `/`, `/about`, `/features`, `/pricing`, `/menu`, `/blog`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`.

Guest: `/dashboard`, `/reservations`, `/orders`, `/profile`, `/settings`, `/notifications`.

Desk: `/admin`, `/admin/host`, `/admin/orders`, `/admin/menu`, `/admin/tables`, `/admin/jobs`, `/admin/users`, `/admin/roles`, `/admin/audit`, `/admin/settings`, `/admin/blog`, `/admin/content`, `/admin/media`, `/admin/notifications`, `/admin/messages`.

CSV: `/api/reservations/export`.

## Gaps

Notifications stay in the app. There is no email or SMS. The host rule does not read zone wishes out of the notes, and it does not split one party across two tables. Media records point at SVG files already in the project. There is no binary upload and no payment capture.

## Contact

Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
