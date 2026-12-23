# Restaurant Ordering Jira Playbook

**Execution scope** · Your Order, guest checkout, payments, tracking, staff notifications, restaurant fulfillment, curbside check-in, owner dashboard, multi-location operations, and service recovery.

**Starting point** · The current site has browser-local bag and branch selection with simulated ordering available for review. The clickable prototype simulates payments, messages, and staff actions. Start with the existing bag and branch conventions, and use the prototype as a workflow reference. Production screens require server-backed order state. Dynamic website content and homepage redesign are outside this backlog.

[Implementation plan](restaurant-ordering-implementation-plan.md) · [Clickable mockups](restaurant-ordering-mockups.html) · [Order flow](restaurant-order-flow.html) · [Owner dashboard flow](restaurant-owner-dashboard-plan.md)

## How to run the work in Jira

1. Create the five epics below. Copy each work item’s title, specification, execution steps, acceptance criteria, and closure evidence into a Jira issue. The `ORD-xx` identifiers are planning references. Replace them with the Jira keys assigned by your project and create **blocks / is blocked by** links.
2. Move a ticket to **Ready** when it has an owner, acceptance criteria, a defined test environment, test data, and a path to resolve its prerequisites. Product and operations confirm customer wording, timing, and refund policy. Engineering confirms provider capabilities and interface contracts.
3. Move it through **In progress → Review → QA → Done**, using the equivalent statuses in your Jira project. Record blockers as linked issues with an owner and a specific decision or fix needed. Attach evidence to the ticket before moving it to **Done**.
4. Use the rollout gates at the end of this playbook to authorize each launch. A ticket can be done in its target test environment while the feature is still gated off for customers.

### Jira issue template

| Field | What to enter |
| --- | --- |
| Summary | The customer or staff outcome and its planning reference |
| Epic and issue type | Epic from the backlog, plus Story, Spike, or Task |
| Owner and reviewers | One accountable assignee, an engineering reviewer, and the relevant QA or operations approver |
| Specification | Screen, service, state transitions, role, location scope, and behavior on failure |
| Dependencies | Linked blocking issues, merchant or branch setup, and provider decisions |
| Execution steps | Numbered implementation and verification steps from the work item |
| Acceptance criteria | Observable successful and unsuccessful outcomes with test data and expected result |
| Completion evidence | PR, deployed build or sandbox environment, test outcome, redacted screenshots or event references, and reviewer approval |
| Rollout | Location and mode flag, monitoring owner, and rollback approach when applicable |

### Definition of Done

- [ ] All ticket-specific criteria pass in the target environment. Attach the test run, PR, and deployed build reference.
- [ ] Where payments or fulfillment change, verify duplicate submissions, retries, invalid transitions, and reconnect behavior. Attach redacted correlation references so QA can trace the outcome across systems.
- [ ] Where data or permissions change, verify guest access and branch or tenant boundaries. Keep payment credentials, private tracking links, and full customer or vehicle data out of Jira evidence.
- [ ] Where UI changes, verify keyboard and mobile use, readable status labels, and relevant loading, error, and empty states. Capture the customer and staff views when both are affected.
- [ ] Update support or staff instructions when a workflow changes. Record relevant limitations, the rollout flag, any migration or recovery procedure, and the responsible operator.
- [ ] Obtain engineering and QA approval. Obtain restaurant operations approval for live queue, kitchen handoff, curbside, and notification changes, and finance approval for payment or refund changes.

## Start here

1. **Payments lead** starts ORD-01 with the internal payment simulator with the Richmond Hill operations and finance contacts. Establish whether a paid test bag can be traced to an order, a usable kitchen ticket, and a refund. Use the steps under ORD-01 and record the decisions before building the production adapter in ORD-06.
2. **Backend and storefront leads** agree on the order and quote contracts in ORD-02 and ORD-04. Frontend can build against fixtures while the payment integration is being proved. Start with one test location, one pickup order, and one hosted payment.
3. **Operations and QA** take that same order through accept, prepare, ready, and collect. Confirm each customer update and reconcile the order at shift close. Add curbside and delivery in their own test runs after pickup works end to end.

### Where the work lands

| Area | Existing starting point | Work to add |
| --- | --- | --- |
| Order Online and Your Order | [Order chooser](../assets/js/website/restaurant-ordering.js), [bag controls](../assets/js/website/restaurant-bag.js), [branch rules](../assets/js/shared/restaurant-core.js), and [branch data](../assets/js/shared/restaurant-data.js) | Reuse the existing launch points, line items, modifiers, and location display. Connect both bag entry points to a server quote and checkout. Keep the demo separate from live intake until a provider is approved. |
| Quote, order, and payment services | [Integration contract](../content/restaurant-platform-integration.md) | Implement server storage, branch-scoped quote and checkout endpoints, provider event handling, background jobs, and reconciliation. The prototype is UI reference material. |
| Guest tracking and messaging | [Restaurant account and tracking entry points](../assets/js/website/restaurant-ordering.js) | Add guest order access and recovery, live progress, transactional messages, and curbside vehicle and arrival actions. |
| Owner dashboard and fulfillment | [Dashboard flow](restaurant-owner-dashboard-plan.md) and [interactive mockups](restaurant-ordering-mockups.html) | Build the authenticated staff queue, station tickets, branch settings, runner controls, and finance views against the server. The existing local configuration editor is a preview tool. |

## Workstream map

| Epic | Jira work | Release outcome |
| --- | --- | --- |
| A · Foundation and payment proof | ORD-01–03 | Sandbox and state contracts ready |
| B · Direct ordering and pickup | ORD-04–12 | Richmond Hill guest checkout and staffed pickup pilot |
| C · Curbside and recovery | ORD-13–16 | Richmond Hill curbside pilot with branch settings and escalation |
| D · Multi-location and delivery | ORD-17–19 | Authorized owner overview and tracked delivery |
| E · Reporting and operational readiness | ORD-20–21 | Reconciled reporting and controlled rollout |

## Epic A · Foundation and payment proof

### ORD-01 · Prove payment and kitchen handoff

**Type / owner** · Spike / payments engineering. **Depends on** · A test location, a QA account, and a kitchen test contact. An approved provider is required for live payment testing.

**Specification.** Test the proposed hosted checkout using a representative bag with quantities, modifiers, tax, and branch merchant mapping. Verify approval, decline, pending or abandoned return, refund and void behavior, and how an order becomes visible to the kitchen. Record which system creates the kitchen ticket and choose the supported capture timing.

**Execution steps**

1. Prepare a test location, an application kitchen screen, and an example bag with quantities, a modifier, and tax. Run the order through the internal payment simulator.
2. Exercise approval, pending verification, decline, and duplicate payment events. Verify that each result reaches the correct order and branch and that an order enters the staff queue once after verification.
3. Accept the order and release its kitchen ticket. Confirm that quantities, modifiers, and fulfillment instructions reach the application kitchen screen. Retry delivery to the station and verify the ticket count.
4. Run cancellation and full or partial refund scenarios in test data. Check that the order and payment timeline show the same outcome and that a retry cannot create another adjustment.
5. Before enabling real payments, select a provider with finance and operations, agree merchant mapping and capture policy, and repeat the cases using its documented sandbox. Keep provider credentials on the server.

**Acceptance criteria.** Every payment can be matched to the correct merchant, session, currency, amount, and order. Verify that the application kitchen queue receives the full order, including modifiers and fulfillment notes. Record optional POS/KDS requirements separately. Record provider-supported refund paths and a decision on immediate capture versus authorization and capture.

**Close with** simulator evidence and a kitchen-ticket trace, plus the provider decision and sandbox results before live enablement. Use sample contact data.

### ORD-02 · Establish order and fulfillment state contracts

**Type / owner** · Story / backend. **Depends on** · ORD-01 provider decisions for payment-specific transitions.

**Specification.** Persist location-scoped orders, line and modifier snapshots, payment attempts, kitchen tickets, fulfillment and check-in records, notifications, and adjustments. Define separate payment, preparation, and fulfillment transitions. Record actor, timestamps, original promise, current ETA, and a version for concurrent commands. Use durable event processing for outbound work.

**Execution steps**

1. Draw separate state tables for payment, prep, and fulfillment. For each transition, specify the triggering event, permitted role, required current state, next state, and customer-visible effect.
2. Define migrations for the order and its line snapshots, payment attempts, kitchen tickets, arrival and handoff, alerts, and refund activity. Put organization, location, timestamps, and the original promise on the relevant records.
3. Implement server commands that validate ownership and current version before updating state. Persist the resulting event and any background work with the change so a committed order can always be recovered.
4. Simulate two terminals competing for one action and replay an already processed event. Verify that a reconnect can rebuild the current screen from an order snapshot and its latest version.

**Acceptance criteria.** Early curbside check-in does not advance preparation. Cancellation can coexist with refund pending. Duplicate events and simultaneous conflicting commands produce one valid outcome. Reconnecting clients reload authoritative state. Invalid transitions return actionable errors.

**Close with** state diagrams, schema and API contract, migration and rollback notes, and transition and concurrency test evidence.

### ORD-03 · Enforce staff roles and tenant boundaries

**Type / owner** · Story / platform engineering. **Depends on** · ORD-02 scope model.

**Specification.** Enforce organization and location scope for owners, managers, kitchen staff, runners, finance, and service identities. Apply authorization to queries, actions, live updates, exports, and provider mappings. Restrict guest contact and vehicle detail to the roles that need them.

**Execution steps**

1. Map owner, manager, kitchen, runner, finance, and integration identities to allowed commands and branch membership. Decide which roles can read customer contact, vehicle and plate, or refund data.
2. Apply scope checks in data queries, mutations, event subscriptions, and report exports. Map provider merchants to locations server-side and deny unmatched credentials or identifiers.
3. Seed two tenants and two branches under one tenant. Sign in with each role and exercise both an allowed and a disallowed action, including opening a deep link copied from another location.

**Acceptance criteria.** A branch manager can operate an assigned branch. A kitchen employee cannot issue a refund, export guest data, or update an unauthorized branch. Order references and live subscriptions cannot reveal another tenant’s data.

**Close with** a permission matrix and QA evidence for allowed and denied read, write, subscription, and export cases.

## Epic B · Direct ordering and pickup

### ORD-04 · Quote branch availability, prices, and capacity

**Type / owner** · Story / backend. **Depends on** · ORD-02.

**Specification.** Resolve branch-local hours, holiday overrides, method availability, pauses, menu revision, price, fees, tax, minimums, delivery eligibility, and scheduled slots. Create an expiring quote and reserve capacity atomically at checkout. Make the current offer and any re-quote changes visible to the client.

**Execution steps**

1. Reuse stable menu and modifier IDs and existing branch schedule conventions. Define the quote input and response for `POST /v1/branches/:id/cart/quote`.
2. Resolve the selected location and method, time zone, hours, holidays, revision, item availability, price rules, serviceability, and capacity. Return the total, promise, expiration, and item-level changes the customer needs to review.
3. At checkout, revalidate the quote and hold the slot in the same transaction as the pending order. Add hold expiry and a recovery path for late payment confirmation.
4. Use two concurrent test checkouts against one remaining slot. Also run closed-hours, paused-service, sold-out, stale-price, and invalid-address cases.

**Acceptance criteria.** Closed, paused, unsupported, sold-out, and at-capacity cases return appropriate next actions. Two guests cannot reserve the last slot simultaneously. A location change revalidates the bag. Expired reservations release capacity and a valid late payment enters reconciliation.

**Close with** a quote example and tests for concurrent reservations, stale quotes, holidays, time zones, and branch-specific pricing.

### ORD-05 · Build Order Online, Your Order, and guest checkout

**Type / owner** · Story / storefront. **Depends on** · ORD-04 and the ORD-06 checkout contract.

**Specification.** Show only supported fulfillment modes with clear labels, plus available ASAP or scheduled choices. Keep one location per bag. Let guests continue without an account, enter contact details and channel preference, and review the complete price and promised window. Preserve the bag after a confirmed payment decline.

**Execution steps**

1. Start in the existing **Order Online** chooser and **Your Order** drawer and page. Point both checkout actions at the same branch-aware flow.
2. Display only available fulfillment modes and slots. On branch change, re-quote existing line items and show any removed items, changed prices, or revised time before the customer continues.
3. Add guest and sign-in paths, then collect the required contact, method-specific fields, and notification choice. Show the full quote and promise before sending the quote ID to checkout.
4. Connect the hosted redirect, checking, declined, and received screens. Verify that a decline and a browser refresh preserve the bag, and that a guest can complete the flow without an account.

**Acceptance criteria.** The customer can complete checkout without signing in. Changing location or quote details prompts review before payment. Delivery requires a valid address when enabled. The guest sees checking, declined, or received states based on the server. An expired checkout can restart from the existing bag.

**Close with** guest journey screenshots and QA runs covering one mobile and one desktop checkout, stale quote handling, and payment retry.

### ORD-06 · Create hosted checkout and verify payment

**Type / owner** · Story / payments engineering. **Depends on** · ORD-01, ORD-02, ORD-03, ORD-04.

**Specification.** Create the session from the accepted quote and merchant mapping server-side. Protect callback verification and follow up on unresolved attempts. Use provider-confirmed state to advance the order. Handle captured payments that arrive after expiry or cancellation as financial exceptions.

**Execution steps**

1. Implement `POST /v1/branches/:id/checkout` with an application idempotency key. Load the server quote, resolve the merchant from the location, and persist the pending order and attempt before opening the provider session.
2. Build the request from the verified cart in minor currency units. Record the returned provider session ID and expiry before redirecting the customer. Resolve an uncertain session creation before permitting another payment attempt.
3. Implement separate customer-return and webhook paths. The return page reads the server’s status. The webhook handler validates the provider signature, persists a deduplicated event, and reconciles the merchant, session, payment, amount, and currency before advancing the state.
4. Publish one branch queue event only after the expected payment state is verified. If the proven flow authorizes first, block kitchen release until capture on acceptance succeeds. Route late or mismatched approvals to reconciliation.
5. In staging, replay an approved event, submit the same checkout twice, return before the webhook, let a session expire, and test decline and wrong merchant. For each run, compare the number of attempts, charges, accepted orders, and kitchen tickets.

**Acceptance criteria.** Double-clicks, duplicate callbacks, and a redirect before the callback do not double-charge, double-queue, or prematurely confirm. A mismatched merchant, amount, or currency does not release an order. A confirmed decline or safely expired attempt permits an intentional retry.

**Close with** sandbox results for approval, decline, pending, replay, late approval, and merchant mismatch, using linked redacted event references. Include rollback and reconciliation instructions.

### ORD-07 · Build live order queue and acceptance alarms

**Type / owner** · Story / operations frontend and backend. **Depends on** · ORD-02, ORD-03, ORD-06.

**Specification.** Queue at the fulfilling branch. Show new, scheduled, preparing, ready, completed, and exception orders, with timers, payment status, and next action. Support accept, reject, and acknowledgement, plus visual and audible alerts. Route reminders and escalation to the on-duty manager. Use pilot examples of 60 seconds and 2 minutes, with a manager-approved cancellation cutoff.

**Execution steps**

1. Subscribe the live board to verified orders for the signed-in location. Display method, reference, promise, payment state, status, elapsed time, and next action.
2. Add atomic accept and reject commands. Start the acceptance clock when the order enters the queue and cancel outstanding reminder jobs on a final response.
3. Set configurable chimes and visual alerts, reminder, manager escalation, and cancellation cutoff. Use the agreed pilot settings and keep acknowledgement on the server.
4. Simulate a missed order and a disconnected tablet. Verify that a second device shares acknowledgement, that reconnect restores the queue, and that timeout starts financial recovery.

**Acceptance criteria.** A paid or authorized order appears once at the correct location. Timers survive reload and alert acknowledgement is shared across devices. At cutoff, the order enters cancellation and financial recovery. If authorization capture fails, the kitchen does not receive a live ticket.

**Close with** a demonstration of both acceptance and timeout on the staff device, plus reconnect and alert deduplication results.

### ORD-08 · Release kitchen tickets and complete inside pickup

**Type / owner** · Story / fulfillment engineering. **Depends on** · ORD-01, ORD-02, ORD-07.

**Specification.** Route items and modifiers to stations. Release ASAP and scheduled orders at their intended prep time. Start preparation timing on release. Require the packing station to confirm the full order before marking ready. Let staff verify the pickup reference and confirm collection once.

**Execution steps**

1. Map menu items to the correct prep stations and include modifiers, quantities, prep notes, and order reference in the ticket.
2. Release the ticket at acceptance or at the scheduled prep time. If POS handoff is enabled, record the external ticket ID and reconcile before retrying an uncertain write.
3. Add station completion, packing verification, and a pickup collection action. Send ready only after packing succeeds for the whole order.
4. Run a mixed-station order and a scheduled order, then interrupt POS sync and rehearse the approved application-queue fallback.

**Acceptance criteria.** Mixed-cuisine orders can create station tickets under one order. An incomplete station does not trigger ready. A POS or printer retry never duplicates the ticket. Staff can recover a failed POS sync through the approved queue fallback and the handoff event is recorded once.

**Close with** station routing examples, a scheduled-order run, a failed-sync recovery run, and packaging and collection sign-off.

### ORD-09 · Ship guest tracking and link recovery

**Type / owner** · Story / storefront and backend. **Depends on** · ORD-02, ORD-03, ORD-06, ORD-07. Validate fulfillment updates with ORD-08.

**Specification.** Publish a private, order-scoped tracking page with status, original or revised ETA as applicable, location, directions, receipt, and restaurant help. Provide access without sign-in and recovery through verified contact. Update after reconnect and display stale data as last known when necessary.

**Execution steps**

1. Create the guest order access and recovery endpoints. Grant access to one order through a private link and verify the contact channel before sending a fresh link.
2. Show the order timeline with confirmed milestones, ETA, receipt, address, directions, and contact. Add live events with a fresh snapshot on reconnect.
3. Route the checkout confirmation and existing **Track Order** entry point to this flow. Test link expiry, wrong contact or order, short network loss, and a manager ETA revision.

**Acceptance criteria.** The guest can reopen the correct order without creating an account. Another order number or expired link does not expose guest details. Checkout and staff status changes reach the tracker, which never advances based on an unverified payment.

**Close with** screen captures for normal and delayed states, access boundary tests, and a reconnect demonstration.

### ORD-10 · Deliver guest and staff notifications reliably

**Type / owner** · Story / messaging and operations engineering. **Depends on** · ORD-02, ORD-07, ORD-09. Add curbside event templates with ORD-14 and ORD-15.

**Specification.** Send transactional SMS or email according to customer preference and branch policy. Publish staff queue alerts for new orders, exceptions, and overdue tasks. Capture delivery results, retry transient failures, and honor consent and opt-out. Record channel, template, event, and delivery status without logging private link secrets.

**Execution steps**

1. Approve customer and staff message templates by event, mode, and channel. Configure sandbox senders, consent records, opt-out, and approved fallbacks.
2. Queue sends from committed order events with a deduplication key per recipient and channel. Store provider delivery results and route failures that need attention to staff.
3. Trigger new order, confirmation, ready, delay, cancellation, and refund in staging. Confirm the intended recipient, corresponding tracker update, and one message during a retry or duplicated event.
4. With curbside, repeat for arrival, acknowledgement, on-the-way, collection, and no-show. Suppress optional messages when the channel or branch policy calls for it.

**Acceptance criteria.** Confirmed, ready, delayed, cancelled, and refund events generate the correct message once for each permitted recipient and channel. Pending messages do not block web tracking. An opted-out or failed channel follows the configured fallback rules. Recipient and branch identity are correct.

**Close with** approved templates, provider test results, delivery-failure and opt-out evidence, and a staff escalation check.

### ORD-11 · Process cancellations, refunds, and reconciliation

**Type / owner** · Story / payments and finance. **Depends on** · ORD-01, ORD-03, ORD-06, ORD-07.

**Specification.** Apply authorized cancellations and full or partial adjustments. Track requested, pending, confirmed, and failed refunds. Reconcile application and payment records by merchant, order, payment, and refund reference. Escalate unresolved exceptions to finance.

**Execution steps**

1. Map cancellation outcomes to the actual provider state and the void or refund paths proven in ORD-01. Define approval limits and remaining refundable balance rules.
2. Store a uniquely identified adjustment before submitting it. Show pending while the provider result is unresolved, and reconcile before retrying an uncertain result.
3. Build a branch and merchant reconciliation view for mismatches, refunds, voids, and orphaned payments. Include the external references finance needs to compare records.
4. Test full and partial refunds, a failed request, duplicate approval, late captured payment after cancellation, and balance limits.

**Acceptance criteria.** A rejected or expired order releases an authorization or enters refund processing as appropriate. Retrying a refund does not pay it twice. A partial refund cannot exceed the remaining refundable balance. The guest and staff see financial state separately from fulfillment.

**Close with** a sandbox reconciliation report showing paid, voided, refunded, partially refunded, and unresolved examples, plus finance approval.

### ORD-12 · Run Richmond Hill pickup pilot rehearsal

**Type / owner** · Task / release lead and restaurant operations. **Depends on** · ORD-04–11.

**Specification.** Run a timed rehearsal from the storefront through payment, prep, and collection using the intended devices and merchant setup. Include shift coverage, the cutoff policy, staff training, receipt checks, and the fallback to the existing ordering route.

**Execution steps**

1. Name the shift manager, kitchen lead, finance reviewer, and person who can pause direct pickup. Set the Richmond Hill pickup flag, approved timing, and supported payment configuration in the rehearsal environment.
2. Run normal pickup, scheduled pickup, decline, acceptance timeout, and a tablet disconnect under simulated rush volume. Follow the same order reference from bag through payment, queue, notification, and collection.
3. Compare the order and refund ledger against the payment record. Rehearse pausing new orders while finishing or reconciling in-flight orders. Record the go/no-go with each operator.

**Acceptance criteria.** Complete a normal pickup and a scheduled pickup, a decline, an acceptance timeout with financial recovery, and a disconnected device during a simulated rush. Every verified test payment resolves to one fulfilled order or a reconciled cancellation. A named operator can pause direct ordering.

**Close with** signed rehearsal results, the location flag decision, unresolved-issue disposition, and the rollback owner.

## Epic C · Curbside and recovery

### ORD-13 · Configure curbside per branch and capture vehicle details

**Type / owner** · Story / storefront and operations engineering. **Depends on** · ORD-03, ORD-04, ORD-05.

**Specification.** Allow authorized staff to manage enablement, pause, hours, future slots, parking areas, numbered spots, instructions, capacity, minimum value, target handoff, alert preferences, and escalation. Collect required vehicle make, model, and color, with optional plate and instructions. Support edits before collection and optional saved vehicles for signed-in customers.

**Execution steps**

1. Add location-scoped settings to the authenticated dashboard and enforce them in the availability and reservation service. Define hours, spots, instructions, capacity, minimums, alert destinations, and escalation thresholds with each location.
2. Add the curbside choice, required make/model/color and optional plate/notes to guest checkout. Store an order vehicle snapshot and a separate opt-in saved vehicle for signed-in customers.
3. Add an edit action in tracking that updates the active ticket and alerts a runner already assigned to the order. Retain an audit entry and stop edits after collection.
4. Test with curbside enabled at one branch and disabled at another. Try pause, hours, minimum, capacity, no plate, and vehicle edits during a handoff.

**Acceptance criteria.** A disabled or unavailable method is hidden or shows a valid later slot. A configuration change affects new orders without rewriting accepted promises. The guest can checkout without a plate or account. Vehicle edits appear in the staff view and notify the assigned runner when the handoff is active.

**Close with** branch configuration screenshots, sample guest and signed-in cases, and tests for disabled, paused, scheduled, at-capacity, and minimum-order behavior.

### ORD-14 · Build arrival confirmation and early check-in

**Type / owner** · Story / storefront and backend. **Depends on** · ORD-09, ORD-10, ORD-13.

**Specification.** Show **I’m here** when packed and an early arrival action while the order is being prepared. Confirm branch, vehicle, spot if applicable, and instructions. Show the checked-in message and persist a timestamped arrival to the staff queue.

**Execution steps**

1. Add the ready-state **I’m here** and a separate early-arrival action to the guest tracker. Open a dialog to confirm location and vehicle, with optional spot and alternate-parking notes.
2. Validate order access and branch, save the first arrival timestamp, and publish an arrival event once. Keep kitchen preparation state independent.
3. Show the checked-in message and update the staff queue. Test an early arrival, normal arrival, wrong branch, full parking, and a repeat tap from a second tab.

**Acceptance criteria.** Early arrival keeps the preparation status visible. Repeated clicks and two tabs record one arrival and one arrival alert. A guest who cannot find a spot can record an alternate location and contact the branch. A wrong-branch check-in is routed to resolution and does not silently move the order.

**Close with** mobile recordings of normal and early arrivals, repeat check-in results, and wrong-location and alternate-parking evidence.

### ORD-15 · Build the curbside queue, runner actions, and wait timers

**Type / owner** · Story / operations engineering. **Depends on** · ORD-07, ORD-08, ORD-13, ORD-14.

**Specification.** Display preparation state, customer and authorized contact, vehicle, spot, notes, arrival time, and elapsed wait. Staff acknowledge arrival, claim the handoff, mark on the way, and confirm collection. Apply branch-specific acknowledgement and post-ready handoff thresholds. Warn using text and visual status.

**Execution steps**

1. Build the branch’s curbside queue with vehicle, spot, instructions, arrival time, acknowledgement status, ready status, and running wait.
2. Add acknowledgement and runner claim actions. Allow **Bringing order to customer** only when packed and acknowledged. Require the runner to confirm order and vehicle before marking collected.
3. Set separate jobs for missing acknowledgement and overdue post-ready handoff. Stop them on resolution and show distinct reasons in the manager view.
4. Use a customer phone and two staff devices to test the full loop. Verify that a duplicate claim or collection does not send another completion, and that a manager can recover an unresponsive runner assignment.

**Acceptance criteria.** The runner action is available only after acknowledgement and packing. Two runners cannot confirm the same handoff. The guest sees each relevant update. Missed acknowledgement and a long wait trigger their own escalation and clear when resolved.

**Close with** two-device runner QA, elapsed-time and escalation evidence, and the on-site handoff review.

### ORD-16 · Handle exceptions and manager-approved compensation

**Type / owner** · Story / operations, product, and finance. **Depends on** · ORD-10, ORD-11, ORD-14, ORD-15.

**Specification.** Add a reason-based exception queue with case owner, revised ETA, guest communication, allowed action, and resolution record. Cover kitchen delays or remake, missing items, parking or vehicle issues, wrong branch, no-show, requested cancellation or pickup switch, incorrect handoff, and later courier issues. Calculate eligibility from the original promise and enforce policy version and approval limits.

**Execution steps**

1. Agree on reason codes, allowed actions and compensation limits with operations and finance. Set an owner for every unresolved case and define when to contact the customer.
2. Add manager actions for revised ETA, alternate parking, pickup switch, no-show review, remake, cancellation, and credit or refund. Update the existing order, notify the guest, and retain the original promise.
3. Apply authorized adjustments through the ORD-11 financial path or an approved credit ledger. Record reason, actor, policy version, amount, and provider reference when applicable.
4. Rehearse the exception list in the specification. Verify that wrong-branch and wrong-handoff reports need explicit staff resolution and that retrying an adjustment does not repeat it.

**Acceptance criteria.** Pickup switch updates the handoff queue without duplicating the order. A no-show or wrong handoff requires an authorized resolution and audit history. Revised ETA preserves the original promise and notifies the customer. A delay credit or refund is recorded once, with approver, amount, reason, and provider reference where applicable.

**Close with** the approved reason and compensation matrix, representative guest messages, and test evidence for every exception category enabled at launch.

## Epic D · Multi-location and delivery

### ORD-17 · Deliver the authorized multi-location owner overview

**Type / owner** · Story / operations frontend and backend. **Depends on** · ORD-03, ORD-07, ORD-13, ORD-15.

**Specification.** Provide all-location and per-location views, filters by status and service mode, branch readiness indicators, and drill-down to orders and audit history. Allow owners to compare workload while branch managers operate only assigned locations. Verify merchant and operational ownership before onboarding independently owned restaurants.

**Execution steps**

1. Build an all-location summary that queries only authorized locations and offers drill-down by branch, order status, and fulfillment mode.
2. Show open, busy, paused, and offline states with recent update time. Display counts that use the same filters as the detailed orders behind them.
3. Configure a second test branch with a distinct merchant mapping or documented shared merchant, hours, and service settings. Run concurrent test orders and check that managers cannot see each other’s restricted records.

**Acceptance criteria.** Two branches run simultaneously with independent settings, queues, alerts, and timers. Live counts match filtered orders. Permissions hold on deep links and exports. Wrong-merchant routing is surfaced and blocked.

**Close with** a two-branch QA report, a dashboard walkthrough, and the branch/merchant onboarding checklist.

### ORD-18 · Integrate delivery quoting, dispatch, and tracking

**Type / owner** · Story / delivery integration. **Depends on** · ORD-04, ORD-08, ORD-09, ORD-10, ORD-16, ORD-17.

**Specification.** Check address and serviceability, show price and delivery window, dispatch with the selected provider, and link courier events to the existing order. Keep food readiness separate from courier pickup. Handle dispatch rejection, cancellation, late or missing updates, and failed drop-off.

**Execution steps**

1. Select and sandbox the courier provider. Confirm location coverage, serviceability response, pricing, dispatch ownership, status events, and support responsibilities.
2. Add delivery quoting before payment. Store the quote and provider reference and dispatch at the agreed prep milestone using one dispatch command per order.
3. Map verified courier updates to tracking while preserving kitchen state. Add stale-update and failed-delivery exceptions, manager resolution, and escalation.
4. Run serviceable and unserviceable addresses, dispatch failure, courier pickup, delivered, and failed drop-off. Replay delayed and duplicate courier events and verify that delivered cannot regress.

**Acceptance criteria.** The customer sees dispatched, out for delivery, and delivered only when backed by the appropriate operational evidence. Duplicate or out-of-order events cannot regress a confirmed state. An unserviceable address cannot proceed to payment. Failed or stale deliveries enter an actionable exception.

**Close with** provider sandbox evidence from quote through completion and one failure recovery, plus updated staff instructions.

### ORD-19 · Run curbside, two-location, and delivery release rehearsals

**Type / owner** · Task / QA lead and restaurant operations. **Depends on** · Link blockers to each rehearsal. Curbside requires ORD-12–16, second location requires ORD-17, and delivery requires ORD-18. Close the parent after all applicable rehearsals.

**Specification.** Repeat the end-to-end flow on a guest phone, kitchen tablet, runner device, and owner desktop. Walk the real parking handoff with staff. Use separate flags for curbside and delivery and verify the pause and rollback procedures before enabling either.

**Execution steps**

1. Schedule separate QA rehearsals for curbside, second location, and delivery. Start each when its prerequisite tickets are ready and keep the parent issue open until all applicable rehearsals are recorded.
2. Run curbside on the actual parking route with a guest phone, a station tablet, and two runners. Test the exception cases below and rehearse switching to inside pickup.
3. Run two locations in parallel and exercise the delivery provider failure and recovery. Check that pausing one branch or mode preserves in-flight orders and does not pause the other location.
4. Record pass, fail, or deferred by scenario. Link failures, assign owners, and capture the launch decision by location and mode.

**Acceptance criteria.** Test early and repeat check-in, wrong vehicle or location, full parking, missing acknowledgement, two concurrent runners, no-show, wrong handoff, wrong merchant, provider outage, and failed delivery. Open issues have owners and launch disposition. Staff know how to complete or refund orders already in progress if a mode is paused.

**Close with** device and branch coverage, operator sign-off per mode, and the recorded go/no-go decision for each enabled location.

## Epic E · Reporting and operational readiness

### ORD-20 · Report service performance, exceptions, and compensation

**Type / owner** · Story / analytics and finance. **Depends on** · ORD-11, ORD-15, ORD-16, ORD-17, ORD-18.

**Specification.** Report acceptance time, prep median and 90th percentile, on-time handoff against the original promise, curbside acknowledgement and wait, cancellation rates, delivery failures, refund discrepancies, and compensation cost. Define metric denominators and exclusions. Compare by branch, service mode, and date.

**Execution steps**

1. Define each metric’s start and stop event, denominator, exclusions, and location-local reporting period. Use the original promise as the on-time baseline.
2. Build authorized views and exports from the recorded order, handoff, refund, and compensation events. Provide drill-down to the underlying records.
3. Reconcile a known set of on-time, delayed, cancelled, and compensated orders against dashboard totals and provider records. Review exceptions with operations and finance before enabling automated policies.

**Acceptance criteria.** QA can trace a dashboard count to its order set. ETA revisions do not inflate on-time metrics. Refunded or cancelled orders follow documented inclusion rules. Refund totals reconcile with provider records and restricted exports honor access rules.

**Close with** metric definitions, a known-data reconciliation, and owner and finance sign-off.

### ORD-21 · Publish the operating runbook and approve rollout

**Type / owner** · Task / release lead. **Depends on** · The applicable rehearsal tickets for enabled modes and the minimum monitoring and reconciliation needed for that launch.

**Specification.** Record who monitors payment discrepancies, kitchen connectivity, missed accepts, message failures, and overdue arrivals. Define how to pause an affected location or mode, preserve in-flight orders, recover guest communications, and reconcile transactions at shift close. Run the rollout gates below independently for pickup, curbside, and delivery.

**Execution steps**

1. Assign a shift owner for payments, order queue, curbside, delivery, and notifications. Publish monitoring links, escalation contacts, approved timing and refund policies, and the pause control.
2. Rehearse incident response in order. Confirm the affected location and mode, stop new intake if needed, keep tracking reachable, recover live orders, and reconcile any captured funds.
3. Review the rollout gates and enable only the approved locations and modes. After the first shift, log queue exceptions, refund discrepancies, and follow-up tickets with owners.

**Acceptance criteria.** An operator can identify an incident, name the escalation owner, pause intake, recover in-flight tickets, and account for captured funds. Document the rollback owner and recovery check. Compensation automation requires product and finance approval after pilot evidence.

**Close with** the published runbook location, named operators, monitoring evidence, and the launch decision per branch and mode.

## Rollout gates and handoff

| Gate | Required evidence |
| --- | --- |
| **Payment sandbox** | The chosen merchant and capture flow prove one order, one charge, and one usable kitchen ticket or approved fallback. Payment failures and refunds reconcile. |
| **Richmond Hill pickup** | Guests can pay and track without signing in. Staff can accept, prep, and collect on intended devices. A cancellation after a paid attempt is reconciled. |
| **Richmond Hill curbside** | Parking, runner roles, notification channels, and acknowledgement thresholds have on-site approval. Early and repeat arrival, missed acknowledgement, wrong handoff, and refund recovery pass. |
| **Second location** | Concurrent orders, permissions, merchant routing, and independent settings pass. Owner views and reports agree with branch records. |
| **Delivery** | The selected courier flow handles serviceability, dispatch, delay, delivery confirmation, and support recovery. Existing pickup and curbside flows pass regression checks. |

At shift handoff, review **unaccepted orders → prep at risk → waiting cars → courier exceptions → pending refunds**. Assign each unresolved case to the incoming manager and record its next action. If a mode is paused, stop new intake, keep current orders visible, and complete or reconcile them before closing the shift.
