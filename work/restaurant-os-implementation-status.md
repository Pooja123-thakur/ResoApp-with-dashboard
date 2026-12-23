# Restaurant OS dashboard implementation status

This is the local review build for Royal India Palace. The overview uses the supplied design as its visual reference. The dashboard uses the Palace’s burgundy and brass palette, with sample reporting data for Richmond Hill and Astoria. The order queue, payment trace and fulfilment actions use the existing ordering mockup. No production migration or deployment is part of this change.

| UX ID | Review surface | Current behavior and remaining work |
|---|---|---|
| UX01 | Overview | Scoped dashboard, four KPIs, kitchen and reservations summary, alerts and four quick actions; sales chart, top items and branch comparison fold under More insights. Historical totals are fixtures. Live analytics and freshness signals need provider data. |
| UX02 | Navigation and details | Light theme. One place to navigate: the sidebar lists Overview and up to 10 areas in the order of an owner's day, and the open area lists its pages in place. No top tab bar, no page repeats sidebar links, and page heads show just the name and actions. Long tab rows fold behind More. Every record (order, dish, reservation, customer, event, campaign, offer, post, page, payment, team member, meal plan) opens its details only after a click, with × to close. |
| UX02 | Orders & Operations → Live orders | Four-column live board, scoped filters, order detail tabs, demo acceptance/rejection, payment trace, ETA and activity. Authenticated dispatch, concurrent acceptance and server-side verification remain pending. |
| UX03 | Kitchen display | Station cards with item quantities, timing, priority, marking prepared, packing checklist and readiness updates. The list and performance views share ticket state. Production station authorization and scheduling persistence need a kitchen service. |
| UX04 | Pickup & curbside | Separate pickup and curbside tables, vehicle and arrival details, acknowledgement, runner and collection simulation. Atomic claims and verified real handoff remain provider and backend work. |
| UX05 | Delivery | Delivery-only table, driver assignment, demo route diagram and simulated courier milestones. Courier connection, reassignment, serviceability and proof remain pending. |
| UX06 | Exceptions | Exception table, order case details, notes, ETA, full or partial refund requests and simulated confirmation. Backend authorization, item-level approvals and reconciliation remain pending. |
| UX07 | Menu items | Search, cuisine/category/menu/diet and availability filters, pagination, stable IDs, branch-local prices and bulk availability confirmation. Master publication, pagination and chain approval remain pending. |
| UX08 | Menu item drawer | Full-page item editor with live preview, variants, cuisine, nutrition, availability, translations, history, local drafts and demo publication. Structured modifier rules, image processing and verified nutrition require catalog services. |
| UX09 | Website editor | Section, approved layout choices, theme, font, headline, CTA, copy and hours drafts. Desktop/mobile section preview and draft restoration. Live publish and rollback require authenticated versioned publishing. |
| UX10 | Pages, languages & domains | Website configuration and readiness review. Page management, verified domains and localization release workflows are pending. |
| UX11 | Reservations | Date-scoped bookings, waitlist and status tabs, reservation detail panel, walk-in entry, floor map and local table moves, blocks and merges. Capacity, hold expiry, deposits and production calendar remain pending. |
| UX12 | Catering & events | Sample inquiry pipeline and local event, quote expiry and deposit-term drafts. Quote versions, acceptance and binding contracts remain pending. |
| UX13 | Venue availability | Review venue examples and start an inquiry. Live capacity, holds and conflict prevention require a booking service. |
| UX14 | Offers | Draft benefit, type, code, dates, qualifying items, fulfilment and cap. Live eligibility, caps and approval remain pending. |
| UX15 | Customers | Branch-scoped demo order contacts with masking and order links. Consent ledger, access policies and export controls remain pending. |
| UX16 | Loyalty & gift cards | Review public journeys and planned ledger status. Authoritative balances, redemptions and QR verification remain pending. |
| UX17 | Reviews & complaints | Sample reviews and local reply drafts. Private case management, moderation and publishing integrations remain pending. |
| UX18 | Marketing | Local channel, audience, budget, scheduling and copy drafts. Approved audiences, publishing and attribution remain pending. |
| UX19 | Reports | Overview sales chart and branch comparison plus existing operational counts. Reconciled reporting, filters by source and scoped export remain pending. |
| UX20 | Payments & reconciliation | Scoped sample transaction list, payment states and order trace. Provider settlements and live refund reconciliation remain pending. |
| UX21 | Locations | Switch pilot and demo location. Local availability, drafts and hours remain scoped to the selected branch. Server-side hierarchy, assignment and inheritance remain pending. |
| UX22 | Team & permissions | Permission and operational role review. Authentication, scoped invitations, enforcement and revocation remain pending. |
| UX23 | Integrations | Review connection status and enter payment or order simulation. Production credentials, sandbox evidence and provider setup remain pending. |
| UX24 | Business settings | Local order-pause confirmation, service-mode toggles and website-hours drafts. Versioned tax, fee, policy, consent and audit control remain pending. |
| UX25 | Restaurant setup | Existing pasted menu import and branding intake preview. File extraction, approval gates and production onboarding remain pending. |
| UX26 | App readiness | Website preview and release-readiness status. App store ownership, signing, coordinated release and shared backend integration remain pending. |
| UX27 | Restaurant Assistant | Persistent launcher and contextual drawer. Suggestions for hours, prices, offers and order links, with explicit confirmation for local changes. Model service, governed permissions and source trace remain pending. |
| UX28 | Agents & automation | Capability and approval readiness review. External agents, schedules and autonomous business commands remain disconnected. |
| UX29 | Platform administration | Separate restricted-access review state. Platform service, tenant isolation and audited support access remain pending. |

The shell adds no new API, database schema, or credentials. Each review branch keeps its drafts in browser storage. Existing Richmond Hill drafts keep their storage key. The order mockup and its embedded owner view continue to share the review session. For browser QA, verify the overview at desktop and phone widths, open an exact order from the overview, change branch and confirm scoped records, then save and revisit catalog, offer and website drafts. A production rollout requires the outstanding integrations, backend isolation checks and release approval described in the specification.

## Review evidence

- [Desktop overview](restaurant-os-dashboard-desktop.png) and [mobile overview](restaurant-os-dashboard-mobile.png).
- Chrome checked layout widths of 320, 390, 768, 920, 1024, 1440 and 1672 px, scoped navigation, curbside arrival through collection, offer and item drafts, website preview, assistant confirmation and pause enforcement in demo guest checkout.
- The 65 existing repository tests passed. Production release remains pending the backend, provider and access checks above.


## Additional reference screens

- [Live Orders](restaurant-os-screens/live-orders.png) and [Kitchen Display](restaurant-os-screens/kitchen-display.png)
- [Menu & Catalog](restaurant-os-screens/menu-catalog.png) and [Menu Item Add / Edit](restaurant-os-screens/menu-item-editor.png)
- [Reservations](restaurant-os-screens/reservations.png) and [Pickup & Curbside](restaurant-os-screens/pickup-curbside.png)
- [Delivery](restaurant-os-screens/delivery.png) and [Exceptions & Refunds](restaurant-os-screens/exceptions-refunds.png)
- Mobile checks for [Reservations](restaurant-os-screens/reservations-mobile.png) and [Live Orders](restaurant-os-screens/live-orders-mobile.png)

The screenshots use the repository’s demo branch names and records. Chrome verified the eight workspaces, order acceptance, station prep and packing, curbside collection, driver assignment, refund confirmation, cuisine filtering, item draft and demo publishing, and reservation table movement. The 65 repository tests passed. The delivery route is illustrative. Refund confirmations, item publication, and reservation changes are local demo operations.
