# New booking flow (v2)

Shipped in **`0.10.0`**. A guided, three-step resident booking experience that
runs **alongside** the current flow (`/resident/browse` →
`/resident/room-types/[id]` → `/resident/bookings/[id]/agreement` →
`/resident/bookings/[id]`). The browse/hold path stays available until v2 is
signed off in UAT; it can be deprecated afterwards.

Deposit minimum, deposit window, billing period, academic-year label, and
bank / MoMo account details come from **Admin → Settings** (`app_settings`),
not hard-coded constants.

## Goals

- One focused path: **Choose room & bed → Review booking → Make payment →
  Confirmation**, with a persistent stepper and a sticky booking summary.
- Off-system payments first: **Bank transfer** and **Mobile money** are the
  primary methods. **Debit / credit card** is shown but disabled until in-app
  payments are integrated.
- Payment details are revealed only after the resident selects a method.
- Mobile money USSD codes are tap-to-dial on phones.
- Same business rules and data as v1, so staff review v2 bookings in the
  **Bookings** hub (`/admin/bookings`, `/manager/bookings`) with no special case.

## Routes

| Step | Route | Purpose |
| --- | --- | --- |
| 1 | `/resident/book` | Pick a room and bed from live inventory |
| 2 | `/resident/book/[id]/review` | Review details, accept tenancy agreement |
| 3 | `/resident/book/[id]/pay` | Choose method, see details, submit proof |
| — | `/resident/book/[id]/confirmed` | Confirmation / status after submission |

The resident sidebar includes **Browse Rooms** then **Book a Room**. Old
routes remain linked from Browse Rooms and My Bookings.

## Step 1 — Choose room & bed

- Room cards grouped from active rooms in the resident's hostel (or all active
  hostels if none assigned), each showing room type, floor, available count,
  bed chips (Available / Booked / Selected) and price per bed (billing-period
  suffix from Settings).
- Filters: floor and room type (client-side).
- Legend: selected, available, already booked.
- Sticky summary: hostel, room, room type, selected bed, bed price, minimum
  deposit (from Settings), total. **Continue to review** starts the application.
- If the resident already has an unpaid application (no deposit proof yet),
  a banner offers to continue it. Picking a different bed closes the old
  unpaid application (`FAILED` / `CANCELLED`) before creating the new one —
  unpaid applications never lock inventory, so this is safe.
- A deposit-backed pending booking blocks starting a new one (same as v1).
- Unpaid applications expire after `depositWindowDays` from Settings.

## Step 2 — Review booking

- Highlight card: room + bed, room type, floor, hostel.
- Resident card: name, student ID, school and university campus, phone,
  with a link to `/profile` to fix missing details.
- What's included: room-type amenities.
- Tenancy agreement: key points summary (deposit amount from Settings) plus
  link to the full text.
- Price summary: bed price, minimum non-refundable deposit, billing period /
  academic year label when set, total.
- Checkbox: accept the tenancy agreement (records `agreementAcceptedAt` /
  `agreementVersion` on the booking and the user, as v1 does).
- Actions: **Change bed** (back to step 1) and **Continue to payment**.

## Step 3 — Make payment

Method tiles, in order (account numbers from Settings):

1. **Bank transfer** — account name, account number, bank & branch
2. **Mobile money** — MTN MoMo + dial `*170#`; Telecel Cash + dial `*110#`
3. **Debit or credit card** — visible, disabled, "Coming soon"

Each detail has a copy button. USSD buttons use `tel:` links with `#`
encoded as `%23` so they open the phone dialer.

After choosing a method the resident confirms payment:

- Amount paid (quick picks: minimum deposit / full price), min = Settings
  deposit, max = bed price.
- Transaction / reference ID.
- Receipt upload (image or PDF, same limits as v1).

Submission reuses v1 `submitPaymentProofAction` (agreement check, expiry,
bed lock to `PENDING_PAYMENT`, audit log) and then stores the chosen
`payment_method` on the booking before redirecting to the confirmation page.

## Confirmation

- Banner: "Deposit received — awaiting confirmation" (pending with proof) or
  "Your space is officially yours" (approved).
- Booking details: room/bed, resident, method, amount paid, balance,
  reference.
- "Before you move in" checklist and reception contact.
- Actions: **Print confirmation**, **View booking** (v1 detail page, which
  still hosts cancel/upgrade), **Back to dashboard**.

## Data changes

- Migration `0013_booking_payment_method`: nullable `bookings.payment_method`
  text (`BANK_TRANSFER`, `MOMO_MTN`, `MOMO_TELECEL`, `CARD`). v1 bookings
  leave it null.
- Migration `0014_app_settings`: global settings row (dates, deposit, billing,
  bank/MoMo). Defaults match the previous hard-coded Ghana values.

## Code layout

- `src/lib/settings.ts` — client-safe settings types, defaults, billing labels
- `src/lib/dates.ts` — `formatDate` / `formatTime` / `formatDateTime` / `formatDayMonth` (prefs required)
- `src/lib/payment-details.ts` — `momoProviders(settings)`, method labels, `ussdHref()`
- `src/server/settings.ts` — `loadAppSettings` / `getAppSettings`
- `src/server/actions/settings.ts` — admin Settings form action
- `src/server/queries/booking-flow.ts` — rooms with all beds and statuses
- `src/server/actions/booking-flow.ts` — start application, accept agreement,
  submit payment (wraps v1 proof action)
- `src/server/booking-flow-guard.ts` — live/expired unpaid application checks
- `src/components/booking-flow/*` — stepper, bed picker, summary, review,
  payment step, confirmation pieces
- `src/app/(resident)/resident/book/**` — the four pages
- `src/app/(admin)/admin/settings` + `src/components/admin/settings-form.tsx`

## Out of scope (later)

- Live card / MoMo API payments (card tile goes live then).
- Showing `payment_method` more prominently in staff Bookings / payments
  dashboards.
- Removing v1 browse → room-type hold routes once v2 is signed off.
