# Restaurant ordering and fulfillment implementation plan

## Scope and current state

Connect **Order Online → Your Order → guest checkout → payment → restaurant queue → fulfillment → customer tracking**. Support inside pickup, curbside pickup, and delivery, with each method offered only where that location can fulfill it. Include order notifications, multi-location management, branch configuration, and payment reconciliation.

Richmond Hill is the first production candidate. The storefront stores its bag in the browser and offers a demo checkout for review. The existing configuration editor stores local drafts. The repository has branch, menu, bag, hours, and pricing conventions, and an integration specification, but the reviewed order flow has no live payment-to-kitchen connection or staff order queue. Website content publishing, homepage changes, and production rollout of sample branches are outside this project. [Existing platform integration notes](../content/restaurant-platform-integration.md)

[Open the website review menu](../final-pages.html?view=review-menu) or [open the clickable prototype directly](restaurant-ordering-mockups.html). From the website, use **Order → Try demo ordering** to pick sample dishes or **Your Order → Try this bag in demo checkout** to copy eligible dishes and quantities into the review. Advance the order in **Owner dashboard**, then return to **Customer** to check progress. **Notifications** and **Payment review** show the simulated events. The review sends no payments or messages.

## 1. Guest order and payment journey

| Screen | Guest behavior | Server behavior |
| --- | --- | --- |
| **Choose fulfillment** | Select a restaurant, Pickup, Curbside Pickup, or Delivery, and ASAP or a scheduled slot. Explain where the guest will receive the order. | Resolve organization and location. Compute method availability using local time, hours, holiday overrides, pauses, capacity, minimums, and delivery coverage. Hide disabled modes. For a temporarily unavailable mode, offer a valid future slot where supported. |
| **Menu and Your Order** | Customize dishes, review the bag, and see location, mode, and timing before checkout. | Keep one fulfillment location per order. When it changes, revalidate every item and modifier and ask the guest to confirm changes in availability, price, or ETA. |
| **Guest checkout** | Continue without an account or sign in. Provide name, contact number, delivery address if applicable, and an update preference. Show the complete total and original promise before payment. | Create an expiring quote with immutable line items, currency, taxes, fees, tip, discounts, time slot, and fulfillment rules. Revalidate at checkout and reserve capacity transactionally. |
| **Curbside vehicle details** | Enter required make, model, and color. Plate and notes are optional. Signed-in guests can opt to save a vehicle. Guests can edit the vehicle from tracking until collection, with changes flagged to staff during an active handoff. | Store an order vehicle snapshot separately from a saved vehicle profile. Limit access to staff fulfilling the order and audit edits. |
| **Payment** | Open the hosted payment page. Return to **Checking payment**, **Order received**, or **Payment declined**. A decline preserves the bag. | Create one payment attempt per intentional submission. Match the verified payment event or server-side lookup to the merchant, session, amount, currency, and order. Release timed-out capacity holds safely. |
| **Confirmation and tracking** | See order number, status, ETA, receipt, branch address, directions, and contact options. A guest can reopen the tracking page from a private SMS or email link. | Publish a live, order-scoped timeline and send customer milestones. Allow link recovery using verified contact details. Mask private information where appropriate and exclude it from analytics URLs and message logs. |

## 2. Preparation and handoff

| Mode | Handoff |
| --- | --- |
| **Inside pickup** | Staff finish all items, mark the full order ready, notify the customer, verify the order reference at the counter, and mark it collected. |
| **Curbside pickup** | The guest opens tracking, confirms the vehicle, adds a spot and notes, and taps **Confirm arrival**. Show **You’re checked in** and advise the guest to stay in the vehicle. Send the arrival event to the location’s curbside queue immediately. Staff acknowledge it, mark **Bringing order to customer**, verify the order and vehicle at handoff, and confirm collection in one action. |
| **Delivery** | Dispatch through the selected courier integration or an authorized internal dispatcher. Keep food readiness separate from courier arrival. Pickup and delivery events update tracking. Failed dispatch or delivery opens an exception instead of completing the order. |

For curbside, the guest sees **Order received → Order confirmed → Preparing your food → Ready for curbside pickup → Customer arrived → Bringing your order to your car → Order collected**. **I’m here** is the primary ready-state action. **Notify restaurant of early arrival** records check-in while leaving the preparation status visible. The server releases the runner action only when both the arrival has been acknowledged and the order is packed.

### Operational state and timers

| State or clock | Ownership and rules |
| --- | --- |
| **Payment** | Pending, authorized, paid, declined, voided, refund pending, partially refunded, refunded. Provider-confirmed events own financial truth. A branch cannot mark an order paid manually through the kitchen controls. |
| **Preparation** | Received, accepted, scheduled, preparing, packed, cancelled. Start acceptance when a verified order is queued. Start prep when the order is released to kitchen stations. An accepted scheduled order is released at its planned prep time. |
| **Fulfillment** | Waiting, ready for handoff, and collected for pickup. Add checked in, acknowledged, and runner on the way for curbside. Add dispatched, picked up, and delivered for delivery. Track check-in with its own timestamp so early arrival cannot skip prep. |
| **Acceptance timer** | Use a new-order alert, then a reminder and manager escalation. Pilot examples are 60 seconds and 2 minutes. Configure an explicit cancellation cutoff and recovery procedure. |
| **Prep and promise** | Keep the original promised window and revised ETA. Base prep on branch workload, station timing, and packing. An ETA change requires a reason and leaves the original promise available for reporting. |
| **Curbside wait** | Measure total wait from check-in, acknowledgement time, and wait after food is ready. Use separate configurable acknowledgement and handoff escalation thresholds. A kitchen delay remains visible in the guest timeline. |

## 3. Owner dashboard and roles

| Screen or role | Required capability |
| --- | --- |
| **Owner · All locations** | See open, busy, paused, and offline locations. Prioritize unaccepted, delayed, and overdue orders. Drill from branch metrics into the live board. Filter by location and fulfillment method. |
| **Manager · Live orders** | Accept or reject, schedule prep, flag sold-out items, extend ETA, add a busy buffer, pause a method, resolve issues, and approve refunds within policy. Each card shows elapsed time, promise, payment state, and next action. |
| **Kitchen · Tickets** | Route items by prep station such as tandoor, wok, or drinks. Show options and notes. The packing station marks the order ready when all required items are assembled. One location can fulfill a mixed-cuisine basket in one order. |
| **Runner · Curbside queue** | Show order reference, customer name and restricted contact, status, make/model/color, spot, arrival time, elapsed wait, and instructions. Acknowledge, claim a handoff, confirm collection, contact the guest, or report an issue. Color plus a text label identifies overdue cars. |
| **Finance · Reconciliation** | Review receipt, provider IDs, captures, voids, refunds, credits, and discrepancies. Record who approved and applied each adjustment. Restrict export and refund permissions. |
| **Branch configuration** | Enable, pause, and set curbside hours, scheduled slots, parking areas and spot numbers, arrival instructions, post-ready handoff target, concurrent capacity, minimum subtotal, preferred alert channels, and escalation rules. Independently configure pickup and delivery. Existing orders retain their accepted promise when settings change. |

## 4. Notifications and exception handling

| Event | Customer | Restaurant team |
| --- | --- | --- |
| Verified order and restaurant acceptance | Show order number and link immediately. Send confirmation and promised time via selected channel. | New-order alert in the live board. Remind and escalate if nobody accepts. |
| Packed and ready | Send ready-for-pickup or curbside update. Show parking directions for curbside. | Open handoff task. Dispatch or prepare to transfer to the courier for delivery. |
| Arrived and acknowledged | Show **You’re checked in** immediately. Update tracking when staff acknowledge or are bringing the order out. | Arrival alert by branch policy and persistent queue entry. Escalate missing acknowledgement and extended waits. |
| Handoff and completion | Show collected or delivered and receipt. Send completion only where the selected notification policy calls for it. | Close the ticket, record who confirmed the handoff, and update reporting. |
| Delay, no-show, refund | Show revised ETA and reason, no-show instructions, or pending/confirmed refund status as applicable. | Assign a manager, alert on overdue exceptions, and track follow-up to completion. |

Send transactional messages only through the configured channel with the applicable consent and sender setup. Keep marketing consent separate. Save delivery results and retry transient failures. Preserve tracking access during messaging delays and deduplicate by order, event, recipient, and channel. Keep full vehicle detail on the restricted order view. [Twilio messaging policy](https://www.twilio.com/en-us/legal/messaging-policy)

| Exception | Recovery |
| --- | --- |
| **Early arrival** | Record check-in and alert staff. Continue showing prep progress. Release handoff only once packed. |
| **Incorrect vehicle or no free space** | Allow vehicle edits and an alternate parking note. Alert the assigned runner to a change and give an inside-pickup or contact option when appropriate. |
| **Wrong location** | Show the order location prominently. Require the guest to confirm the location on arrival. Offer directions or support. Any permitted transfer requires manager action and review of capacity and payment ownership. |
| **Missed acknowledgement or long wait** | Alert and escalate independently of prep. Show the guest the current status and revised ETA. Apply the branch’s approved compensation rule for the incident. |
| **No-show** | Prompt staff to verify contact and parking. Notify the guest and apply the location’s hold and cancellation policy with manager review. |
| **Cancellation or change to inside pickup** | Confirm eligibility based on prep and handoff state. Notify the guest and update the queue atomically. Void an uncaptured payment or refund a captured payment when appropriate. |
| **Incorrect handoff** | Open a fulfillment incident, confirm what the guest received, and approve a remake or refund as appropriate. Reopening requires manager authorization and an audit event. |
| **Delay categories** | Capture kitchen backlog, remake, item unavailable, curbside handoff, courier delay, failed delivery, and guest/address issues. Version policy by location, service mode, cause, and delay duration. Retain the original promise for eligibility, prevent duplicated credit or refund, and record the funded amount and approval. |

## 5. Payments and platform design

**Review and pilot.** Use the internal payment simulator for end-to-end review. Before accepting live payments, select an approved payment provider and establish the merchant, fees, capture timing, and refund process. Use the application kitchen queue for the first pilot. Test with an authoritative quote and verify that payment confirmation creates one order and one usable ticket.

- **Choose capture timing from sandbox evidence.** For immediate capture, show **Payment received · awaiting restaurant acceptance** and release capacity plus void or refund if rejected or timed out. If the chosen flow supports authorization and capture, capture on acceptance and prevent kitchen release until it succeeds. Handle abandoned, pending, late, and duplicate attempts without charging twice.
- **Give each source ownership of its state.** The application owns the customer promise, prep and curbside workflow. The approved provider owns live payment truth. The approved courier owns delivery milestones. Give POS and kitchen tickets a recorded external ID where available. Detect sync failures and reconcile before retrying. Use the app kitchen queue as the pilot fallback if the POS handoff cannot be proven.
- **Extend the existing API design.** Keep the branch quote and checkout routes. Add authenticated staff order commands, a guest tracking endpoint, vehicle edit and arrival commands, provider webhook ingress, and branch fulfillment settings. Use verified opaque guest access, server-side role checks, and application-level version checks on concurrent ticket updates.
- **Persist auditable records.** Model organization, location, staff membership, fulfillment settings, quote, order, line item, payment attempt, vehicle snapshot, arrival/handoff, kitchen ticket, notification, and refund/credit. Keep tenant and branch scope throughout database queries, provider merchant mappings, queues, reports, and event subscriptions.
- **Use reliable asynchronous jobs.** Persist state and outbound work together. Deduplicate checkout, payment confirmation, check-in, ticket creation, handoff, and financial adjustments. Support reconnect and reconciliation by reloading authoritative state. Never store card data in the application. Retain only vehicle/contact data necessary for fulfillment, support, and agreed retention.
- **Support independent merchants explicitly.** Confirm who collects funds, pays commissions or fees if any, owns chargebacks, funds refunds, and receives payouts before onboarding restaurants under separate legal entities. Confirm settlement setup separately for each independent merchant.
- **Preserve existing pickup and delivery.** Gate the new checkout and each fulfillment mode by location. Keep the demo separate from live intake. Enable live checkout only for approved locations and methods.

## 6. Delivery sequence and release gates

| Phase | Deliverable | Exit criteria |
| --- | --- | --- |
| **A · Integration proof** | Sandbox quote, payment, merchant mapping, reconciliation, and one ticket handoff. | Payment approval, decline, pending return, expiry, duplicate callback, full/partial refund, and incorrect merchant cases verified. POS/KDS fallback decided. |
| **B · Richmond Hill pickup** | Guest checkout, web tracking, SMS/email, live branch queue, status controls, timers, and payment reconciliation. | Test a busy shift and reconnect. Every verified test payment resolves to one accepted, fulfilled, or reconciled cancelled order. |
| **C · Richmond Hill curbside** | Branch settings, vehicle entry and updates, early/on-time arrival, curbside queue, runner workflow, and escalation. | Walk parking and handoff with staff on real devices. Verify double tap, repeat check-in, concurrent runner actions, wrong branch, no available spot, incorrect vehicle, cancellation, no-show, and wrong handoff. |
| **D · Multi-location and delivery** | Authorized all-location dashboard, branch overrides, dispatch, customer courier tracking, and delivery exceptions. | Run two locations at once and deny cross-branch access. Confirm all courier states, duplicate or out-of-order events, abandoned dispatch, and failed delivery recovery. |
| **E · Reporting and policy** | Per-branch scorecard, reconciliation exports, compensation limits, and policy automation after pilot review. | Compare acceptance time, prep p50/p90, on-time rate, curbside wait, message delivery, payment discrepancies, and compensation costs against baselines. |

Release sign-off requires the restaurant to confirm parking instructions and capacity, target times and escalation owner, refund permissions, and the responsible person for reconciliation. Test a phone, kitchen tablet, and owner desktop, including keyboard use, small-screen layouts, consent opt-out, stale tracking, scheduled and holiday hours, simultaneous demand, and degraded provider service.
