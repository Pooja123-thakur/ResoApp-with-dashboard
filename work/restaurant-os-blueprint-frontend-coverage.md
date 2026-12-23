# Restaurant OS: frontend coverage against the Architecture Blueprint v1.1

**Tested:** 23 December 2026, against the prototype at commit `5291c87` (website, checkout, owner dashboard and the six staff roles).
**Blueprint:** *Restaurant OS — Complete Architecture & Engineering Blueprint*, v1.1, 14 December 2026.

## How this was tested

1. A browser (Playwright with Chrome, 1440 × 900) opened every screen and recorded what a user actually sees:
   - all 29 dashboard pages, and every tab on each page (about 120 tabs);
   - the order queues and the kitchen display, which run inside the dashboard's embedded frame;
   - the five non-owner roles (Manager, Kitchen, Runner, Dispatcher, Finance);
   - the website home page, 18 website pages, checkout, the guest account menu, and the menu item editor.
2. Each frontend item in the blueprint (148 in all) was turned into a check and looked for in that recorded text.
3. Every borderline result was read by hand. Keyword hits that didn't really match were corrected. For example, "late" matched "later", and "verified" matched "Payment verified".
4. Behaviour behind a click or a step (card declined, allergen fields, account menu) was opened and checked directly, or read in the code.

**Legend:** ✅ on screen and working in the demo · 🟡 partly there · ❌ not in the frontend · ⚪ backend only, so it can't be checked in a frontend prototype

## Summary

| | Count |
|---|---|
| ✅ Covered | 94 of 148 (64%) |
| 🟡 Partial | 20 |
| ❌ Missing | 34 (15 of these belong to the three missing surfaces — Super Admin, shared app, agents — or to later phases) |
| ⚪ Backend only (listed at the end) | 15 |

**Restaurant-facing screens are well covered.** That covers the website, checkout and payment states, the owner and staff dashboard, menu management, kitchen, reservations, events and catering, CRM, loyalty, marketing, finance, integrations and AI with approvals. Almost every item the blueprint lists for these areas is on screen. The menu item editor goes beyond the blueprint in places: it records allergen evidence, a verification date, and states that "an unchecked allergen means unverified".

**Three whole product surfaces have no frontend yet:**
1. The **SaaS Super Admin** (blueprint 9.1C).
2. The **shared multi-restaurant consumer app** (9.1D). The dashboard has a *branded* single-restaurant app page instead, but the blueprint says shared app first and branded apps later.
3. The **external agent console** (section 19, planned for a later phase).

**The biggest gaps on screens that already exist:**
1. No way to connect an external POS, and no choice of native, external or hybrid POS mode.
2. No dine-in QR ordering tied to a table: no table sessions, and no QR codes to revoke or regenerate.
3. No language switcher on the website, although translations can already be entered in the dashboard.
4. No customer privacy requests (export or delete one guest's data).
5. Catering quotes have no expiry, revisions or group voting.
6. Table reservations have no holds, deposits or cancellation policy.
7. Checkout doesn't handle a price change or an item selling out mid-checkout.
8. No AI usage meter.

## Update, 23 December 2026: UI added for every missing and partial item

After the first test, a screen was built for each ❌ and 🟡 frontend item below. They use demo data in the browser; the server side comes later.

**New result: all 54 open frontend items now have a screen.** What can't be done in a browser is listed under *Still not included* at the end of this update.

| Blueprint item | Where it is now |
|---|---|
| SaaS Super Admin (9.1C): tenants, onboarding, suspend, brands and domains, plans and billing, usage and limits, platform and integration health, support console, audit and security events, platform configuration | New **Super Admin** role (`owner-dashboard.html?role=superadmin`, also in the role switcher and on the staff sign-in page): Restaurants, Plans & billing, Usage & cost, System health, Support access, Security & audit, Features & maintenance, AI agent registry. Other tenants are marked “(sample)”. |
| Shared multi-restaurant consumer app (9.1D) | `consumer-app.html`: Discover, Search, restaurant page and menu, Orders and reorder, Rewards wallet with a code per restaurant, Profile with notifications and privacy. Phone frame on desktop, full screen on mobile. |
| External agent interface (19) | Dashboard → Integrations → **AI Agents & API**: agents with scopes and daily limits, review, pause and revoke, approval queue, “always ask me” rules, API keys with rotate and revoke, call log. Super Admin → **AI agent registry**. |
| External POS, native / external / hybrid mode, data ownership, sync conflicts, paid-but-not-in-kitchen (13) | Integrations → **POS & Kitchen Connection**: mode cards, Toast / Square / Clover / Lightspeed with a connect wizard, “Which system is in charge” table, sync log with a price conflict to resolve, missed-order alert with Send again or Print. |
| QR dine-in: table sessions, routing, revoke and regenerate (15.3) | Orders → **Tables & QR Ordering**: live floor of 20 tables (status, guests, time, bill, help and bill requests), a QR code per table with Try it, Print, New code and Turn off, other QR codes, table-ordering settings. Checkout opened with `?table=N` is a dine-in order: no time step, phone optional, “Pay your server”, ticket marked “Dine-in Table N”, and “We’ll bring it to Table N”. |
| Price changed → confirm again (12.4) | Checkout payment step: notice with old and new price and new total; Pay stays locked until **Accept new price** or **Remove**. Demo link “Price changed”. |
| Item sells out during checkout (11.4) | Checkout payment step: item removed, **Continue without it** or **Choose a replacement**; Pay locked until chosen. Demo link “Item sold out”. |
| Double-click protection | Pay locks at once and shows “Placing your order…”; one order and one kitchen ticket are created. |
| Offline state | Banner on the website, checkout and dashboard; Pay is locked while offline. |
| Website language switcher (9.1A, 15.4, 27) | `website-language.js`: in the site menu and the footer on the website, checkout and group vote. English, हिन्दी, Español, ਪੰਜਾਬੀ, Français for the site’s own buttons and headings; the page language is set. Dish text stays in English until the restaurant adds translations. |
| Guest notification preferences, marketing consent, export and delete (17.1, 23.3) | Website account menu → **Notifications & privacy**: order-update channel, offers per channel (email, text, WhatsApp, app) with the date agreed, Download my data, Delete my account. A delete request appears in the dashboard’s Privacy Requests. |
| Guest privacy requests on the restaurant side | Customers → **Privacy Requests**: log, 30-day due date, download a copy, delete with receipts kept; links from each customer profile. |
| Table holds, deposits, cancellation and no-show policy; venue holds with expiry; event refund policy (16) | Reservations → **Booking & Deposit Rules**: active holds with time left (Extend, Confirm, Release), table rules, hall rules and refund tiers, catering quote rules, “What guests see”. The website booking form shows the same rules, with the deposit for 8+ guests worked out. |
| Quote validity, revisions, group voting (16) | Catering & Events → event details: Quote Status, Quote Versions, “Valid until” and “What changed” on each revised quote, Group Vote results. `group-vote.html`: guests vote on package and date; the host sends the top choice. |
| Menu versions and rollback (15.1) | Menu → **Menu Versions**: live version, unpublished draft (Publish or Discard), history with Compare and Restore. |
| Ledger view (14) | Reports & Finance → **Ledger**: double-entry lines for sales, tax, tips, fees, card fees and a refund; balance check; account filter; CSV. Finance role sees it too. |
| Platform-managed payments option (14.1) | Settings → **How You Get Paid**: your own Stripe account, or let Restaurant OS manage payouts (with the identity-check step). |
| Demand forecasting (18.2) | Reports & Finance → **Forecast & Staffing**: 7-day orders with a likely range, dine-in guests, suggested kitchen, floor and driver staff, prep, and the reasons (festivals, weekend, weather). Manager sees it too. |
| AI action log and AI usage allowance (18.5, 26.3) | Integrations → **AI Activity Log** (who asked, what the AI did, who approved, tool; real dashboard commands are added as they happen). Account & billing → AI actions meter. |
| QR redemption and points ledger (17.2) | Customers → **Counter Redemption**: look up by code, redeem once (a second tap is refused), points ledger. Manager sees it too. |
| WhatsApp campaigns, in-app messages (17) | Marketing → WhatsApp and In-app Messages tabs, with sample campaigns. |
| KDS item-by-item progress | Kitchen tickets: each dish can be ticked; the station is done when all its dishes are. |
| Kitchen throttling, branch time zone | Locations → Ordering Rules: time zone, most orders per 15 minutes; time zone in the service editor. |
| Staff sign-in screen | `staff-login.html`: email and password then a 6-digit code, or a 4-digit PIN for kitchen and counter tablets; choose a location; opens that person’s workspace. The checkout footer links to it. |
| Brand level (tenant → brand → branch) | Location picker groups branches under the brand; Super Admin shows brands per restaurant. |
| 0% commission message | Account & billing note, Plans page, consumer app page. |
| Voice ordering | MenuAssist and the Palace host get a microphone in browsers that support speech to text; it follows the chosen language. |

### Still not included

These need a server, a store submission, or a decision, so a browser prototype can’t finish them:

1. **Everything in the ⚪ backend list below.** The new screens show the right states, but nothing is enforced on a server yet: holds don’t expire on their own, POS and WhatsApp aren’t really connected, the ledger and forecast are sample numbers, and sign-in accepts the demo password.
2. **Native iPhone and Android apps.** `consumer-app.html` shows the screens and flow; store builds and push certificates come later.
3. **Real QR codes.** The table codes are drawn for the preview. The live server must print scannable codes that open `order-flow.html?table=N`.
4. **Translations checked by native speakers.** The switcher translates about 80 site labels; it isn’t a full site translation, and the restaurant should have each language checked before launch.
5. **Phone-call voice ordering.** Only the browser microphone is done, and it isn’t available in Firefox.
6. **A guest sign-up and sign-in flow** for the website and shared app. The account menu works for a signed-in guest, but there is no guest registration screen.
7. **Decision still open (27.3):** whether the pilot launches the shared app first, as the blueprint says, or the branded app the dashboard shows today.

---

## 1. Product surfaces (blueprint 2.1)

| Surface | Status | What the prototype has |
|---|---|---|
| Restaurant Admin | ✅ | Owner dashboard with 29 pages and one shell for six roles |
| Restaurant website | ✅ | Website and menu book, ordering, reservations, catering, banquets, gift cards, rewards |
| AI assistant (customer and staff) | ✅ | MenuAssist on the website; "Ask AI" bar on the dashboard; approvals in Automations |
| QR ordering | 🟡 | Website "Scan menu" QR, dashboard "Menu Print / QR", and a help article on printing table QR codes. There is no table-context ordering |
| Shared consumer app (multi-restaurant) | ❌ | Only a branded single-restaurant app page (preview, store status, push messages) |
| SaaS Super Admin | ❌ | Nothing yet |
| External agent interface | ❌ | Nothing yet (the blueprint puts this in Phase 7) |

## 2. Restaurant Admin areas (blueprint 9.1B)

| Area | Status | Where |
|---|---|---|
| Overview dashboard | ✅ | Overview: needs-attention list, quick actions, metrics, festival strip |
| Menu and modifiers | ✅ | Menu & Catalog; item editor with modifier groups (minimum and maximum selections) |
| Menu translations and publishing | ✅ | Item editor → Translations (Hindi, French, Spanish, Punjabi); Save Draft / Preview / Publish |
| Branches and opening hours | ✅ | Locations & Hours: two branches, weekly hours, holiday hours, ordering rules |
| Orders and order details | ✅ | Live orders board, order drawer (details, timeline, notes, payment trace) |
| Kitchen operations | ✅ | Kitchen Display: stations, timers, packing checklist, performance |
| Reservations and events | ✅ | Reservations, Catering & Events, Event Spaces |
| Promotions and deals | ✅ | Create offer: coupons, bundles, BOGO, scheduled, performance |
| Customer management | ✅ | Customers: segments; per-guest orders, reservations, catering, loyalty, notes |
| Loyalty and gift cards | ✅ | Loyalty & Rewards; Gift Cards & Meal Plans |
| Staff and permissions | ✅ | Team: members, access levels, schedule |
| Website and branding | ✅ | Website builder (live preview, publish, versions), Theme & Branding, pages, SEO, domains |
| Integrations | ✅ | Integrations: connected, needs attention, last sync |
| Analytics | ✅ | Reports: sales, orders, menu, customers, reservations and catering, financials |
| Subscription and usage | ✅ | Account & Billing: plan, limits, usage, invoices |

## 3. SaaS Super Admin (blueprint 9.1C)

| Item | Status |
|---|---|
| Tenant onboarding and suspension | ❌ |
| Brand and domain oversight across tenants | ❌ |
| Plans, subscriptions and billing (platform side) | ❌ |
| Usage metering and limits per tenant | ❌ |
| Platform operational health | ❌ |
| Integration health across tenants | ❌ |
| Support tools | 🟡 The restaurant side has "Let support view my account", which switches itself off after 24 hours. There is no support console |
| Platform audit and security events | ❌ |
| Platform configuration | ❌ |

## 4. Website, checkout and guest account (blueprint 9.1A, 9.1D, 12)

| Item | Status | Notes |
|---|---|---|
| Brand theme from configuration | ✅ | 10 colour sets and the logo, published from the builder |
| Branch selection | ✅ | Richmond Hill and Astoria |
| Published menu, categories, search and filters | ✅ | Menu book with tabs and filters |
| SEO metadata and structured data | ✅ | schema.org `Restaurant` data in the page; SEO & Meta in the dashboard |
| Custom domains | ✅ | Domains & Hosting, with TLS health |
| Guest sign-in, profile, saved addresses | ✅ | Account menu: My Profile, My Orders, Track Order, Saved Addresses, Favorites |
| Order history, favorites, reorder | ✅ | My Orders and Favorites |
| Customize items (spice and other choices) | ✅ | Spice level carried into the bag and the kitchen ticket |
| Pickup, curbside, delivery, ASAP or scheduled | ✅ | Checkout steps 1–4 |
| Review the total before paying (tax, tip, fees) | ✅ | "Review and pay" with Change links |
| Card declined, then retry | ✅ | "Your card was declined. Nothing was charged and your bag is saved." |
| Payment still being confirmed | ✅ | "Payment still checking" state |
| Confirmation and order number | ✅ | RH-#### shown, and the order appears in the dashboard |
| Order tracking | ✅ | Track page with statuses |
| Reservations, catering, banquets, gift cards, rewards | ✅ | Website pages for each |
| Guest checkout without an account | ✅ | |
| **Price changed → guest must confirm again** | ❌ | Blueprint 12.4. Not handled |
| **Item sells out during checkout** | ❌ | Blueprint 11.4 `ITEM_UNAVAILABLE`. Not handled at checkout |
| Double-click protection on "Place order" | 🟡 | Not confirmed in this test |
| Language switcher for guests | ❌ | Translations exist in the dashboard, but the website is English only |
| Guest notification preferences | 🟡 | Text updates are offered at checkout. There is no preferences screen |
| Shared multi-restaurant discovery | ❌ | See section 1 |
| Native iOS and Android app | ❌ | Dashboard shows sample App Store status only |
| 0% commission message | ❌ | Optional. Could be a selling point on the website |

## 5. Orders, kitchen and POS (blueprint 12, 13, 15.2)

| Item | Status | Notes |
|---|---|---|
| Order states from received to collected or delivered, plus cancelled | ✅ | Awaiting acceptance → confirmed → preparing → ready → handoff |
| Payment status kept separate from order status | ✅ | Payment shows Paid or Refund pending on its own |
| Cancellation, full or partial refund, disputes | ✅ | Exceptions & Refunds, Dispute Queue |
| Not-accepted alerts | ✅ | Reminder at 1 min, escalation at 2, auto-cancel at 5; "Late order alert" automation |
| Manual fallback | ✅ | Print Queue, Create Order |
| KDS live queue, stations, timers, priority | ✅ | |
| KDS packing checklist and kitchen performance | ✅ | Avg. prep 17 min, on-time % |
| KDS item-by-item progress | 🟡 | Done per station ticket ("Mark Prepared"), not per dish |
| Native kitchen mode | ✅ | |
| **External POS connection** (Toast, Square, Clover) | ❌ | Integrations has no POS category. Finance says "No payment or POS provider connected" |
| **Choose native, external or hybrid POS mode** | ❌ | Blueprint 13.1 |
| Data ownership per system (13.2) | ❌ | No screen says which system is the source of truth |
| POS sync status and conflicts | 🟡 | Sync status exists for other integrations, not for a POS |

## 6. Payments and finance (blueprint 14)

| Item | Status | Notes |
|---|---|---|
| Restaurant's own payment account | ✅ | Stripe connected; payout account |
| **Platform-managed (connected-account) payments option** | ❌ | Blueprint 14.1 |
| Transactions, refunds, settlements, reconciliation | ✅ | Finance tabs |
| Disputes | ✅ | |
| Payment trace per order | ✅ | |
| Audit log | ✅ | Finance → Audit Log |
| Ledger view | 🟡 | Transactions and audit log only; no ledger-entry screen |

## 7. Menu, QR and hours (blueprint 15.1, 15.3, 15.4)

| Item | Status | Notes |
|---|---|---|
| Categories, cuisines, item list, images, descriptions | ✅ | |
| Variants and portions | ✅ | "+ Add Variant" |
| Modifier groups (spice, protein, substitution, add-on) | ✅ | |
| Branch availability | ✅ | "Available At", "Copy to Other Location" |
| Time-based availability | ✅ | Breakfast, Lunch and Dinner menus |
| Sold-out (86) | ✅ | Out of Stock tab; sold-out sync automation |
| Verified dietary and allergen data | ✅ | Allergen evidence or source, verification date, "unchecked = unverified" |
| Nutrition | ✅ | |
| Draft, preview, publish; item history | ✅ | |
| Whole-menu versions and rollback | 🟡 | Item history only. The website builder has full versions |
| Photo or PDF menu import | ✅ | Restaurant Setup → Import Your Menu |
| Table QR codes | 🟡 | Print link and a help article; codes aren't generated per table |
| **Table session tracking, table routing** | ❌ | |
| **QR revoke and regenerate** | ❌ | |
| Weekly hours, holiday hours, pause ordering | ✅ | |
| Pickup slots and lead time | ✅ | Prep time 20 min, scheduled slots |
| Delivery area and fee | ✅ | Up to 4 miles, $3.99 |
| Kitchen capacity or throttling | 🟡 | Pause only |
| Branch time zone setting | 🟡 | Times shown in ET; no setting |

## 8. Reservations, events and catering (blueprint 16)

| Item | Status | Notes |
|---|---|---|
| Areas and table types | ✅ | Main Hall, Window, Private, Patio; standard and booth |
| Requests kept separate from confirmed bookings | ✅ | Requests tab, "Callback needed" |
| Waitlist, walk-in, no-show | ✅ | |
| Booking history | ✅ | |
| Website booking | ✅ | |
| **Table holds with expiry** | ❌ | |
| **Table deposits and cancellation policy** | ❌ | |
| Event spaces, capacity, 7-day availability | ✅ | |
| Event packages | ✅ | |
| Inquiry → quote → deposit → balance | ✅ | |
| Venue holds | 🟡 | "On hold" status, with no expiry |
| Event cancellation and refund policy | 🟡 | Not shown on screen |
| Catering request with guest count and package | ✅ | Website form; by the tray, per guest, full service |
| **Quote validity and expiry** | ❌ | |
| **Bids and revisions** | ❌ | |
| **Group dining voting** | ❌ | |

## 9. CRM, loyalty, reviews and marketing (blueprint 17)

| Item | Status | Notes |
|---|---|---|
| Profiles, order history, notes, segments | ✅ | |
| Marketing consent, unsubscribe, do-not-contact | ✅ | Marketing → Unsubscribe & Consent |
| **Guest privacy request (export or delete one guest)** | ❌ | Restaurant-wide "Your Data" download exists |
| Points, rewards, earn and redeem rules, tiers | ✅ | |
| Gift cards, meal plans, adjustments, activity | ✅ | |
| QR redemption, balance ledger | 🟡 | The dashboard itself marks this "Pending" |
| Reviews inbox, complaints, templates, insights, audit | ✅ | |
| Email, SMS, push campaigns; automations | ✅ | |
| WhatsApp as a campaign channel | 🟡 | WhatsApp contact button on the website only |
| In-app messages | 🟡 | Push only |

## 10. AI (blueprint 18) and agents (19)

| Item | Status | Notes |
|---|---|---|
| Guest FAQ and menu discovery | ✅ | MenuAssist |
| Recommendations, and an order taken all the way to payment | ✅ | MenuAssist → "Continue to payment" |
| Allergen guardrail | ✅ | Uses only the menu's listed allergens; otherwise tells the guest to check with staff |
| Staff assistant that opens pages and does work | ✅ | Ask AI bar; confirms before pausing orders |
| Marketing and review-reply drafts | ✅ | |
| Approval queue and AI permissions | ✅ | "Waiting for your OK"; refunds by AI switched off |
| Photo-to-menu | ✅ | Setup → Import Your Menu |
| Sales insights | ✅ | Reports, review insights, daily brief |
| **Demand forecasting** | ❌ | The festival planner only gives typical lifts |
| AI action log | 🟡 | Automation activity is logged; assistant actions aren't |
| Voice ordering | ❌ | Later phase in the blueprint |
| **External agent registration, keys, revocation, audit** | ❌ | Later phase in the blueprint |

## 11. Integrations, security and commercial (blueprint 20, 23, 26)

| Item | Status | Notes |
|---|---|---|
| Payment providers | ✅ | Stripe, Square Terminal |
| Delivery providers | ✅ | DoorDash Drive, Uber Eats, Grubhub |
| Reservation provider | ✅ | OpenTable |
| Accounting, payroll, marketing, social | ✅ | QuickBooks, Xero, Mailchimp, Google Business, Facebook and Instagram |
| **POS providers** | ❌ | See section 5 |
| Integration health | ✅ | Needs attention, last sync failed, Fix Now |
| Two-step sign-in | ✅ | Account & Billing → Login & Security |
| Signed-in devices, sign out everywhere | ✅ | |
| Time-limited support access | ✅ | Switches off after 24 hours |
| Staff sign-in screen | 🟡 | A "Staff sign-in" link exists; the demo uses a role switcher, not a login |
| Brand level (tenant → brand → branch) | 🟡 | Branch switching only; no brand switcher |
| Plan, limits, usage, invoices | ✅ | |
| **AI usage allowance** | ❌ | Texts and emails are metered; AI isn't |
| Feature limits by plan | ✅ | Locations 2 of 3, staff logins 14 of 25 |
| Loading, empty and error states | ✅ | Skeleton loading, "No tickets", card declined |
| Offline state | 🟡 | Not shown on screen |
| Responsive (phone width) | ✅ | No sideways scrolling at 390 px on the pages tested |

---

## Backend only: can't be checked on the frontend (⚪)

These are blueprint requirements for the server. The prototype runs entirely in the browser and stores data in the browser's local storage, so none of them exist yet.

1. Tenant isolation: tenant ids, PostgreSQL row-level security, composite keys.
2. Server-side tenant resolution and authorization. **The prototype's role gating and price totals are calculated in the browser.** The blueprint (2.2.3, 9.2, Appendix A) requires the server to do both.
3. Server-side price, tax, fee and discount calculation.
4. Idempotent checkout, payment and webhooks.
5. Signed webhook checks.
6. Transactional outbox, queues, retries and dead-letter handling.
7. An immutable ledger and reconciliation jobs.
8. Concurrency-safe promotions, reservations and redemptions.
9. Immutable menu versions and order snapshots.
10. Money stored in minor units with an ISO currency code; times stored in UTC with the branch's IANA time zone.
11. A versioned REST API with an OpenAPI description.
12. Rate limiting and request ids.
13. Backups, restore drills and monitoring.
14. CI/CD with release gates.
15. Data retention and deletion rules.

---

## Recommended next work (after the 23 December update)

1. **Build the server for checkout first (Appendix A):** server-side prices and totals, idempotent payment, signed webhooks. The new price-changed, sold-out and double-submit screens need these to be real.
2. **Real table QR codes and table sessions on the server (15.3).** The pilot treats QR ordering as essential for launch (27.1).
3. **POS adapter for the pilot restaurant’s actual POS (13)**, behind the new POS & Kitchen Connection screen.
4. **Server-side holds, deposits and expiry (16)**, so Booking & Deposit Rules are enforced.
5. **Guest sign-up and sign-in**, then the shared app as native builds once the 27.3 decision is made.
6. **Native-speaker review of the website translations.**
