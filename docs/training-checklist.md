# Victorious Residence — Staff training checklist

Use this with the Resident Manager and Admin before December intake.  
App version: **`0.10.0`** (see portal sidebar footer).

## 1. Accounts & access

- [ ] Sign in as **MANAGER** and confirm `/manager` Overview loads (campus badge in header)
- [ ] Sign in as **ADMIN** and confirm `/admin` Overview loads (working-hostel switcher in header)
- [ ] Sign in as **STAFF** (if seeded) and confirm role-appropriate access
- [ ] Confirm a resident can **register** at `/register` and land in `/resident` Overview
- [ ] Open **Profile** (`/profile`): update IDs + ID card photos (residents), university + campus, hometown, emergency contact, avatar, password
- [ ] Change demo passwords after go-live (seed users are for staging only)

## 2. Inventory & campuses (Admin)

- [ ] Open **Residences** (`/admin/residences`): create / edit / deactivate a campus
- [ ] Switch **working hostel** once in the header (or mobile menu footer); confirm People / Rooms / Payments / Bookings / Overview follow it without per-page switchers
- [ ] Open **Rooms** (`/admin/rooms`): types | provision | occupancy tabs; create a room type; provision rooms; use filters
- [ ] Edit / deactivate a room type from the Rooms hub or type detail; edit or delete a provisioned room when empty
- [ ] On **Rooms → Occupancy**, confirm new beds show as Available
- [ ] On **People → Residents** (`/admin/people?tab=residents`): create/edit/delete a resident; set university/campus; confirm list filters
- [ ] On **People → Staff**: create/edit/delete STAFF or MANAGER for the working hostel; confirm only admin can assign MANAGER
- [ ] On **People → Admins**: create another org admin; edit; confirm you cannot delete yourself or the last admin
- [ ] Open **Settings** (`/admin/settings`): confirm date format (default DD/MM/YYYY), minimum deposit, deposit window days, billing period, academic year label, bank + MoMo numbers; save and confirm audit entry

## 3. Public site & contact

- [ ] Walk public pages: `/`, `/rooms`, `/facilities`, `/gallery`, `/about`, `/contact` (motion on scroll/hero)
- [ ] Confirm room price tags show the billing-period suffix from Settings (e.g. `/ bed / year`)
- [ ] Submit a contact inquiry; confirm it appears under **Messages** and email is sent (if Resend configured)

## 4. Resident booking path

### Preferred — Book a Room (v2)

- [ ] As resident: **Book a Room** (`/resident/book`) → pick room & bed → **Continue to review**
- [ ] On review: confirm resident details, amenities, price/deposit from Settings; accept tenancy agreement → **Continue to payment**
- [ ] On payment: choose Bank transfer or Mobile money; copy details; dial MoMo USSD on phone; enter amount (min deposit / full), reference, receipt → submit
- [ ] Confirm confirmation page shows pending / approved status; Print works; **View booking** opens My Bookings detail
- [ ] Confirm the bed becomes **PENDING_PAYMENT** after deposit proof

### Also available — Browse Rooms (v1)

- [ ] From the public home / rooms page, confirm live availability counts
- [ ] As resident: **Browse Rooms** (`/resident/browse`) → choose a room type → select bed / apply
- [ ] Land on **tenancy agreement** page; accept; continue to payment proof
- [ ] Confirm deposit form is blocked until agreement is accepted

### Shared checks

- [ ] Confirm booking appears under **My Bookings**
- [ ] From booking detail: use **Change room** / **Cancel** buttons (modals) to upgrade or withdraw; confirm bed updates
- [ ] Confirm dates display in the Admin Settings date format (default DD/MM/YYYY)

## 5. Manager review & payments

- [ ] Open `/manager/bookings` — search / status filters; confirm only this campus’s bookings
- [ ] Open a booking with deposit proof; view claimed amount, receipt, reference, payment method (if v2), and tenancy agreement acceptance
- [ ] **Approve** (modal) → bed becomes Occupied; resident status SUCCESS
- [ ] Repeat with another booking and **Reject** (reason required) → bed Available again
- [ ] On booking detail: **Change room** / **Cancel** manage buttons open modals (same pattern as approve/reject)
- [ ] Confirm Occupancy board matches decisions
- [ ] Open **People** (`/manager/people`): Residents tab → resident detail (history / allocation); manage booking section after history
- [ ] Open **Payments** (`/manager/payments`): dashboard summary + transactions; outstanding balances; send a payment reminder email
- [ ] Open **People → Staff**: create/edit/delete STAFF only (cannot assign MANAGER)
- [ ] On manager **People → Residents**: create/edit/delete residents only inside the assigned campus

## 6. Admin ops

- [ ] Open **Bookings** (`/admin/bookings`) for the working hostel; approve/reject and manage booking via modals
- [ ] Confirm `/admin/reviews` redirects to `/admin/bookings`
- [ ] Open **Payments** (`/admin/payments`) for working-hostel payment dashboard + balances (links into `/admin/bookings`)
- [ ] Open **Audit** (`/admin/audit`): search login, campus switch, booking, settings, and inventory actions
- [ ] Confirm portal breadcrumbs on nested detail pages (resident, staff, room type, residence, booking)
- [ ] Confirm View/Edit row actions show icons (not text) on People, Residences, Rooms, Bookings, and Payments tables
- [ ] Confirm Coming soon pages open for Maintenance / Notifications / Help Center without errors

## 7. Ops / staging checks

- [ ] Vercel env set: `DATABASE_URL`, `AUTH_SECRET`, `CRON_SECRET`
- [ ] Optional: `RESEND_API_KEY`, `EMAIL_FROM`, contact recipient vars for mail
- [ ] Review **Admin → Settings**: date format, minimum deposit, deposit window (default 14 days), billing period, and bank/MoMo payment details
- [ ] Cron route protected: `/api/cron/expire-bookings` returns 401 without bearer secret
- [ ] Unpaid applications (no deposit) close after the Settings deposit window without locking beds
- [ ] After deploy: run `npm run db:sync` against the production Neon branch if schema lagged (through `0014`); then `npm run db:seed:migrate` for universities
- [ ] Confirm cancelled applications show as **Cancelled** (not Failed/expired)
- [ ] Open **House Rules** — shows acceptance date when accepted; after a fresh login without acceptance, lands on rules + form
- [ ] Mobile: public site, login/register, Book a Room flow, deposit upload, working-hostel switcher in drawer, and manager Bookings usable on phone

## 8. Go-live notes

- Receipts / avatars / ID cards are stored as data URLs in Postgres for now (fine for launch volume; object storage later)
- Only **ADMIN** can change room types / provision rooms / manage residences / view full audit / manage org admins / edit Settings
- **MANAGER** and **ADMIN** can review bookings and view balances
- Hostel staff (STAFF/MANAGER) are residence-scoped; org admins are not tied to a single hostel
- Beds are reserved only after a deposit proof at or above the Settings minimum (non-refundable; default GHS 1,000)
- Residents cannot start a second booking while one is still PENDING with deposit proof
- Legacy paths (`/admin/balances`, `/admin/staff`, `/admin/reviews`, etc.) redirect into People / Rooms / Payments / Bookings hubs
- System version is shown in the portal sidebar footer (`package.json`)
