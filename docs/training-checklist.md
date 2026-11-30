# Victorious Residence — Staff training checklist

Use this with the Resident Manager and Admin before December intake.  
App version: **`0.9.0`** (see portal sidebar footer).

## 1. Accounts & access

- [ ] Sign in as **MANAGER** and confirm `/manager` Overview loads (campus badge in header)
- [ ] Sign in as **ADMIN** and confirm `/admin` Overview loads (working-hostel switcher in header)
- [ ] Sign in as **STAFF** (if seeded) and confirm role-appropriate access
- [ ] Confirm a resident can **register** at `/register` and land in `/resident` Overview
- [ ] Open **Profile** (`/profile`): update IDs + ID card photos (residents), university + campus, hometown, emergency contact, avatar, password
- [ ] Change demo passwords after go-live (seed users are for staging only)

## 2. Inventory & campuses (Admin)

- [ ] Open **Residences** (`/admin/residences`): create / edit / deactivate a campus
- [ ] Switch **working hostel** once in the header (or mobile menu footer); confirm People / Rooms / Payments / Overview follow it without per-page switchers
- [ ] Open **Rooms** (`/admin/rooms`): types | provision | occupancy tabs; create a room type; provision rooms; use filters
- [ ] Edit / deactivate a room type from the Rooms hub or type detail; edit or delete a provisioned room when empty
- [ ] On **Rooms → Occupancy**, confirm new beds show as Available
- [ ] Open **People** (`/admin/people`): create/edit/delete STAFF / MANAGER on Staff tab; confirm only admin can assign MANAGER; try search/filters
- [ ] On **People → Residents** (`/admin/people?tab=residents`): create/edit/delete a resident; set university/campus; confirm list filters

## 3. Public site & contact

- [ ] Walk public pages: `/`, `/rooms`, `/facilities`, `/gallery`, `/about`, `/contact` (motion on scroll/hero)
- [ ] Submit a contact inquiry; confirm it appears under **Messages** and email is sent (if Resend configured)

## 4. Resident booking path

- [ ] From the public home / rooms page, confirm live availability counts
- [ ] As resident: **Browse rooms** (`/resident/browse`) → choose a room type → **Apply** (does not lock inventory yet)
- [ ] Land on **tenancy agreement** page; read draft terms, check accept, continue to payment
- [ ] Confirm deposit form is blocked until agreement is accepted
- [ ] Pay a **non-refundable deposit of at least GHS 1,000** (or full bed price), upload reference + receipt
- [ ] Confirm the bed becomes **PENDING_PAYMENT** (reserved) after deposit proof
- [ ] Confirm booking appears under **My bookings**
- [ ] From booking detail: use **Change room** / **Cancel** buttons (modals) to upgrade or withdraw; confirm bed updates

## 5. Manager review & payments

- [ ] Open `/manager/reviews` (With deposit proof filter) — confirm only this campus’s bookings
- [ ] Open a booking, view claimed deposit amount, receipt, reference, and tenancy agreement acceptance
- [ ] **Approve** (modal) → bed becomes Occupied; resident status SUCCESS
- [ ] Repeat with another booking and **Reject** (reason required) → bed Available again
- [ ] On review detail: **Change room** / **Cancel** manage buttons open modals (same pattern as approve/reject)
- [ ] Confirm Occupancy board matches decisions
- [ ] Open **People** (`/manager/people`): Residents tab → resident detail (history / allocation); manage booking section after history
- [ ] Open **Payments** (`/manager/payments`): dashboard summary + transactions; outstanding balances; send a payment reminder email
- [ ] Open **People → Staff**: create/edit/delete STAFF only (cannot assign MANAGER)
- [ ] On manager **People → Residents**: create/edit/delete residents only inside the assigned campus

## 6. Admin ops

- [ ] Open **Review queue** (`/admin/reviews`) for the working hostel; approve/reject and manage booking via modals
- [ ] Open **Payments** (`/admin/payments`) for working-hostel payment dashboard + balances (links into `/admin/reviews`)
- [ ] Open **Audit** (`/admin/audit`): search login, campus switch, booking, and inventory actions
- [ ] Confirm portal breadcrumbs on nested detail pages (resident, staff, room type, residence, review)
- [ ] Confirm View/Edit row actions show icons (not text) on People, Residences, Rooms, Reviews, and Payments tables

## 7. Ops / staging checks

- [ ] Vercel env set: `DATABASE_URL`, `AUTH_SECRET`, `CRON_SECRET`
- [ ] Optional: `RESEND_API_KEY`, `EMAIL_FROM`, contact recipient vars for mail
- [ ] Optional: `BOOKING_APPLICATION_ABANDON_DAYS` (default 14) for unpaid applications
- [ ] Cron route protected: `/api/cron/expire-bookings` returns 401 without bearer secret
- [ ] Unpaid applications (no deposit) close after abandon window without locking beds
- [ ] After deploy: run `npm run db:sync` against the production Neon branch if schema lagged (through `0012`); then `npm run db:seed:migrate` for universities
- [ ] Confirm cancelled applications show as **Cancelled** (not Failed/expired)
- [ ] Open **House rules** — shows acceptance date when accepted; after a fresh login without acceptance, lands on rules + form
- [ ] Mobile: public site, login/register, apply, deposit upload, working-hostel switcher in drawer, and manager review usable on phone

## 8. Go-live notes

- Receipts / avatars / ID cards are stored as data URLs in Postgres for now (fine for launch volume; object storage later)
- Only **ADMIN** can change room types / provision rooms / manage residences / view full audit
- **MANAGER** and **ADMIN** can review payments and view balances
- Beds are reserved only after a ≥ GHS 1,000 deposit proof is submitted (non-refundable)
- Residents cannot start a second booking while one is still PENDING
- Legacy paths (`/admin/balances`, `/admin/staff`, etc.) redirect into the new People / Rooms / Payments hubs
- System version is shown in the portal sidebar footer (`package.json`)
