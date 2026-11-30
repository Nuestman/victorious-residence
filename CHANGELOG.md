# Changelog

All notable changes to Victorious Residence are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Soft-launch UAT with Victorious management
- Object-storage receipts / avatars / ID cards when scaling (kept as Postgres data URLs for launch)
- Remaining ROADMAP P1–P3 items

## [0.10.0] - 2026-11-30

### Added

- Guided resident **booking flow v2** (`/resident/book` → review → pay → confirmed) with stepper, bed picker, sticky summary, bank/MoMo payment details (card shown disabled), copy buttons, and tap-to-dial USSD; plan in `docs/NEW-BOOKING-FLOW.md`
- Admin **Settings** (`/admin/settings`): date/time format, minimum deposit (GHS), deposit payment window (days), hostel fee billing period (academic year / semester), academic-year label, bank account + MTN/Telecel MoMo numbers; audited on save
- Global `app_settings` single-row store (defaults match prior hard-coded Ghana values); booking, payments UI, and public price suffixes read from settings
- Settings-driven **date/time formatting** (`src/lib/dates.ts`) with Africa/Accra timezone and default **DD/MM/YYYY** / 12-hour; used across portals, audit, payments, messages, and booking pages
- Staff **Bookings** hub (`/admin/bookings`, `/manager/bookings`) with search + status filters and detail pages; replaces Review queue in the sidebar
- Permanent redirects from `/admin|manager/reviews` → `/admin|manager/bookings`
- Admin **People → Admins** tab: create / edit / delete organization ADMIN accounts (org-wide, no hostel); cannot delete self or the last admin
- Sidebar **Coming soon** placeholders: Notifications + Help Center (all portals); Support Tickets (resident) / Maintenance (admin/manager)
- Booking `payment_method` (`BANK_TRANSFER` | `MOMO_MTN` | `MOMO_TELECEL` | `CARD`) set by the v2 payment step

### Changed

- Deposit minimum and unpaid-application abandon window come from Settings (env `BOOKING_APPLICATION_ABANDON_DAYS` removed); approving a booking only requires amount paid > 0 so raising the minimum later does not strand earlier deposits
- Public and browse room price tags use billing-period suffix (`/ bed / year` or `/ bed / semester`)
- Portal sidebar labels are **title case**; resident nav order is Browse Rooms above Book a Room; Profile / Settings / Help moved out of the main admin/manager/resident nav lists into chrome (user badge / sidebar footer)
- Bank and MoMo numbers on the payment step are settings-backed (no hard-coded account constants in UI)

### Fixed

- Sixteen pre-existing ESLint errors (React Compiler purity / set-state-in-effect patterns, unused imports) cleared; lint is warnings-only

### Migrations

- `0013_booking_payment_method` — nullable `bookings.payment_method`
- `0014_app_settings` — `app_settings` table + seed `global` row  
  Run `npm run db:sync` (or `npm run db:migrate`) on each Neon branch after deploy

## [0.9.0] - 2026-11-30

### Added

- Admin **Review queue** (`/admin/reviews` + detail) in the sidebar, scoped to the working hostel; admin Payments deep-links use `/admin/reviews`
- Shared `PortalIconLink` for consistent view/edit row actions across admin, manager, and resident portals
- Staff **Manage booking** on resident detail (after booking history) for active allocation or pending booking
- Resident **tenancy agreement** step (`/resident/bookings/[id]/agreement`) required before deposit or full payment proof; acceptance stored on the booking (`agreement_accepted_at`, `agreement_version`)
- Resident **House rules** page (`/resident/agreement`) in the sidebar; shows acceptance timestamp/version or the accept form
- User-level house-rules acceptance (`house_rules_accepted_at` / `house_rules_version`); login and register send residents here until accepted
- Booking `closed_reason` (`CANCELLED` | `EXPIRED` | `REJECTED`) so closed applications show the correct outcome

### Changed

- Cancel / change-room flows use approve/reject-style **button + modal** UX on review pages, resident booking detail, and resident detail (shared `BookingManagePanel`)
- Portal table/list **View / Edit / Open / Review** text actions replaced with view and edit icons system-wide
- Messages inbox left-column rows use alternating backgrounds; selected conversation highlight unchanged
- Apply flow: select room → select bed → accept agreement → pay deposit/full → staff approval
- Staff review detail shows tenancy agreement acceptance timestamp and version
- Cancelled / expired / rejected bookings no longer all display as “Failed / expired”

### Fixed

- Portal breadcrumbs for review detail resolve under both `/admin/reviews` and `/manager/reviews`
- Booking path revalidation includes `/admin/reviews` after approve/reject/cancel/upgrade

### Migrations

- `0010_booking_tenancy_agreement` — booking agreement acceptance columns
- `0011_booking_closed_reason` — `booking_closed_reason` enum + `closed_reason` (with backfill)
- `0012_user_house_rules` — user house-rules acceptance columns (backfill from booking acceptances)  
  Run `npm run db:sync` on each Neon branch after deploy

## [0.8.0] - 2026-11-30

### Added

- Centralized admin **working hostel** switcher in portal chrome (header on desktop; mobile drawer above the version footer); managers see a locked campus badge
- Ghana **universities + campuses** schema, seed data, and resident school/campus fields on profile, people forms, and resident detail
- Portal **breadcrumbs** for nested admin / manager / resident routes
- Rooms hub **Occupancy** tab (types | provision | occupancy) with inventory filters; room edit form and delete inventory actions
- People hub **search / allocation / bookings / role** filters (admin + manager)
- Payments hub **dashboard** (collections summary + transactions table) alongside outstanding balances
- Public-site **Framer Motion** kit (`Reveal`, `Stagger`, hero entrance) across home, rooms, facilities, gallery, about, contact, and room detail
- Menu open/close motion via Framer Motion (`AnimatePresence`) for public mobile nav, user badge, campus switcher, and portal drawer

### Changed

- Admin People / Rooms / Payments / Occupancy / Overview all read and write against the cookie-backed working hostel (creates lock to that campus)
- Occupancy board lives under `/admin/rooms?tab=occupancy` (standalone occupancy route still works as a thin view)
- Campus switcher open state matches the user-badge dropdown (cream panel, check mark, pill trigger)
- Title-case headings and button labels via global base styles

### Fixed

- Admin campus context no longer requires switching on every page before lists and actions apply

### Migrations

- `0007_rooms_sort_order` / `0008_drop_rooms_sort_order` (transient sort-order experiment; net no room sort column)
- `0009_universities_and_campuses` — `universities`, `university_campuses`, and user FKs  
  Run `npm run db:sync` (and `npm run db:seed:migrate` for university seed) on each Neon branch after deploy

## [0.7.0] - 2026-11-29

### Added

- Resident create / update / delete flows for admin and manager People hubs
- Staff delete flow, alongside existing create / update support
- Resident detail edit modal with campus-aware admin/manager controls

### Changed

- Staff directory actions now open profile-style detail views via `View`
- Staff detail pages now use the same square avatar + details hero pattern as resident/booking detail
- Staff edit forms moved behind detail-page edit actions to reduce page clutter
- Resident and staff detail pages now expose modal edit actions from the details column
- Default fallback avatar artwork updated for square cover usage

### Fixed

- Default avatar illustration no longer leaks outside its background in detail hero cards

## [0.6.0] - 2026-11-29

### Added

- Shared portal UI kit (`SectionCard`, `PortalTable`, `SegmentedTabs`, `StatusPill`, `DashboardStats`, `DetailGrid`, create/portal modals)
- Hub routes with tabbed navigation
  - `/admin/people` (residents | staff), `/admin/rooms` (types | provision), `/admin/payments`
  - `/manager/people`, `/manager/payments`
  - `/resident/browse` (room browsing; `/resident` is now Overview)
- Staff detail view for staff edit pages; approve/reject review actions via modals

### Changed

- Migrate Next.js 16 `middleware.ts` → `proxy.ts` (role-gated Auth.js request proxy)
- Portal information architecture — sidebar consolidated; legacy list paths redirect to hubs
  - `/admin|manager/residents|staff` → `/…/people?tab=…`
  - `/admin/room-types|provision` → `/admin/rooms?tab=…`
  - `/admin|manager/balances` → `/…/payments`
- Admin, manager, and resident overviews rebuilt with linked stats and tables
- Booking manage, profile, balances, audit, occupancy, and reviews restyled onto portal primitives
- Portal footer keeps Public site only; version remains in the sidebar footer (matched bar height)
- `UserAvatar` sized API (`sm`–`xl`) + fill modes

### Fixed

- Manager overview, review queue, and recent reviews scoped to the manager’s campus
- Portal mobile menu closes reliably on navigate

### Planned (carried)

- Soft-launch UAT; production secret hygiene
- Object storage for receipts, avatars, and ID cards
- Live MoMo/bank gateways, maintenance tickets (see ROADMAP)

## [0.5.0] - 2026-11-27

### Added

- Cancel residence / booking and upgrade or change rooms
  - Residents manage from booking detail (`/resident/bookings/[id]`)
  - Managers/admins manage from resident detail and review detail (staff note required)
  - Releases inventory; deposits stay non-refundable by policy
- Resident ID card photo uploads (Ghana Card / national ID + student ID)
  - Alongside number fields on `/profile` (RESIDENT only)
  - Visible to managers/admins on resident detail
  - Migration `0006_user_id_card_images`
- Brand assets across product surfaces
  - Seal + wordmark logos, favicons / app icons
  - Portal chrome, public header/footer, and email wordmark
- Git `development` + Neon development local workflow (`docs/local-development.md`)
- GitHub Action `sync-development.yml` keeps `development` aligned with `master` after merges
- `npm run db:sync` for push/migrate hybrid databases
- Migration `0005_booking_amount_paid` (closes deposit/balance schema drift)

### Changed

- Profile ID fields/uploads hidden for admin, manager, and staff accounts
- Resident portal nav label “Browse Rooms”
- Training checklist covers cancel, upgrade, and ID card photos

### Planned (carried)

- Soft-launch UAT; production secret hygiene
- Object storage for receipts, avatars, and ID cards
- Live MoMo/bank gateways, maintenance tickets (see ROADMAP)

## [0.4.0] - 2026-11-26

### Added

- Public hospitality site (`/`, `/rooms`, `/facilities`, `/gallery`, `/about`, `/contact`)
  - Shared public header/footer, room cards, galleries, live availability
  - Contact form + staff inquiry inbox (`/admin/inquiries`, `/manager/inquiries`) with Resend email
- Multi-residence admin CMS (`/admin/residences`) and working-campus switcher
- `STAFF` role; staff directories for admin (`/admin/staff`) and manager (`/manager/staff`)
  - Managers create/edit `STAFF` only; only admin may assign `MANAGER`
- User profile (`/profile`) for all signed-in roles
  - National ID, student ID, hometown, emergency contact, avatar, password change
- Deposit-based bed reservation (≥ GHS 1,000 non-refundable) instead of timed auto-holds
  - `bookings.amount_paid`; bed locks only after deposit proof
- Payment balances tracking (`/admin/balances`, `/manager/balances`)
  - Full / paid / remaining on review and resident detail
  - Email payment reminder button (Resend)
- Admin audit log UI (`/admin/audit`) with search and filters
  - Logs sign-in, sign-out, registration, campus switch, and existing domain actions
- Post-launch docs: `docs/ROADMAP.md`, public showcase design notes, social copy
- App version shown in portal sidebar footer (`package.json` → `src/lib/version.ts`)

### Changed

- Shared portal chrome (sidebar + header) replaces per-role nav components
- Booking / training / proposal copy updated for deposit reservation
- Cron expires unpaid applications only (deposit reservations are not timed out)
- Inventory and admin overview scoped to selected campus

### Planned (carried)

- Soft-launch UAT; production secret hygiene
- Object storage for receipts and avatars
- Live MoMo/bank gateways, maintenance tickets (see ROADMAP)

## [0.3.0] - 2026-10-27

### Added

- Phase 4 hardening (partial)
  - Resident self-registration (`/register`) with auto sign-in
  - Staff training checklist (`docs/training-checklist.md`)
  - Residents list + detail pages for manager (`/manager/residents`) and admin (`/admin/residents`)
- Phase 3 manager review workflow
  - Overview with occupancy + ready-to-review counts (`/manager`)
  - Review queue with proof / all-pending filters (`/manager/reviews`)
  - Booking detail with receipt view
  - Race-safe Approve (OCCUPIED) / Reject (release bed) + audit logs
- Phase 2 resident booking flow
  - Public home live availability counters
  - Browse room types → choose available bed → atomic hold
  - Payment reference + receipt upload (≤1.5MB image/PDF as DB data URLs)
  - My bookings list and booking detail
  - Hourly cron route `/api/cron/expire-bookings` + `vercel.json`
- `docs/` directory with plan, proposal, invoice, and training docs
- Root `CHANGELOG.md` and `docs/README.md` index

### Changed

- Local/production Node server default port set to `17017` (`npm run dev` / `npm start`)

### Fixed

- Vercel/production TypeScript build failures in Auth.js JWT module augmentation
- Lazy database client so builds do not require `DATABASE_URL` at import time
- Dependabot alert: force transitive `esbuild` to `>=0.25.0` via npm `overrides`

## [0.2.0] - 2026-10-27

### Added

- Admin inventory CMS
  - Room type create / edit / deactivate (`/admin/room-types`)
  - Bulk room provisioning with auto-generated bed spaces (`/admin/provision`)
  - Occupancy board (room → bed status matrix) (`/admin/occupancy`)
- Shared availability and occupancy query helpers
- Admin navigation across CMS pages
- Audit log writes for room-type and provisioning actions

### Changed

- Admin overview uses live availability aggregates
- Resident portal reads availability via shared query helper
- `PLAN.md` progress updated for Phase 0 complete and Phase 1 shipped

## [0.1.0] - 2026-10-26

### Added

- Next.js App Router foundation with TypeScript and Tailwind
- Drizzle schema for residences, users (roles), room types, rooms, bed spaces, bookings, audit logs
- Neon Postgres connection, initial migration, and seed script
- Auth.js credentials login / logout with `RESIDENT`, `MANAGER`, and `ADMIN` roles
- Role-gated routes for `/resident`, `/manager`, and `/admin`
- Portal shells with live read-only inventory counts
- Project proposal, invoice draft, and architecture plan
- Environment template (`.env.example`)

[Unreleased]: https://github.com/Nuestman/victorious-residence/compare/v0.10.0...HEAD
[0.10.0]: https://github.com/Nuestman/victorious-residence/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/Nuestman/victorious-residence/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/Nuestman/victorious-residence/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/Nuestman/victorious-residence/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/Nuestman/victorious-residence/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/Nuestman/victorious-residence/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/Nuestman/victorious-residence/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/Nuestman/victorious-residence/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Nuestman/victorious-residence/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Nuestman/victorious-residence/releases/tag/v0.1.0
