# PAYNASI

A responsive, web-first **QR payment generation & merchant management platform** for Kenyan businesses. Merchants register, add their M-Pesa payment destinations (Till, PayBill, Pochi la Biashara), generate branded QR posters, and reconcile payments manually. Customers scan a QR to see the merchant's exact M-Pesa details and instructions.

> **No Daraja / M-Pesa API, no API keys, and no money movement.** PAYNASI never processes payments, never holds funds, and never asks a customer for their M-Pesa PIN. Customers pay the merchant directly in their own M-Pesa app.

---

## Tech stack

| Layer | Choice |
|---|---|
| App | Expo Router 6 · React 19 · React Native 0.81 · react-native-web |
| Language | TypeScript (strict) |
| Styling | React Native `StyleSheet` + `constants/theme.ts` |
| Persistence (this build) | `@react-native-async-storage/async-storage` (localStorage on web) |
| QR | `react-native-qrcode-svg` (render) · `qrcode` (PNG) · `jspdf` (PDF) |
| Icons | `lucide-react-native` |

## Quick start

```bash
bun install
bun run dev          # Expo dev server on http://localhost:4000
bun run typecheck    # TypeScript validation
bun run build:web    # static web export to dist/
```

The dev server binds to port **4000**. The app is web-first and also runs on iOS/Android through Expo.

## Demo credentials

Seeded accounts (also exported from `lib/seed.ts`):

| Role | Email | Password |
|---|---|---|
| Demo merchant | `demo@paynasi.co.ke` | `SI_SECRET_PASSWORD_7M2D5Q8K` |
| Sample real merchant | `accounts@savannahautospares.co.ke` | `SI_SECRET_PASSWORD_RL4V7X9W` |
| Admin | `admin@paynasi.co.ke` | `SI_SECRET_PASSWORD_ADM1N2C3` |

On the **Login** page you can also enter Demo Mode in one tap without typing a password.

The **admin console is a separate portal** at the link below — it is not shown as a tab on the
merchant login page. Unauthenticated visits to `/admin` redirect here.

| | |
|---|---|
| Admin portal | `/admin.zite` (e.g. `paynasi.co.ke/admin.zite`) |
| Merchant sign-in | `/login` |

## Real vs Demo mode

The two environments are strictly isolated — records, QR codes and vendors never cross over.

- **Real Mode** — genuine vendors, real M-Pesa destinations and merchant-entered payment records. Subscriptions and verification are managed by the operator.
- **Demo Mode** — sample businesses and simulated customer journeys. Demo receipts are watermarked **DEMO**, and no real money is ever involved.

The active environment is shown in the dashboard header and highlighted with a banner in Demo Mode. Admins can switch the environment and filter every screen by mode.

## Pages

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/real` · `/demo` | Environment entry points |
| `/register` | 3-step merchant registration wizard |
| `/login` | Merchant/admin sign-in |
| `/dashboard` | Vendor overview, totals, charts, recent records |
| `/qr` | QR generator + management (PNG/PDF download) |
| `/mpesa-qr` | Real M-PESA-scannable QR generator (BG / PB / SM payloads) |
| `/poster` | Poster designer (A4/A5/counter), print & PDF |
| `/transactions` | Payment records, filters, statuses, exports |
| `/profile` | Business profile, destinations CRUD, plans |
| `/pay/[ref]` | Customer scan page + demo simulation |
| `/instructions` | Payment instructions per method |
| `/licenses` | Licences, platform protocols and third-party attributions |
| `/support` | Support tickets + FAQ |
| `/terms` · `/privacy` | Legal pages |
| `/admin.zite` | **Separate admin portal sign-in** (restricted; not linked from merchant login) |
| `/admin` | Admin dashboard (overview, vendors, QRs, payments, subscriptions, support) |

## QR & payment flow

1. Merchant adds a destination (Till number, PayBill + account ref, or Pochi number).
2. The app generates a QR encoding a scannable URL: `{origin}/pay/{merchantRef}?m=…&n=…&a=…&b=…`.
3. A customer scans it and lands on the merchant's public page with the business name, method, number, amount entry and step-by-step instructions.
4. The customer pays **in their own M-Pesa app** and keeps the confirmation SMS.
5. The merchant records the payment and sets a status: **Recorded → Awaiting verification → Verified by merchant**, or **Rejected**.

Statuses reflect **merchant verification only** — never Safaricom confirmation.

### Real M-PESA QR (scan-with-M-PESA-app)

The `/mpesa-qr` page generates codes in the official M-PESA scan format, so the
**M-PESA app's own scanner** opens the payment pre-filled (destination and, if
you set one, the amount):

| Method | Payload |
|---|---|
| Till (Buy Goods) | `BG\|<tillNumber>\|<amount>` |
| PayBill | `PB\|<paybillNumber>\|<amount>\|<accountNumber>` |
| Send Money / Pochi | `SM\|<phoneNumber>\|<amount>` |

Leave the amount blank (payload amount `0`) to let the customer choose. These
payload formats are adapted from the MIT-licensed [PesaQR](https://github.com/DavidAmunga/pesaqr)
project. No Daraja API, keys or fund movement are involved — the customer always
confirms inside their own M-PESA app.


## Project structure

```
app/                  # Expo Router screens (routes above)
components/           # Shared UI (ui/, SiteChrome, DashboardShell, charts, QR)
context/AppContext.tsx# AsyncStorage-persisted app state & auth
constants/theme.ts    # Colors, spacing, radius, typography
lib/                  # types, seed data, stats, QR, exports, share helpers
docs/schema.sql       # PostgreSQL schema for a production backend
```

## Data & PostgreSQL

This preview build is self-contained and persists to device/browser storage, so it runs with **no database and no API keys**. For production, replace the `AppContext` persistence layer with a backend backed by the schema in [`docs/schema.sql`](docs/schema.sql) (vendors, destinations, qr_codes, transactions, support_tickets, subscriptions). The TypeScript shapes in `lib/types.ts` map 1:1 to those tables.

## Security notes

- Never enter or share an M-Pesa PIN on any PAYNASI page.
- Payment records are merchant reconciliation records, not gateway confirmations.
- Secrets belong in `.env` (see `.env.example`); none are required for this build.

## Licence & protocols

PAYNASI is proprietary software © 2026 PAYNASI / Linnus Gitonga. See [`LICENSE`](LICENSE) for the
full application licence. The in-app **Licences & protocols** page (`/licenses`) documents:

- the PAYNASI proprietary licence and what it covers,
- the Payment Safety, Data Handling, Merchant Verification and Acceptable Use protocols,
- third-party open-source licences (PesaQR MIT, react-native-qrcode-svg, qrcode, jsPDF, Lucide, Expo).

M-PESA and Safaricom are trademarks of Safaricom PLC; they are referenced only to describe the
payment method. PAYNASI is not affiliated with or endorsed by Safaricom.

---

Designed by **Linnus Gitonga**.
