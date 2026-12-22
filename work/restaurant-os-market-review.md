# Restaurant OS: review against the market, and the plan

Written for the restaurant owner and the people who build Restaurant OS. December 2026.

Nothing was removed from the dashboard. Every change below adds something or moves it.

## What the leading tools do well

| Tool | What owners like about it | What it lacks for an Indian restaurant in the US |
|---|---|---|
| Toast | Kitchen display, item availability from any screen, payroll and labor, catering module, a built-in AI assistant for questions | No cultural calendar. Its assistant answers questions; it does not move you around the product or prepare changes for you. |
| Square for Restaurants | Very simple setup, clean KDS, team tools, item availability that syncs online | Light on catering and banquets. Nothing for festival planning. |
| Owner.com | Website, ordering and app in one; SEO; automated marketing; a home screen anyone can read | Marketing is generic: US holidays only. The website looks the same all year. |
| Rezku | One POS for dine-in, ordering and loyalty; good value | Dated screens; separate tools for staff roles. |
| SevenRooms / OpenTable | Guest profiles, tags, allergies and visit history, reservation marketing | Reservations only: no kitchen, no ordering. |
| 7shifts | Schedules built from the sales forecast; labor % in view | Scheduling only. |
| MarginEdge / xtraCHEF | Invoice scanning, food cost, recipe costing | Back office only. |

## Where Restaurant OS now leads

1. **Ask AI dock on every screen** (`owner-dashboard.js` runCommand, `owner-dashboard.css`).
   - It sits at the bottom, like the website's "Hungry? Let me help!" bar. It *does* things:
     - "kitchen", "show reservations" and "86 list" open the page.
     - "pause ordering" opens the confirm.
     - "find RH-1842" opens the order.
     - "plan Diwali" opens the festival plan.
     - "brief" gives a summary of the restaurant right now.
   - Changes such as prices, hours and campaigns are still prepared as a draft and wait for the owner's yes.
   - Staff roles get the same dock, limited to their own pages.
   - On a phone it is the **Ask AI** tab in the bottom bar.
2. **Festival planner** (`owner-festivals.js`, `festivals.js`).
   - It covers 27 dates over 12 months: Diwali, Navratri, Holi, Eid, Lohri, Vaisakhi and Onam, plus Thanksgiving, July 4, Mother's Day and the other big American dining days.
   - For each date it shows:
     - what usually changes, and a prep checklist
     - staffing, and a campaign the assistant drafts in the festival's own words
     - a warning where the date follows the moon or calendars disagree
3. **The website marks each festival without changing its colours.**
   - The homepage has a festival calendar, with each festival's card in its own colours: emerald for Christmas and Eid, saffron for Diwali, bougainvillea for Holi. A greeting shows in the top bar in the festival's week.
   - The site itself keeps its house colours all year. At Christmas and New Year a light gold and silver snowfall drifts over the pages instead; it stops for guests who turn motion off.
   - In the Website Builder the owner can turn the snowfall off. They can also turn festival colours on for the whole site; that is off by default.
4. **Website, checkout and dashboard share one set of colours and one logo.** The same crest appears in gold on dark backgrounds (website header, checkout, dashboard sidebar, builder) and in bronze ink on light ones (receipt and app previews, dashboard top bar). The website's top bar links to the dashboard in a new tab.
5. **One shell for every role.** The owner and Manager, Kitchen, Runner, Dispatcher and Finance each see only their own work.
6. **Ordering in the chat goes all the way to payment.** MenuAssist takes the order in conversation, then opens checkout already filled in.

## Layout changes made in this round

- The Overview now reads in this order:
  - the welcome
  - the **next festival**
  - the numbers
  - **Needs your attention** and **Quick actions**, now right under the numbers (they used to be at the very bottom)
  - the live boards
- The Ask AI dock floats above the content. The page leaves room at the bottom so it never covers a button.

## Recommended next steps (not built yet)

Ranked by value to a busy Indian restaurant. Each item says which tool shows the way.

| # | Add | Why | Like |
|---|---|---|---|
| 1 | **Prep forecast**: tomorrow's expected covers by station, from sales history plus the festival calendar | The kitchen preps the right amount of biryani and naan before Diwali week | Toast forecasting, 7shifts |
| 2 | **Labor vs sales** tile on the Overview, plus a schedule built from the forecast | Labor is the largest controllable cost | 7shifts, Toast Payroll |
| 3 | **Food cost and recipe costing**, with invoice scanning | Know the margin on every thali and catering tray | MarginEdge, xtraCHEF |
| 4 | **Guest profile with allergies**, filled from MenuAssist, checkout and reservations | One place that remembers "nut allergy" for every visit and order | SevenRooms |
| 5 | **Two-way texts with guests** about an order: "running 10 minutes late", "I'm here" | Fewer phone calls at the counter | Toast, Owner.com |
| 6 | **End-of-day close**: cash, tips, refunds, payout check | The manager closes in 5 minutes | Toast, Square |
| 7 | **Kitchen display offline mode** and a high-contrast KDS theme | The kitchen keeps working when the Wi-Fi drops; readable from 2 meters | Toast KDS |
| 8 | **Catering quotes with deposits and e-signature** | Banquet bookings close faster | Tripleseat |
| 9 | **The assistant learns real actions**: 86 a dish, accept an order, reply to a review, each with a confirm | The dock becomes the fastest way to run a shift | (no one does this fully yet) |
| 10 | **Festival results**: after each festival, sales against the same festival last year | The plan gets better every year | (no one does this yet) |

## Still to confirm with the restaurant

- Dates that follow the moon: Eid (expected), and Janmashtami, Sankranti and Gurpurab, where calendars differ by a day. The planner flags them and has a "Mark date confirmed" button.
- Planning numbers such as "covers up 25–40%" are typical figures, not this restaurant's history. Replace them with real figures once sales history is connected.
