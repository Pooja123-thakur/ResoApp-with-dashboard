# Restaurant OS: spec coverage (UI/UX Specification v1.0, 22 Dec 2026)

Status of each screen in the local prototype. **Demo** means the layout and sample interactions work in the browser with sample data saved in the browser. Nothing is connected to a backend, Clover, POS, courier or messaging provider.

## Shell, theme and roles

| Spec rule | Where it is now |
|---|---|
| One shell for every role | `owner-dashboard.html` serves Owner, Manager, Kitchen, Runner, Dispatcher and Finance. Open a role with `?role=owner\|manager\|kitchen\|runner\|dispatcher\|finance`, or switch roles from the account menu (top right). |
| Admin palette, kept separate from the customer theme | Dashboards use navy (sidebar), teal (main action) and white cards. Guest checkout (`order-flow.html`) wears whichever website color set the owner published (`website-looks.js`, shared with the website and the builder). |
| Sidebar 224–256 px, scope card, Help & account at the bottom | Done. The scope card shows the restaurant, branch and role. |
| Header: branch, search, View site, Alerts, Assistant, Account | Done. Assistant is now an on-demand drawer; the permanent AI bar is removed. |
| Task staff get no marketing sidebar | Kitchen sees stations only (All, Tandoor, Curry, Wok, Appetizers, Packing, Sold-out). Runner sees Pickup & Curbside. Dispatcher sees Delivery. Finance sees Payments, Tax & payouts, Refunds and Reports. |
| Unauthorized route gives a scoped access-denied state | Done. It shows "This area isn't part of your workspace" with a button back to the role's home. Alerts and search hide records the role cannot open. |
| Mobile: Home, Orders, More | Done. Tabs follow the role, e.g. Kitchen shows Queue, Packing, More. |

## Payment → dashboard flow

The guest adds dishes on the website, opens the bag and presses **Go to checkout**. `order-flow.html?from=website` loads that same bag (quantity and add-on changes sync back to the website bag), then runs order type → bag → details → payment. The paid order goes to an inbox in the browser's storage, and the website bag is emptied. The restaurant queue picks it up with the same `RH-####` number the guest sees, under Awaiting Acceptance, with items, total, payment state and vehicle or address. Each website dish carries its kitchen station (Tandoor, Curry, Wok, Appetizers, Packing). From there the order follows the existing accept → kitchen → handoff guards.

The Website Builder (`page=website`) previews the real website (`index.html?preview=1&look=…`) at desktop, tablet and phone sizes. It edits the color set and the order and visibility of the six homepage sections. **Publish** writes them to the live site; earlier versions can be restored.

"Pay at pickup" orders arrive marked **Pay at pickup**, not Paid. The confirmation page has a demo link that opens the order in the manager's queue. `order-flow.html?view=staff` now opens the shared dashboard for that role.

Known limit: staff actions in the dashboard do not update the guest's tracking page, because the two pages keep separate demo data.

## Screens (UX IDs)

| ID | Screen | Route (`owner-dashboard.html?…`) | Roles that see it | Status |
|---|---|---|---|---|
| UX01 | Owner overview | `page=overview` | Owner, Manager | Demo, with action center, KPIs, trend and one main action (View live orders) |
| UX02 | Live orders and details | `panel=orders` | Owner, Manager | Demo, with board, details drawer and acceptance timer; checkout orders arrive here |
| UX03 | Kitchen display and packing | `page=kitchen&station=…` | Kitchen, Manager, Owner | Demo, with station filter and packing checklist |
| UX04 | Pickup and curbside | `panel=orders&queue=curbside` | Runner, Manager, Owner | Demo |
| UX05 | Delivery dispatch | `panel=orders&queue=delivery` | Dispatcher, Manager, Owner | Demo; courier access needs vendor proof (VERIFY) |
| UX06 | Exceptions and refunds | `panel=orders&status=attention` | Manager, Finance, Dispatcher, Owner | Demo |
| UX07 | Menu catalog | `page=menu` | Owner; Manager; Kitchen (sold-out view) | Demo; access is by page, not by action yet |
| UX08 | Item, modifiers, nutrition | `page=menu&item=…&section=…` | Owner | Demo |
| UX09 | Website editor and theme | `page=website`, `page=branding` | Owner | Demo |
| UX10 | Pages, domains, languages, SEO | `page=site-settings` | Owner | Demo |
| UX11 | Reservations and tables | `page=reservations` | Owner, Manager | Demo |
| UX12 | Catering and banquet | `page=events` | Owner, Manager | Demo |
| UX13 | Venue availability | `page=venues` | Owner, Manager | Demo; double booking is blocked |
| UX14 | Offers | `page=offers` | Owner, Manager | Demo |
| UX15 | Customers and CRM | `page=customers` | Owner, Manager | Demo |
| UX16 | Loyalty, gift cards, meal plans | `page=loyalty`, `page=gifts` | Owner | Demo |
| UX17 | Reviews and complaints | `page=reviews` | Owner, Manager | Demo |
| UX18 | Marketing and social | `page=marketing`, `page=social` | Owner | Demo |
| UX19 | Reports | `page=reports` | Owner, Manager, Finance | Demo with sample figures |
| UX20 | Payments and settlements | `page=finance` (`&view=settlements`) | Owner, Finance | Demo |
| UX21 | Locations and hours | `page=locations` | Owner, Manager | Demo; no brand or region levels yet (single restaurant group) |
| UX22 | Staff and permissions | `page=team` | Owner; Manager (schedule) | Demo |
| UX23 | Integrations | `page=integrations` | Owner | Demo |
| UX24 | Business settings | `page=settings` | Owner | Demo |
| UX25 | Onboarding | `page=setup` | Owner | Demo |
| UX26 | Mobile app | `page=app` | Owner | Demo |
| UX27 | AI assistant | Assistant button in the header | Owner, Manager | Demo drawer |
| UX28 | External agents | `page=agents` | Owner | Demo |
| UX29 | Platform admin | `page=platform` | Owner | Partial: account and billing only, no separate platform console |

## Not covered yet

- No server-side permission checks, tenant isolation or audit trail. Role limits exist only in the browser (spec section 5, P0 before release).
- No Clover sandbox, POS, courier or messaging proof (spec section 6 VERIFY items).
- On phones, no sticky main-action button at the bottom of each screen.
- Some wide grids (weekly schedule, permission matrix, venue week) scroll sideways on phones instead of turning into cards.
- Phase 0 evidence per UX ID (API, tests, provider proof) still has to be collected.

## Added after the spec review (December 2026)

- **Ask AI dock.** The spec's on-demand AI drawer is still there. The owner asked for a bottom bar like the website's, so every workspace now also has an Ask AI dock. On phones it is the Ask AI tab.
  - The dock opens pages and controls straight away.
  - Anything that changes data still goes through the drawer's review step.
  - Staff roles only reach their own pages.
- **Festival planner** (`page=festivals`), plus a strip for the next festival on the Overview. It uses the same dates as the website's festival calendar (`festivals.js`). The website keeps its house colours; festival colours are an owner option (off), and Christmas and New Year get a light snowfall (Website Builder → Festival touches).
- **Overview order.** "Needs your attention" and "Quick actions" now sit under the KPI tiles.
- **MenuAssist on the website** hands the order to checkout (`order-flow.html?from=assist`). The guest lands on Payment with their answers filled in.
- **One menu.** Every "menu" link opens the Explore Menu book.

See `work/restaurant-os-market-review.md` for the comparison with Toast, Square, Owner.com and others, and for the next steps.
