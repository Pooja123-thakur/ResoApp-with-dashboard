# Royal India Palace · Restaurant OS: flows, screens and roles

How a guest goes from the website to a paid order, how that order moves through the restaurant, and what each staff profile sees on the dashboard. Use it to check that design, build and the restaurant team are describing the same thing.

> **Viewing the charts.** The charts are written in Mermaid. They show as diagrams on GitHub and GitLab, and in VS Code with the "Markdown Preview Mermaid Support" extension. Anywhere else, paste a chart into mermaid.live.

**Contents**

1. [The whole journey on one page](#1-the-whole-journey-on-one-page)
2. [Guest: browsing and the menu](#2-guest-browsing-and-the-menu)
3. [Guest: bag to checkout](#3-guest-bag-to-checkout)
4. [Guest: the four checkout steps](#4-guest-the-four-checkout-steps)
5. [Guest: payment and what it costs](#5-guest-payment-and-what-it-costs)
6. [Guest: ordering by chat with MenuAssist](#6-guest-ordering-by-chat-with-menuassist)
7. [The order inside the restaurant](#7-the-order-inside-the-restaurant)
8. [Kitchen stations](#8-kitchen-stations)
9. [The dashboard shell, shared by every profile](#9-the-dashboard-shell-shared-by-every-profile)
10. [Each profile: sections and a typical shift](#10-each-profile-sections-and-a-typical-shift)
11. [Ask AI on the dashboard](#11-ask-ai-on-the-dashboard)
12. [Website Builder, festivals and colors](#12-website-builder-festivals-and-colors)
13. [Statuses: what staff see and what guests see](#13-statuses-what-staff-see-and-what-guests-see)
14. [Known gaps in this demo](#14-known-gaps-in-this-demo)
15. [Where each part lives (for developers)](#15-where-each-part-lives-for-developers)

---

## 1. The whole journey on one page

```mermaid
flowchart LR
  subgraph GUEST["Guest (website)"]
    A["Homepage"] --> B["Explore Menu book"]
    B --> C["Bag"]
    A --> M["MenuAssist chat"]
    B --> M
    M --> C
    C --> D["Checkout:<br/>type, bag, details, payment"]
    M -- "answers already filled in" --> D
    D --> E["Confirmation RH-1234"]
    E --> T["Track order"]
  end

  subgraph RESTAURANT["Restaurant (dashboard)"]
    Q["Live orders:<br/>Awaiting acceptance"] --> K["Kitchen stations"]
    K --> H{"How is it handed over?"}
    H -- Pickup --> P["Counter"]
    H -- Curbside --> R["Runner to the car"]
    H -- Delivery --> X["Dispatcher and courier"]
    P --> F["Finance:<br/>payments and payouts"]
    R --> F
    X --> F
  end

  E -- "same order number" --> Q

  subgraph OWNER["Owner tools"]
    W["Website Builder"] -- Publish --> A
    FP["Festival planner"] -- "festival calendar, snowfall" --> A
  end
```

**In one sentence.** The guest builds an order from the menu book, or by chatting with MenuAssist, and pays at checkout. The order arrives in Live orders under the same RH number, goes through the kitchen stations, is handed over by pickup, curbside or delivery, and is settled in Finance.

---

## 2. Guest: browsing and the menu

The website has **one menu: the Explore Menu book**. Every menu link opens it, including links from the bag, the chat and checkout.

```mermaid
flowchart TD
  L1["Explore Menu button"] --> BOOK
  L2["View full menu, Browse menu,<br/>Start your order"] --> BOOK
  L3["Checkout: Menu, Add more dishes"] --> BOOK
  L4["Old link restaurant.html?view=menu"] -- "redirects" --> BOOK
  L5["View Drinks Menu"] -- "opens at Bar" --> BOOK
  BOOK["Explore Menu book<br/>tabs: Signatures, Regular, Cuisine, Kids,<br/>Bar, Platters, Combos and Offers, Sunrise to Supper"]
  BOOK --> ADD["Add to order<br/>(options first, if the dish has them)"]
  ADD --> BAG["Bag count updates"]
  BOOK -- "Back or X" --> PREV["Page the guest came from"]
```

| What the guest does | What happens |
|---|---|
| Taps a dish | The details panel opens: photo, heat, allergens and nutrition |
| Taps **Add to order** | The dish goes into the bag, which is saved in the browser |
| Opens the menu from checkout and presses Back | They return to checkout with the bag unchanged |

---

## 3. Guest: bag to checkout

```mermaid
flowchart TD
  BAG["Your Order (bag)"] --> HAS{"Anything in the bag?"}
  HAS -- No --> EMPTY["Add dishes from the menu<br/>Browse menu opens the book"]
  HAS -- Yes --> ACT["Bag actions"]
  ACT --> GO["Go to checkout"]
  ACT --> KEEP["Keep browsing"]
  ACT --> CHAT["Prefer to chat?<br/>Order with MenuAssist"]
  ACT --> NOTE["Note for the kitchen<br/>(passed on at checkout)"]
  GO --> CO["Checkout opens with the same dishes,<br/>at step 1: order type"]
  CHAT --> MA["MenuAssist, see section 6"]
```

The bag and checkout are the **same list**. When the guest changes a quantity or adds a side at checkout, the website bag changes too. After payment the bag empties.

---

## 4. Guest: the four checkout steps

```mermaid
flowchart TD
  S1["1. Order type"] --> S1a{"How?"}
  S1a -- "Pickup (25 to 35 min)" --> S1b
  S1a -- "Curbside (30 to 40 min)" --> S1b
  S1a -- "Delivery (45 to 55 min, $3.99 fee)" --> S1b
  S1b{"When?"} -- "As soon as possible" --> S2
  S1b -- "Schedule for later<br/>(6:30 to 9:30 PM slots)" --> S2

  S2["2. Your bag<br/>change quantities, add sides<br/>(Pani Puri, Aloo Tikki, Masala Chai),<br/>special requests"] --> S3

  S3["3. Your details<br/>name, mobile, email,<br/>updates by text, email or tracking page"] --> S3a{"Order type?"}
  S3a -- Curbside --> CAR["Car make, model, color, plate"]
  S3a -- Delivery --> ADR["Street, apartment,<br/>note for the driver"]
  S3a -- Pickup --> LOC["Pickup address shown"]
  CAR --> S4
  ADR --> S4
  LOC --> S4

  S4["4. Payment<br/>review, tip, promo code, pay"] --> PAY["See section 5"]
```

- The guest can go **back** to any earlier step from the step bar at the top.
- On Payment, a **Your order** box shows how, when, where and who, each with a **Change** link.

---

## 5. Guest: payment and what it costs

```mermaid
flowchart TD
  P0["Payment step"] --> TIP["Tip: 15%, 18% (default), 20%,<br/>other amount, or no tip"]
  TIP --> PROMO{"Promo code?"}
  PROMO -- "WELCOME10: 10% off" --> HOW
  PROMO -- "PALACE5: $5 off $40 or more" --> HOW
  PROMO -- "None or invalid<br/>(message shown, try again)" --> HOW
  HOW{"How to pay?"} --> CARD["Card"]
  HOW --> APPLE["Apple Pay"]
  HOW --> GOOGLE["Google Pay"]
  HOW --> COUNTER["Pay at pickup<br/>(not offered for delivery)"]

  CARD --> RES{"Result"}
  APPLE --> RES
  GOOGLE --> RES
  COUNTER --> OK

  RES -- Approved --> OK["Order placed<br/>Thank you! Your order is in. RH-1234"]
  RES -- Declined --> DEC["Card declined. Nothing charged,<br/>bag kept. Try again or pay another way."]
  RES -- "Still checking" --> CHK["Confirming with your bank.<br/>Not charged twice."]
  DEC --> HOW
  CHK --> OK
  OK --> SEND["Sent to the restaurant:<br/>payment Paid or Pay at pickup"]
  OK --> CLEAR["Website bag emptied"]
```

**The bill**

| Line | Rule |
|---|---|
| Subtotal | Sum of dishes × quantity |
| Promo | WELCOME10: 10% off. PALACE5: $5 off when the subtotal is $40 or more |
| Delivery fee | $3.99, delivery only |
| Tax | 8.875% of the subtotal after the promo |
| Tip | Percentage of the subtotal, or the guest's own amount |
| **Total** | Subtotal − promo + delivery fee + tax + tip |

---

## 6. Guest: ordering by chat with MenuAssist

MenuAssist asks **only for what is still missing**. A guest can answer several questions at once, for example "2 butter chicken for pickup at 7 pm". They can also ask a question at any point; MenuAssist answers it, then goes back to where it was.

```mermaid
flowchart TD
  Q1["What would you like to eat?"] --> Q2["How spicy?<br/>(mains only)"]
  Q2 --> Q3["Anything else?<br/>(suggests naan, a drink or a dessert)"]
  Q3 --> Q4["How many are eating?<br/>(checks there is enough food)"]
  Q4 --> Q5["Any allergies?"]
  Q5 --> Q6{"How would you like it?"}
  Q6 -- Pickup --> Q8
  Q6 -- Curbside --> Q8
  Q6 -- Delivery --> Q7["Street, apartment and ZIP"] --> Q8
  Q6 -- "Eat at the Palace" --> Q8
  Q8["When?"] --> Q9["Name"] --> Q10["Phone"] --> REV["Here is your whole order.<br/>Place order"]

  REV --> WHO{"How does it finish?"}
  WHO -- "Pickup or delivery" --> PAY["Checkout opens on Payment,<br/>everything filled in"]
  WHO -- Curbside --> DET["Checkout opens on Your details,<br/>to add the car"]
  WHO -- "Eat at the Palace, or a sharing table" --> PHONE["Call the restaurant<br/>(ticket to copy or read out)"]
```

What MenuAssist passes to checkout:

| From the chat | Into checkout |
|---|---|
| Pickup, curbside or delivery | Order type |
| "As soon as possible" or a time | ASAP, or a scheduled slot that keeps its day |
| Street and ZIP | Delivery address |
| Name and phone | Your details |
| Heat per dish, allergies, notes | The kitchen note, e.g. "Allergies: nuts. Butter Chicken: medium" |

---

## 7. The order inside the restaurant

### 7.1 Order life cycle (staff view)

```mermaid
stateDiagram-v2
  [*] --> Awaiting: Guest pays
  Awaiting: Awaiting acceptance
  Awaiting --> Confirmed: Accept order
  Awaiting --> Cancelled: Reject, with a reason
  Awaiting --> Cancelled: Not accepted in 5 min (auto)

  Confirmed --> Preparing: Start preparing
  Confirmed --> Preparing: Scheduled release time (auto)
  Preparing --> PickupReady: Mark packed and ready (pickup)
  Preparing --> CurbsideReady: Mark packed and ready (curbside)
  Preparing --> DeliveryReady: Mark packed and ready (delivery)
  PickupReady: Ready for pickup
  CurbsideReady: Ready for curbside pickup
  DeliveryReady: Ready for courier pickup
  CheckedIn: Checked in
  Bringing: Runner on the way
  OutForDelivery: Out for delivery

  PickupReady --> Collected: Confirm handoff
  CurbsideReady --> CheckedIn: Guest taps I am here
  CheckedIn --> Acknowledged: Acknowledge arrival
  Acknowledged --> Bringing: Bringing order to customer
  Bringing --> Collected: Confirm handoff
  DeliveryReady --> OutForDelivery: Courier picks up
  OutForDelivery --> Delivered: Delivered

  Collected --> [*]
  Delivered --> [*]
  Cancelled --> [*]: Refund pending, then Finance
```

### 7.2 Automatic rules (so nothing waits silently)

| When | What happens | Who sees it |
|---|---|---|
| An order has waited 1 minute | "Acceptance reminder" | Live orders |
| An order has waited 2 minutes | "Acceptance escalated": the on-duty manager is notified; the order shows **Acceptance overdue** | Manager, Owner |
| An order has waited 5 minutes | Cancelled automatically, payment **Refund pending** | Finance |
| A scheduled order reaches its release time | The ticket goes to the kitchen by itself | Kitchen |
| A curbside guest waits past the handoff time | "Arrival needs acknowledgement", then "Handoff overdue", then escalated | Runner, Manager |
| The current ETA has passed | "Past current ETA": review the timing and message the guest | Everyone on the order |

### 7.3 Where a new order shows up

```mermaid
flowchart LR
  PAID["Guest pays at checkout"] --> INBOX["Restaurant inbox"]
  INBOX --> LIVE["Live orders: Awaiting acceptance"]
  LIVE --> BELL["Bell count and Needs your attention<br/>on the Overview"]
  LIVE --> KDS["After Accept and Start:<br/>each dish on its station"]
```

---

## 8. Kitchen stations

Each dish goes to the station that cooks it. Website dishes carry their station with them.

```mermaid
flowchart LR
  T["Tandoor and breads"] --> ST1["Tandoor"]
  C["Curries, vegetarian, biryani"] --> ST2["Curry"]
  W["Indo-Chinese"] --> ST3["Wok"]
  A["Appetizers, chaat, soups"] --> ST4["Appetizers"]
  O["Drinks, desserts, anything else"] --> ST5["Packing"]
  ST1 --> PK["Packing: checks the order,<br/>bags it, marks Ready"]
  ST2 --> PK
  ST3 --> PK
  ST4 --> PK
  ST5 --> PK
```

---

## 9. The dashboard shell, shared by every profile

Every profile uses **the same layout**, so moving between roles never means learning a new screen. Only what is inside changes. The dashboard uses a **light theme**: a white sidebar, teal for actions and the current page, and the gold-and-ink restaurant logo.

```mermaid
flowchart TB
  subgraph SHELL["One shell for every profile"]
    direction TB
    SIDE["Left sidebar: restaurant logo,<br/>branch and role card,<br/>Overview + up to 10 areas;<br/>the open area lists its pages"]
    TOP["Top bar: branch, Accepting orders,<br/>search, View site, bell, account"]
    MAIN["Page content: 4 key numbers, search,<br/>one main action; the rest under More"]
    DOCK["Ask AI bar at the bottom:<br/>type or tap the microphone"]
  end
  PHONE["On a phone: bottom tabs.<br/>Two role tabs, then Ask AI, then More"]
  SHELL -. "narrow screen" .-> PHONE
```

**One place to navigate.** The sidebar runs in the order of an owner's day: Overview, Orders, Reservations, Menu, Guests, Events & Catering, Marketing, Reports, Team & shifts, Website, Settings, Integrations. Clicking an area opens its first page, and the area opens in place to list its other pages. There is no second tab bar across the top, and no page repeats those links inside itself. Views a page already has (Waitlist and floor plan on Reservations, categories and menus on Menu, sales on Reports, tax on Payments, SEO on Pages) are not repeated in the sidebar. The per-dish sections (modifiers, allergens, nutrition, translations) open from the dish. Search and Ask AI still find every one of these by name.

**Plain page heads.** Each page shows its name (the same words as in the sidebar) and its actions, with no icon or description line. A row of more than six tabs shows five, plus **More** for the rest.

**Details open only when clicked.** No list opens a record by itself. The list uses the full width until a row is clicked, then the details open beside it, with × to close. This covers orders, dishes, reservations, customers, events, campaigns, offers, social posts, website pages, payments, team members and meal plans.

**Kept simple on every page** (`simple-view.js`):

- A row of more than four number tiles is a **slider**: four in view (three on a tablet, two on a phone), with arrows and dots underneath, swipe, and the ← → keys. The edge fades where there are more. It never moves on its own, and it keeps its place when the page redraws.
- Dropdown filters fold behind a **Filters** button next to search. It stays open while a filter is in use and shows how many are set.
- Each order screen has **one main action** (for example **+ Create Order**). Print, settings and other occasional buttons sit under **More**.
- The order detail panel opens only when an order is clicked. It slides in from the right over the board, so the lanes keep their full width, and it closes with × or Escape. The next step (for example **Accept order**) sits at the top, and the rest is under **More actions**.

| Group | Profile | Lands on | Sidebar | Phone tabs |
|---|---|---|---|---|
| Management | **Owner** | Overview | Every area (section 10.1) | Home · Orders |
| Management | **General manager** | Overview | Every area except Account & billing and AI agents & API | Home · Orders |
| Management | **Branch manager** | Overview | The owner's areas, showing only the manager's pages (section 10.2) | Home · Orders |
| Management | **Shift lead (floor manager)** | Overview | Orders, Reservations, Menu (with Inventory & food cost), Guests (guest list, counter redemption, reviews), Reports (reports, forecast, Close the day), Team & shifts | Home · Orders |
| Front of house | **Front desk / host** | Reservations | Reservations, Table QR ordering, Guests, Counter redemption, Events & Catering (Banquets, Ballroom, Décor, Catering) | Bookings · Tables |
| Front of house | **Server** | Table QR ordering | Orders, Table QR ordering, Menu items, Counter redemption | Tables · Orders |
| Front of house | **Cashier** | Live orders | Orders, Gift cards & meal plans, Counter redemption | Orders · Redeem |
| Kitchen | **Head chef / kitchen manager** | Kitchen display | Orders and kitchen display, Menu items and versions, Catering and Banquets (the kitchen cooks for both), Reviews, Forecast & staffing | Kitchen · Menu |
| Kitchen | **Line cook** | Kitchen display | Stations and sold-out items | Queue · Packing |
| Kitchen | **Expo & packing** | Packing station | Packing, All stations, Pickup & curbside, Delivery | Packing · Handoff |
| Pickup & delivery | **Counter & curbside runner** | Pickup & curbside | Pickup & curbside, Scheduled pickups | Handoff · Scheduled |
| Pickup & delivery | **Delivery dispatcher** | Delivery | Delivery dispatch, Scheduled, Catering deliveries, Delivery issues | Delivery · Issues |
| Pickup & delivery | **Delivery driver** | My deliveries | My deliveries, Delivery issues | Deliveries · Issues |
| Events & catering | **Catering & events manager** (Sofia Martinez) | Banquets | Banquets, Ballroom, Décor, Catering, Booking rules, Reservations, Guests, Festival planner, Reports | Banquets · Catering |
| Events & catering | **Banquet & ballroom manager** (Rohan Kapoor) | Ballroom | Ballroom, Banquets, Décor, Booking rules, Reservations, Guests | Ballroom · Banquets |
| Events & catering | **Décor coordinator** (Ayesha Khan) | Décor | Décor, Banquets, Ballroom (the same sidebar areas as everyone else) | Décor · Banquets |
| Office | **Marketing manager** | Offers & promotions | Offers, Campaigns, Festival planner, Social posts, Reviews, Guests, Loyalty, Gift cards, Website, Reports | Offers · Campaigns |
| Office | **Finance & accounts** | Payments | Payments, Tax & payouts, Ledger, Issues & refunds, Reports | Payments · Refunds |
| Platform | **Restaurant OS team (Super Admin)** | Restaurants | Restaurants, plans, usage, health, support, security, features, AI agent registry | Restaurants · Health |

Every profile also has **Schedule & time clock** (Team & shifts). Managers see the whole schedule; everyone else sees **My shifts**: clock in and out, their week, time off, swaps and open shifts. **Inventory & food cost** is in the Menu area for the owner, GM, branch manager, shift lead, head chef and finance.

Every phone also has **Ask AI** and **More** tabs. Ask AI can open any page the profile is allowed to see. Managers, the front desk, the head chef, events and marketing can also draft changes with it. Kitchen, counter and delivery staff use it mainly for voice order steps.

To sign in as one of these in the preview, use the demo accounts on `staff-login.html`. Managers, office and events staff use email (password **palace**), for example sofia@, rohan@ and ayesha@royalindiapalace.com. Floor, kitchen and delivery staff use a 4-digit PIN: 1234 line cook, 2345 runner, 3456 dispatcher, 4567 host, 5678 server, 6789 cashier, 7890 expo, 8901 driver.

To switch profile, use the account menu (initials, top right) and choose **Switch role**. A profile only sees, searches and gets alerts for its own pages. Anything else shows a "not available for this role" page.

---

## 10. Each profile: sections and a typical shift

### 10.1 Owner

**Sections**

| Area (sidebar) | Pages it lists |
|---|---|
| Overview | Greeting with date, hours and ordering status; quick add (menu item, offer, reservation) and Pause ordering; next festival; **Today so far** (net sales and orders against the same day last week, guests booked, average order); **Needs you now**; **Next reservations** (click one to open it); live orders; kitchen. **More insights** (folded): sales trend, top dishes, branches |
| Orders | Live orders · Kitchen display · Pickup & curbside · Delivery · Scheduled · Issues & refunds |
| Reservations | Reservations (Today, Upcoming, Waitlist, Completed, Requests; floor plan below) · Booking rules · Table QR ordering |
| Menu | Menu items (categories, menus and menu settings on the page; click a dish for its details; **Edit dish** opens one section at a time) · Menu versions |
| Guests | Guests (segments) · Loyalty & rewards · Gift cards & meal plans · Counter redemption · Reviews & complaints |
| Events & Catering | Banquets · Ballroom · Décor · Catering (each with Requests, Calendar, Packages & pricing and Event day) |
| Marketing | Offers & promotions · Campaigns · **Festival planner** · Social posts |
| Reports | Reports (sales, orders, menu, customers) · Payments & payouts (tax, settlements) · Ledger · Forecast & staffing |
| Website | Website builder · Theme & branding · Pages & SEO (domains, languages) · Mobile app |
| Settings | Locations & hours · Team & permissions · Business settings · Setup guide (import & export) · Account & billing · Privacy requests |
| Integrations | Connected apps · POS & kitchen · Automations · AI agents & API · AI activity |

**A typical day**

```mermaid
flowchart TD
  O1["Open Overview"] --> O2["Read the festival strip<br/>(e.g. Christmas in 2 days, 0 of 4 ready)"]
  O2 --> O3["Needs your attention:<br/>orders waiting, requests, payments, sold-out items"]
  O3 --> O4{"Anything urgent?"}
  O4 -- Yes --> O5["Tap the item: it opens the right page"]
  O4 -- No --> O6["Quick actions: add a dish, create an offer,<br/>add a reservation, pause ordering"]
  O5 --> O7["Ask AI: brief, to check again"]
  O6 --> O8["Weekly: Website Builder, Festival planner,<br/>Reports, Marketing"]
```

### 10.2 Manager

| Area (sidebar) | Pages it lists |
|---|---|
| Overview | Same as the owner, for their branch |
| Orders | Live orders · Kitchen display · Pickup & curbside · Delivery · Scheduled · Issues & refunds |
| Reservations | Reservations · Booking rules · Table QR ordering |
| Menu | Menu items |
| Guests | Guests · Counter redemption · Reviews & complaints |
| Events & Catering | Banquets · Ballroom · Décor · Catering |
| Marketing | Offers & promotions · Festival planner |
| Reports | Reports · Forecast & staffing |
| Settings | Locations & hours · Team & permissions |

```mermaid
flowchart TD
  M1["Start of shift: Overview"] --> M2["Live orders: accept new orders<br/>within 2 minutes"]
  M2 --> M3{"Kitchen falling behind?"}
  M3 -- Yes --> M4["Pause ordering, or mark dishes sold out"]
  M3 -- No --> M5["Reservations: requests and waitlist"]
  M4 --> M5
  M5 --> M6["Issues & refunds: late orders, rejected orders"]
  M6 --> M7["End of shift: Reports, sales and orders"]
```

### 10.3 Kitchen

| Section | What it is for |
|---|---|
| All stations | Every order as one slide (below); **Stations** shows the old side-by-side lanes and **List** a table |
| Tandoor · Curry · Wok · Appetizers · Packing | The same slides, showing only that station's dishes (Packing shows orders to pack first, then the ones on their way) |
| Sold-out items | Mark a dish unavailable, so guests can't order it |

```mermaid
flowchart TD
  K1["Ticket appears on the station<br/>(after Accept and Start preparing)"] --> K2["Cook the station's dishes"]
  K2 --> K3["Packing collects all stations"]
  K3 --> K4["Mark packed and ready"]
  K4 --> K5{"Order type"}
  K5 -- Pickup --> K6["Counter"]
  K5 -- Curbside --> K7["Runner"]
  K5 -- Delivery --> K8["Dispatcher"]
  K2 -. "ran out?" .-> K9["Sold-out items: turn the dish off"]
```

**Order view (the kitchen's default).** Each order is one slide, so an order is never split across station columns.

- **Status strip** across the top: **Up next › Cooking › Packing › Ready**, each with a count. Tapping a step shows only those orders; tapping it again shows them all. **All** covers everything the kitchen still has to do; Ready lists orders waiting for the guest, the car or the driver.
- **Each slide:** order number (opens the order panel), guest and item count, a timer that turns amber at 10 minutes and red when the order is due or high priority, order type, spice and due time. A tracker shows where the order is (Up next, Cooking, Packing, Ready) and a bar shows how many dishes are ready. Dishes are grouped by station, ticked off one by one. The next step is always at the bottom: **Start cooking**, **All dishes prepared**, the four packing checks with **Mark Packed**, or who the ready order is waiting for.
- **Moving through orders:** oldest first. Use the ‹ › arrows, the ← → keys, the dots under the slides (red for late orders), or a swipe on a phone. **Slideshow** moves on to the next order every 6 seconds for a wall screen. It waits while someone points at or has just tapped the slides, or has an order open. The board keeps its place when an order changes.

**Voice in the kitchen.** Cooks don't need to type or touch the screen. They tap **Speak**, or turn on **Hands-free** to keep listening while they cook. Then they say what happened:

| Say | What changes |
|---|---|
| "228 ready" / "228 packed" | Every station done, packed, ready for pickup, curbside or courier |
| "228 done" / "228 prepared" | All of 228's dishes cooked; it moves to Packing |
| "228 curry done" | Only the Curry station for 228 |
| "butter chicken done" | The oldest ticket still waiting for butter chicken |
| "start 229" | An accepted order starts cooking |
| "status of 227" / "what's next" | Answered aloud, nothing changes |
| "undo" | Puts back the last change made by voice |

The screen speaks back what it did, for example "Order 228 is packed and ready for pickup." While it speaks, the microphone ignores what it hears, so the reply never counts as a new command. Spoken numbers work as digits or words ("two twenty eight"). Each change uses the same rules as the buttons. It is added to the order's history and to **AI activity**.

### 10.4 Runner (counter and curbside)

| Section | What it is for |
|---|---|
| Pickup & Curbside | Ready orders, arrived cars, handoff |
| Scheduled pickups | Orders for later today |

```mermaid
flowchart TD
  R1["Order is Ready"] --> R2{"Pickup or curbside?"}
  R2 -- Pickup --> R3["Guest at the counter<br/>gives name or order number"] --> R6["Confirm handoff: Collected"]
  R2 -- Curbside --> R4["Guest taps I am here:<br/>Checked in, car and spot shown"]
  R4 --> R5["Acknowledge arrival"] --> R5b["Bringing order to customer"] --> R6
```

### 10.5 Dispatcher (delivery)

| Section | What it is for |
|---|---|
| Delivery dispatch | Ready for courier, out for delivery |
| Scheduled orders | Deliveries for later |
| Delivery exceptions | Late, cancelled or refund-pending deliveries |

```mermaid
flowchart TD
  D1["Order Ready for courier pickup"] --> D2["Courier collects: Out for delivery"]
  D2 --> D3["Delivered"]
  D2 -. "past ETA" .-> D4["Delivery exceptions:<br/>message the guest, update the ETA"]
```

### 10.6 Finance

| Section | What it is for |
|---|---|
| Payments & reconciliation | Every payment: Paid, Pay at pickup, Refund pending, Refunded |
| Tax & payouts | Sales tax and processor payouts |
| Exceptions & refunds | Cancelled orders waiting for a refund |
| Reports | Reports & Analytics · Sales · Orders |

```mermaid
flowchart TD
  F1["Order paid at checkout"] --> F2{"Completed?"}
  F2 -- "Collected or delivered" --> F3["Settled in Payments"]
  F2 -- Cancelled --> F4["Refund pending"] --> F5["Issue refund: Refunded"]
  F3 --> F6["Tax & payouts: match the payout"]
  F5 --> F6
```

---

## 11. Ask AI on the dashboard

Ask AI is the bar at the bottom of every page, or the **Ask AI** tab on a phone. It works like MenuAssist on the website: it **does things**, not just answers.

```mermaid
flowchart TD
  IN["User types, or taps the microphone and speaks"] --> A1{"What kind of request?"}
  A1 -- "an order step, e.g. accept 226,<br/>228 ready, status of 227, undo" --> B0["The order board takes the step<br/>and the answer shows and is spoken<br/>(any page, no page change)"]
  A1 -- "brief, what needs attention" --> B1["Summary: orders in progress,<br/>attention items, ordering open or paused,<br/>next festival"]
  A1 -- "pause or resume ordering" --> B2["Opens the confirm box<br/>(nothing changes until Yes)"]
  A1 -- "an order number, e.g. RH-1842" --> B3["Opens that order"]
  A1 -- "a festival, e.g. plan Diwali" --> B4["Festival planner at that festival"]
  A1 -- "a page, e.g. kitchen, 86 list, tables" --> B5{"Allowed for this profile?"}
  B5 -- Yes --> B6["Opens the page"]
  B5 -- No --> B7["Lists the pages it can open"]
  A1 -- "a change, e.g. create a weekend offer,<br/>raise biryani by $1, change tomorrow's hours" --> B8{"Owner or Manager?"}
  B8 -- Yes --> B9["Prepares a draft or proposal:<br/>Save draft or Apply, or Dismiss"]
  B8 -- No --> B7
```

**Rule:** opening pages happens straight away. **Anything that changes the restaurant always asks first.**

---

## 12. Website Builder, festivals and colors

### 12.1 Changing the website

```mermaid
flowchart TD
  W1["Website Builder"] --> W2["Pick one of 10 color sets"]
  W1 --> W3["Homepage sections: move up or down, show or hide<br/>(Signature dishes, Dining rooms, Offers and events,<br/>Festival calendar, Plan an event, Photo gallery, Reviews)"]
  W2 --> W4["Live preview: the real website,<br/>desktop, tablet and phone"]
  W3 --> W4
  W4 --> W5{"Happy?"}
  W5 -- No --> W6["Discard changes"]
  W5 -- Yes --> W7["Publish: confirm the list of changes"]
  W7 --> W8["Live for guests. Saved in Published versions<br/>(Use again to roll back)"]
```

### 12.2 Which colors the website wears today

The website and checkout always use the same colors: the published house colors, all year. Festivals do not change them unless the owner turns **Change the website colors for festivals** on in the Website Builder (it is off).

```mermaid
flowchart TD
  C0["A guest opens the website or checkout"] --> C1{"Preview link with look=...?"}
  C1 -- Yes --> C2["Those colors (preview only)"]
  C1 -- No --> C3{"Owner turned festival colors on,<br/>and it is a festival week?"}
  C3 -- "No (the usual case)" --> C5["The published house colors"]
  C3 -- Yes --> C4{"Did the guest pick their own colors this visit?"}
  C4 -- Yes --> C6["The guest's colors"]
  C4 -- No --> C7["The festival's colors"]
```

### 12.2a Festival touches that leave the colors alone

```mermaid
flowchart TD
  T0["A guest opens the website"] --> T1{"Festival week?"}
  T1 -- Yes --> T2["Greeting in the top bar<br/>(e.g. Merry Christmas from the Palace)"]
  T1 -- No --> T3["No greeting"]
  T0 --> S1{"Christmas or New Year<br/>(Dec 10 to Jan 1) and Snowfall on?"}
  S1 -- No --> S4["No snow"]
  S1 -- Yes --> S2{"Guest turned motion off, or menu book or chat open?"}
  S2 -- Yes --> S4
  S2 -- No --> S3["A few slow gold and silver flakes<br/>(24 on desktop, 12 on phones; never block a tap)"]
```

### 12.2b Opening the dashboard from the website

- **Desktop (1100 px and wider):** a **Dashboard** link in the top bar, beside Order online. It opens the dashboard in a new tab, so the website stays open.
- **Phones and tablets:** Menu → **For our team** → **Restaurant dashboard** (also a new tab).
- **Back again:** the dashboard's **View site** link opens the website in a new tab.

### 12.3 Festival planner

```mermaid
flowchart LR
  FL["Festival list<br/>(Indian and American, next 12 months)"] --> FD["Chosen festival:<br/>date, what usually changes"]
  FD --> FC["Get ready checklist:<br/>prep, staffing, campaign"]
  FD --> FG["What guests see:<br/>website calendar, snowfall, button<br/>(colors only if switched on)"]
  FD --> FA["Draft the campaign with AI"]
  FD --> FW["Mark date confirmed<br/>(moon or disputed dates)"]
  FC --> OV["Overview strip: 2 of 5 ready"]
```

---

## 12.4 Events & Catering: banquets, ballroom, décor and catering

One record per event (`palace-events.js`, `PalaceEvents`), shared by the website, the dashboard and My Palace.

**One page per service.** The sidebar area **Events & Catering** has four pages: **Banquets**, **Ballroom**, **Décor** and **Catering**. Each page shows only its own service, and every page has the same layout:

- **Header:** the service name, who leads it (*Led by …*), one main button (**+ New banquet**, **+ Hold a hall**, **+ New décor request**, **+ New catering order**) and **Export** (this service's requests as CSV).
- **Numbers** (the usual slider):
  - Banquets: new requests, quotes waiting, next 30 days, booked value, balance to collect.
  - Ballroom: new requests, free Friday and Saturday evenings in the next four weeks, hall bookings this week, holds ending in 3 days, security deposits to collect.
  - Décor: new requests, setups this week, signs to order, take-downs today, booked value.
  - Catering: new requests, orders this week, guests to feed, how full the kitchen is today, deliveries today.
- **The same four tabs:**

| Tab | Banquets | Ballroom | Décor | Catering |
|---|---|---|---|---|
| **Requests** | Stages, list; the request opens on click (Details, Quote & payment, Event sheet with seating, Team & tasks, Messages) | Hall rentals | Décor requests | Catering orders |
| **Calendar** | Hall availability · Month | Availability · Halls · What's included | Décor team's next 14 days · Month | Kitchen's next 14 days · Month |
| **Packages & pricing** | Packages · Offers · Price changes | Halls & terms · Bar & extras · Price changes | Looks & pieces · Price changes | Menus, feasts & trays · Price changes |
| **Event day** | The next two weeks: final count, event sheet, seating, staff | Count, room, bar, security deposit | Set-up and take-down times, look, colors, signs (banquet packages too) | Pickup or delivery time, food, address, final count (banquets too) |

- Above the list, the lead's checklist for every request of that service is folded into one line.
- **New on other pages** flags new requests waiting on the other pages the person can open. Sofia leads Banquets and Catering, so a new catering order shows while she is on Banquets.
- On Décor and Catering, Event day includes the banquet packages the décor team dresses and the kitchen cooks for. Those cards count only that team's checks and link to the banquet on the Banquets page.
- On the hall grid, the page's own bookings are outlined. A booking from another service opens small, with a link to its own page.
- Old links (`page=events`, `venues`, `event-packages`, `?request=EVR-…`) are rewritten to the page and tab that replaced them, so bookmarks, the bell, the Overview and Ask AI keep working.

**Who handles what**

| Service | What it covers | Handled by | Helping on the day |
|---|---|---|---|
| Catering | Trays, feasts, per-guest menus; pickup, delivery or a hall | Sofia Martinez, catering & events manager | Vikram (head chef), Fatima (delivery dispatcher) |
| Banquets | Ready-made packages: hall, food and décor together | Sofia Martinez | Rohan (ballroom), Ayesha (décor), Vikram (head chef) |
| Ballroom | Hall rental, the open bar, running the event day | Rohan Kapoor, banquet & ballroom manager | Sofia |
| Décor | Décor looks, rental pieces, one-off designs | Ayesha Khan, décor coordinator | Rohan |

**How a request moves**

1. The guest asks on the website (the planner's **Send to the events team**, or the inquiry form in the side panel) or books in the celebration builder. Staff can also add one from the phone (the main button on each page, or a free slot on the hall grid) or from Ask AI.
2. It lands on its service's page (**Events & Catering → Banquets**, **Ballroom**, **Décor** or **Catering**) with the person who handles that service. The bell and the Overview show "new event requests" and open the request.
3. Staff send a quote (**Quote & payment**). Each quote is kept as a version, with a link to the guests' group vote.
4. The guest sees the quote in **My Palace → Events** and taps **Accept & pay** (no card is charged in the preview). An expired quote can't be accepted.
5. Staff record payments, tick the service's checklist (**Team & tasks**), hand the request to someone else, and confirm. A hall can't be confirmed over another booking at the same time.
6. Messages go both ways. A **Team only** note never shows to the guest.

| Staff status | Guest sees |
|---|---|
| New request | Request received |
| Quote sent | Quote ready |
| Deposit paid | Deposit paid |
| Confirmed | Confirmed |
| Completed | Done |
| Cancelled | Cancelled |

**Hall availability** (Ballroom → Calendar, also on Banquets) shows each hall (Royal Cellar, Skylark Hall 2, Galaxy Hall 1, Galaxy + Skylark) by date, midday and evening. Free slots can be held in one tap, and the new hold opens beside the grid with its quote. The combined hall blocks both rooms. Each page's **Packages & pricing** tab lists the banquet packages, catering menus, feasts and trays, décor looks and pieces, bar packages, extras and offers that guests see on the website, with **Sample price** where the restaurant hasn't confirmed a price.

**Changing prices.** On a page's **Packages & pricing** tab, **Edit prices** turns every price in view into a field. Banquets has Packages and Offers, Ballroom has Halls & terms and Bar & extras, Décor has Looks & pieces, and Catering has Menus, feasts & trays. **Price changes** on each page shows that service's changes. Staff can also add an item (a package, menu, feast, décor look or piece, bar package or extra), take one off the website, or delete one they added. Changes are kept in `palace-pricing.js` (`PalacePricing`, storage key `palace-event-pricing`). They are laid over `restaurant-event-catalog.js` as soon as each page loads, so the website, the planner and the dashboard show the new prices at once. A changed price shows **Was $…**. **Price changes** lists who changed what and when, and managers can go back to the original list.

| Who can change prices | Where |
|---|---|
| Owner, general manager, manager | All |
| Sofia (catering & events) | Banquets (packages, offers), Catering |
| Rohan (banquet & ballroom) | Ballroom (halls & terms, bar & extras) |
| Ayesha (décor) | Décor (looks & pieces) |
| Finance | Ballroom halls & terms |

Everyone else sees the prices but can't change them.

**Rates and availability.**
- **Halls & terms** sets each hall's rental, the booking terms, and three rate rules: Friday and Saturday evenings, midday, and busy-season months. The rules are off until someone sets them. The price guide in a quote uses them; the website shows the standard rental.
- **Catering → Calendar** shows the kitchen's next 14 days: orders and guests against a daily limit (Open, Busy, Full).
- **Décor → Calendar** shows the décor team's setups against its daily limit.
- The limits are set on Packages & pricing on the Catering and Décor pages (**Change the daily limit** goes there). A new catering or décor request over the limit is refused, with the reason.
- In the preview, the kitchen count includes sample tray orders.

**Price guide in quotes.** **Quote & payment** starts from the price list: the package and its extra guests, or the hall at that day's rate plus a menu or décor look. **Use this** fills in the total and the deposit.

**What the guest sees.** In the planner, **Send to the events team** first says whether the hall, the kitchen or the décor team is free on the chosen day. The same line goes to the team with the request, as "Availability when sent".

**Rewards and gift cards on the dashboard.** My Palace shares each member's rewards and gift cards (`palace-guest-summary`). They show on **Loyalty & rewards** (My Palace members), **Gift cards** (In My Palace) and **Counter redemption**, where the cashier finds a member by phone, email or member number, redeems a ready reward or takes money off a gift card. My Palace then shows the reward as used and the lower balance.

---

## 12.5 After the order, after the quote, and closing the day

**Guest, after placing an order** (tracking page, `order-aftercare.js`):

- **Cancel.** Until the restaurant accepts the order, the guest can cancel it and gets the full amount back. Once the kitchen has started, the page says so and gives the phone number instead.
- **"I'm here" at the curb.** The check-in goes to the restaurant: the order turns *Checked in* with the parking spot, and the runner sees it.
- **Once collected or delivered:** rate the order (stars, quick tags, a note), report a problem (missing, wrong, cold or late, which items, refund or credit), and *Order this again*, which puts the same dishes back in the bag. A rating of 3 or lower opens the report straight away.
- What the restaurant decides shows back on the page: *Refunded $X*, *Refund approved* or *Resolved by the restaurant*.
- On the dashboard, reports land on **Issues & refunds** and ratings in **Reviews & complaints** with the source *Online order* (`palace-guest-updates.js`).

**Guest, after a quote** (My Palace → Events, `palace-event-plan.js`):

- **Review and accept** opens the agreement: payments, final guest count, the cancellation policy, food and drink, service charge and the hall rules. The guest ticks *I agree*, types their full name to sign, and pays the deposit.
- **Payments:** the deposit, a second payment of half the total for events booked more than 45 days ahead, and the balance (catering 2 days before, banquets and the ballroom 7 days, décor 5 days). *Pay $X now* pays the next one; paying in full confirms the event.
- **Final guest count:** due 3 days before catering and 7 days before banquets, the ballroom and décor. The guest can change it until then, then it locks. Food is priced per guest, so the total follows the count. A hall or décor price stays the same. The count can't be more than the hall holds.

**Team, before the event** (a request on its service's page):

- **Quote & payment** shows the payment schedule (paid, due, late) and who signed the agreement, and when.
- **Event sheet** (the BEO) shows the final count and its deadline. The team can set the count at any time. The sheet also has a timeline you can edit, dietary and allergen notes (picked up from the guest's messages), room setup, kitchen notes, and staffing worked out from the guest count. *Send to the kitchen and team* records that the sheet went out. *Print event sheet* opens a one-page printable sheet with signature lines.
- **Overview → Events this week** lists the next seven days of booked events. Each one is flagged when the final count is due or overdue, when a payment is due, or when the sheet hasn't been sent.

**Close the day** (Reports → Close the day; owner, GM, branch manager, shift lead and finance; `owner-closeout.js`):

1. **Before you close:** orders still open, refunds waiting and guest reports not answered, each with a link. You can close anyway and carry them to tomorrow; they go into the day's notes. Staff still clocked in are listed too, with a link to the time clock.
2. **Sales today:** sales by channel (online orders from the live board; dine-in, bar and delivery apps are labelled sample POS figures), gross to net (discounts, refunds), tax, tips and delivery fees, and sales by tender.
3. **Count the drawer:** count by notes and coins. The page shows the expected cash (float + cash sales − paid-outs − cash tips), whether you are over or short (more than $5 needs a note), and the deposit (counted less the $300 float).
4. **Closing duties:** kitchen, front of house and office checklists, the walk-in temperature, notes for the morning team, and the tip-out. The tip-out splits the in-house tips between the servers, bartenders, runners and hosts who clocked in today, by hours worked and points (server 1, bartender 0.8, runner 0.5, host 0.3). Before anyone has clocked in it shows a sample split.
- **Sign off** turns on when all three are ready. A signed day locks the page, can be printed as a **Z report**, appears in **History** (with CSV export), and can be reopened by the owner, GM or manager.

## 12.6 Inventory, staff schedule and seating

**Inventory & food cost** (Menu → Inventory & food cost; `owner-inventory.js`). It works the way MarketMan, Toast Inventory or Restaurant365 do for one branch.

- **Stock:** every item, with its count, par level, unit cost and supplier, filtered by area or status. An item that has run out raises a banner naming the dishes it stops. *Mark those dishes sold out* takes them off the website menu and MenuAssist straight away. Click an item to see the dishes it goes into, how long it lasts at the current rate, adjust the count, log waste, or add it to an order.
- **Stock-take:** count by storage area. The variance shows in units and dollars, and every count is kept in the history.
- **Recipes & cost:** the cost of each plate from its recipe, the food cost % and the margin. The menu-engineering chart sorts dishes into Stars, Plowhorses, Puzzles and Dogs using a week of sales. Quantities and prices can be edited, and the page suggests the price that would bring a dish to a 30% food cost.
- **Waste:** log waste by reason, with a total for the week.
- **Orders:** a suggested order per supplier (what is below par, rounded up to the pack size). A purchase order goes from Draft to Sent to Received. Receiving it, in full or short, updates the stock and the unit cost.

**Schedule & time clock** (Team & shifts → Schedule & time clock; `owner-staffing.js`). It works the way 7shifts, Homebase or Toast Scheduling do.

- **Schedule:** a week grid by department, with the sales and staff needed each day, labour cost and labour % of forecast sales. Warnings cover overtime past 40 hours, a close followed by an open with less than 10 hours' rest, shifts on approved time off, open shifts and short cover. Managers can add or edit a shift, copy last week, and publish the week (a note covers predictable-scheduling pay for changes after it is published).
- **Time clock:** today's shifts with clock in, break, end break and clock out. Anyone late is flagged. A person who isn't on the schedule can still be clocked in.
- **Timesheets:** scheduled hours against worked hours, overtime at 1.5×, wages, punch edits (marked as edited), approve the week, and a payroll CSV.
- **Requests:** time off, swaps and pick-ups. Approving time off opens up that person's shifts; approving a swap moves the shift.
- **My shifts** (every profile that isn't a manager): a punch card, this week, upcoming shifts with *Offer a swap*, open shifts to pick up, and a time-off request.

**Seating chart** (Banquets or Ballroom → a booked event → Event sheet → *Open seating chart*; `palace-seating.js`, `owner-seating.js`).

- The hall's floor plan shows a head table, rounds of ten, the dance floor, stage, bar and buffet. Tables can be dragged, or focused and moved with the arrow keys (Shift moves them further).
- **Seat everyone** keeps each party together where it fits; the head table is used last. Tables can be added (round or long), renamed and resized (2 to 20 seats), or removed, which unseats their guests. *Print chart* gives a printable plan with a list of who sits at each table.
- The guest list is one guest per line: "Name, party, meal, diet". Meals are counted for the kitchen, and dietary notes ("nut allergy", "no shellfish") are kept as notes, not meals. Pasting a new list keeps the tables of guests already seated.
- The meal counts and the seated count also appear on the Event sheet and its printout. In **My Palace → Events**, the host can paste the guest list and see who sits where.

---

## 13. Statuses: what staff see and what guests see

| Staff status | Guest message | Next action, and who does it |
|---|---|---|
| Awaiting acceptance | Waiting for the restaurant to accept | Accept or Reject · Manager |
| Confirmed | Order confirmed, with the estimated time | Start preparing · Manager or Kitchen |
| Preparing | Being prepared | Mark packed and ready · Kitchen |
| Ready (pickup) | Ready for pickup | Confirm handoff · Counter |
| Ready (curbside) | Ready for curbside pickup | Wait for check-in · Runner |
| Checked in | You're checked in, please stay in your vehicle | Acknowledge arrival · Runner |
| Acknowledged | We'll bring your order out shortly | Bringing order to customer · Runner |
| Runner on the way | Bringing your order to your car | Confirm handoff · Runner |
| Ready for courier pickup | — | Courier pickup · Dispatcher |
| Out for delivery | Out for delivery | Delivered · Dispatcher |
| Collected or Delivered | Receipt on the tracking page | Settle · Finance |
| Cancelled | Cancelled, refund on its way | Refund · Finance |

| Payment label | Meaning |
|---|---|
| Paid | Card, Apple Pay or Google Pay approved at checkout |
| Pay at pickup | Guest pays at the counter or curbside (not for delivery) |
| Refund pending | The order was cancelled after payment |
| Refunded | Finance has returned the money |

---

## 14. Known gaps in this demo

- **Updates travel through this browser.** The tracking page follows the restaurant's status, driver, refunds and curbside check-in, but only in the same browser, because there is no server yet.
- **Sample POS figures.** Dine-in, bar and delivery-app sales on Close the day are sample numbers. Only online orders come from the live board.
- **Sample stock, recipes and staff.** Inventory starts from sample suppliers, counts and weekly sales, and *Used today* follows the live online orders. The schedule starts from the Team page plus sample staff, and the time clock is seeded so that one person is late.
- **No real payments.** A sample card is filled in and nothing is charged. "Declined" and "Still checking" are previews of those outcomes.
- **One browser only.** Orders, event requests, rewards, website changes and festival settings are saved in the browser, not on a server. They are visible only in the browser where they were made.
- **Moon-dependent dates.** Eid dates are expected dates. Janmashtami, Sankranti and Gurpurab differ by a day between calendars. Confirm them in the Festival planner.

---

## 15. Where each part lives (for developers)

| Part | Files |
|---|---|
| Website homepage, menu book, colors | `index.html`, `final-pages.html`, `final.js`, `palace.js`, `website-looks.js` |
| Bag and ordering buttons | `restaurant-bag.js`, `restaurant-ordering.js`, `restaurant-core.js` |
| MenuAssist | `restaurant-order-agent.js` (questions, handoff), `restaurant-chat.js` (chat panel, ticket, Continue to payment) |
| Checkout and tracking | `order-flow.html`, `order-flow.js`, `order-flow.css`, `order-flow-look.js` |
| Festivals | `festivals.js` (dates and rules), `website-festivals.js` and `.css` (homepage calendar), `owner-festivals.js` (planner) |
| Dashboard shell, roles, Ask AI | `owner-dashboard.html`, `owner-dashboard.js` (roles, `navGroups` sidebar areas, `runCommand`, inbox, dish details), `owner-dashboard.css`, `assets/css/dashboard/dashboard-light.css` (light theme, sidebar areas, dish card) |
| Voice and the simple view | `assets/js/dashboard/staff-voice.js` (microphone, spoken replies), `voiceCommand` in `restaurant-ordering-mockups.js` (what each phrase does), `assets/js/dashboard/simple-view.js` (number slider, Filters, More) |
| Overview | `owner-overview.js` (Events this week styles in `owner-events.css`) |
| After the order | `assets/js/checkout/order-aftercare.js` and `assets/css/checkout/order-aftercare.css` (tracking page), `assets/js/shared/palace-guest-updates.js` (guest → board) |
| Agreement, payments, final count, event sheet | `assets/js/shared/palace-event-plan.js` |
| Close the day | `assets/js/dashboard/owner-closeout.js`, `assets/css/dashboard/owner-closeout.css` |
| Inventory & food cost | `assets/js/dashboard/owner-inventory.js` (`PalaceInventory`), styles in `assets/css/dashboard/owner-ops.css` |
| Schedule & time clock | `assets/js/dashboard/owner-staffing.js` (`PalaceStaffing`), styles in `owner-ops.css` |
| Seating chart | `assets/js/shared/palace-seating.js` (`PalaceSeating`, plan and guest list), `assets/js/dashboard/owner-seating.js` (dashboard editor), the guest list in `website-guest-dashboard.js`; tests in `tests/palace-seating.test.cjs` |
| Events & Catering | `assets/js/shared/palace-events.js` (the shared record, team and services), `assets/js/dashboard/owner-events-suite.js` and `assets/css/dashboard/owner-events.css` (the Banquets, Ballroom, Décor and Catering pages; old event links are rewritten by `movedEvents` in `owner-dashboard.js`), the Events tab in `website-guest-dashboard.js`, the planner's send form in `restaurant-planner.js` |
| My Palace members on the dashboard | `assets/js/dashboard/owner-palace-members.js` (Loyalty, Gift cards, Counter redemption) |
| Live orders, kitchen, handoff | `assets/js/dashboard/restaurant-ordering-mockups.js`, `assets/js/dashboard/os-operations.js` (stations) |
| Website Builder | `owner-website-builder.js`, `owner-admin.css` |
| Spec coverage and market review | `work/restaurant-os-spec-coverage.md`, `work/restaurant-os-market-review.md` |

**Browser storage keys**

| Key | What it holds |
|---|---|
| `restaurant:royal-india-palace:bag` | The website bag |
| `palace-restaurant-inbox` | Paid orders waiting to be picked up by the dashboard |
| `palace-checkout-handoff` (this tab only) | MenuAssist answers for checkout |
| `royal-india-final-colors` | The published color set |
| `royal-india-festival-looks` | `on` only when the owner turns festival colors on (off by default) |
| `royal-india-festival-decor` | `off` when the owner turns the Christmas and New Year snowfall off (on by default) |
| `palace-role` | The dashboard profile in use |
| `palace-event-requests` | Event requests, and the team's changes to website bookings |
| `palace-guest-updates`, `palace-guest-update-results`, `palace-guest-sent` | Cancels, check-ins, reports and ratings on their way to the board, and what came of them |
| `palace-event-plan` | Signed agreements, final counts and event sheets |
| `palace-event-seating` | Each event's tables, floor plan and guest list |
| `inventory-<branch>` and `staffing-<branch>` (inside the dashboard's saved state, under `suite`) | Stock, counts, waste, recipes and purchase orders; shifts, punches, requests and approved weeks |
| `restaurant:royal-india-palace:celebration-bookings` | Bookings made in the celebration builder |
| `palace-guest-summary` | Each My Palace member's rewards and gift cards, for the dashboard |
| `palace-counter-use` | Rewards redeemed and gift-card money used at the counter |
