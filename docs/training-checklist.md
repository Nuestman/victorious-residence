# Victorious Residence — Staff training checklist

Use this with the Resident Manager and Admin before December intake.  
App version: **`0.7.0`** (see portal sidebar footer).

## 1. Accounts & access

- [ ] Sign in as **MANAGER** and confirm `/manager` Overview loads
- [ ] Sign in as **ADMIN** and confirm `/admin` Overview loads
- [ ] Sign in as **STAFF** (if seeded) and confirm role-appropriate access
- [ ] Confirm a resident can **register** at `/register` and land in `/resident` Overview
- [ ] Open **Profile** (`/profile`): update IDs + ID card photos (residents), hometown, emergency contact, avatar, password
- [ ] Change demo passwords after go-live (seed users are for staging only)

## 2. Inventory & campuses (Admin)

- [ ] Open **Residences** (`/admin/residences`): create / edit / deactivate a campus
- [ ] Switch **working campus** and confirm inventory pages follow the selection
- [ ] Open **Rooms** (`/admin/rooms`): create a room type; provision rooms (types | provision tabs)
- [ ] Edit / deactivate a room type from the Rooms hub or type detail
- [ ] Open **Occupancy** and confirm new beds show as Available
- [ ] Open **People** (`/admin/people`): create/edit/delete STAFF / MANAGER on Staff tab; confirm only admin can assign MANAGER
- [ ] On **People → Residents** (`/admin/people?tab=residents`): create/edit/delete a resident account

## 3. Public site & contact

- [ ] Walk public pages: `/`, `/rooms`, `/facilities`, `/gallery`, `/about`, `/contact`
- [ ] Submit a contact inquiry; confirm it appears under **Messages** and email is sent (if Resend configured)

## 4. Resident booking path

- [ ] From the public home / rooms page, confirm live availability counts
- [ ] As resident: **Browse rooms** (`/resident/browse`) → choose a room type → **Apply** (does not lock inventory yet)
- [ ] Pay a **non-refundable deposit of at least GHS 1,000**, upload reference + receipt
- [ ] Confirm the bed becomes **PENDING_PAYMENT** (reserved) after deposit proof
- [ ] Confirm booking appears under **My bookings**
- [ ] From booking detail: **upgrade/change room** to another available bed; confirm price/balance update
- [ ] From booking detail: **cancel** application or residence; confirm bed returns to Available

## 5. Manager review & payments

- [ ] Open `/manager/reviews` (With deposit proof filter) — confirm only this campus’s bookings
- [ ] Open a booking, view claimed deposit amount, receipt, and reference
- [ ] **Approve** (modal) → bed becomes Occupied; resident status SUCCESS
- [ ] Repeat with another booking and **Reject** (reason required) → bed Available again
- [ ] Confirm Occupancy board matches decisions
- [ ] Open **People** (`/manager/people`): Residents tab → resident detail (history / allocation)
- [ ] Open **Payments** (`/manager/payments`): full / paid / remaining; send a payment reminder email
- [ ] On resident detail or review detail: **upgrade/change room** and **cancel residence** (staff note required)
- [ ] Open **People → Staff**: create/edit/delete STAFF only (cannot assign MANAGER)
- [ ] On manager **People → Residents**: create/edit/delete residents only inside the assigned campus

## 6. Admin ops

- [ ] Open **Payments** (`/admin/payments`) for campus-scoped payment tracking
- [ ] Open **Audit** (`/admin/audit`): search login, campus switch, booking, and inventory actions

## 7. Ops / staging checks

- [ ] Vercel env set: `DATABASE_URL`, `AUTH_SECRET`, `CRON_SECRET`
- [ ] Optional: `RESEND_API_KEY`, `EMAIL_FROM`, contact recipient vars for mail
- [ ] Optional: `BOOKING_APPLICATION_ABANDON_DAYS` (default 14) for unpaid applications
- [ ] Cron route protected: `/api/cron/expire-bookings` returns 401 without bearer secret
- [ ] Unpaid applications (no deposit) close after abandon window without locking beds
- [ ] After deploy: run `npm run db:sync` against the production Neon branch if schema lagged
- [ ] Mobile: public site, login/register, apply, deposit upload, and manager review usable on phone

## 8. Go-live notes

- Receipts / avatars / ID cards are stored as data URLs in Postgres for now (fine for launch volume; object storage later)
- Only **ADMIN** can change room types / provision rooms / manage residences / view full audit
- **MANAGER** and **ADMIN** can review payments and view balances
- Beds are reserved only after a ≥ GHS 1,000 deposit proof is submitted (non-refundable)
- Residents cannot start a second booking while one is still PENDING
- Legacy paths (`/admin/balances`, `/admin/staff`, etc.) redirect into the new People / Rooms / Payments hubs
- System version is shown in the portal sidebar footer (`package.json`)
