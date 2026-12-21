# Restaurant owner dashboard

The first release is a live operations dashboard for Royal India Palace’s Richmond Hill pickup orders. It uses the same order record as the guest tracking page. The existing browser-local configuration editor remains a preview tool. The live dashboard requires staff sign-in and a server-backed order queue.

[Owner home and Restaurant OS workflows](restaurant-os-owner-flow.md)

## Dashboard workflow

In the [clickable mockup](restaurant-ordering-mockups.html), open **Owner dashboard → Load sample shift** to see orders at two locations. Select **Needs attention** to review overdue work and pending refunds, then open a ticket’s **Customer view**, **Order notifications**, or **Payment trace**. The **Order flow** tab traces the same workflow for inside pickup, curbside, and delivery.

```mermaid
flowchart TD
    A["Owner signs in"] --> B["All authorized locations or one location"]
    B --> C["See new, at-risk, overdue, and unresolved orders"]
    C --> D["Open the order and its timeline"]

    E["Payment verified or authorized"] --> F["Order enters the selected location queue"]
    F --> G["Start acceptance timer and alert staff"]
    G --> H{"Restaurant response"}
    H -->|Accepted| I["Capture authorized payment if required"]
    H -->|Still waiting| J["Remind staff and escalate to manager"]
    J --> H
    H -->|Rejected or cutoff reached| K["Cancel, release hold or refund, and notify guest"]
    I -->|Payment confirmed| L["Release kitchen tickets now or at scheduled prep time"]
    I -->|Capture failed| M["Resolve payment exception before kitchen release"]
    L --> N["Start prep timer and route items to kitchen stations"]
    N --> O{"At risk of missing the promise?"}
    O -->|Yes| P["Manager records reason and sends revised ETA"]
    P --> Q{"Can the order be fulfilled?"}
    Q -->|Yes| R["Continue prep and review compensation under policy"]
    Q -->|No| K
    O -->|No| S["All items packed and order marked ready"]
    R --> S
    S -->|Pickup| T["Send ready text or email and confirm collection"]
    S -->|Delivery| U["Courier collects and reports delivery status"]
    U -->|Delay or failed delivery| V["Manager reviews revised ETA, recovery, or refund"]
    T --> W["Close order and record outcome"]
    U -->|Delivered| W
    V --> W

    D -.-> H
    D -.-> P
    D -.-> V
```

## What each role sees

| View | Primary user | What they do |
| --- | --- | --- |
| **All locations** | Owner or operations lead | Compare active orders, unaccepted orders, late orders, prep times, and cancellations by location. Open the orders behind each count. See whether a location is open, busy, paused, or offline. |
| **Live orders** | Branch manager or front counter | Accept or reject incoming orders, review scheduled orders, update ETA, mark items sold out, pause intake, and confirm pickup. Order cards show the promised time, elapsed time, and the next action. |
| **Kitchen display** | Kitchen staff | See tickets for their station with quantities, options, and prep notes. Mark items complete. The packing station marks the order ready after checking the full bag. |
| **Exceptions** | Branch manager or support | Review unaccepted orders, payment failures, late orders, courier issues, and pending refunds. Each case shows its assigned owner and next action. |
| **History and reconciliation** | Owner or finance | Find an order by reference. Review payment, fulfillment, refund, and notification history. Export branch results and reconcile provider transactions. |

## Timers and escalation

| Clock | Starts and stops | Action |
| --- | --- | --- |
| **Acceptance** | Starts when a verified order reaches the branch queue. Ends when staff accept or reject, or the cutoff expires. | Pilot with a visual alert and chime, a reminder at 60 seconds, and manager escalation at 2 minutes. Agree on the cancellation cutoff before launch. |
| **Preparation** | Starts when the kitchen ticket is released. Ends when the full order is packed. | Set prep expectations by location, service mode, and station workload. Warn when projected readiness exceeds the promised window. Scheduled orders release at their planned prep time. |
| **Handoff** | Starts when the order is ready. Ends at guest collection or courier pickup. | Flag uncollected orders for the handoff team. Track courier travel separately so kitchen prep and delivery delays can be measured independently. |

Use server timestamps and persist acknowledgement so timers and alerts survive refreshes and reconnects. Save the original customer promise alongside the current ETA. When staff extend an ETA, record a reason such as backlog, remake, missing item, or courier delay and notify the guest. Offer manager-approved credits or refunds according to branch policy, with amounts, approvals, and provider confirmation recorded on the order.

## Build plan and acceptance criteria

1. **Richmond Hill pickup pilot.** Build staff sign-in, the branch queue, acceptance alerts, the kitchen display, status updates, and cancellation and refund handling. Verify that one verified payment creates one ticket, that failed capture never sends food to the kitchen, and that a reconnect restores the current queue.
2. **Multi-location operations.** Add the all-location overview, branch permissions, and per-location timer and capacity settings. Test two locations operating simultaneously. Verify that a branch manager cannot see or update another branch’s orders. Keep cuisine labels for menu browsing and route kitchen items to stations such as tandoor, wok, and drinks.
3. **Delivery and service recovery.** Add dispatch, courier status, stale-update alerts, and a manager review queue for delay compensation. Test late and duplicate events, delivery failures, and duplicate refund attempts. Verify that guests can see the latest status from their private tracking link.
4. **Reporting and policy automation.** Report acceptance time, median and 90th-percentile prep time, on-time handoff, cancellation rate, and compensation cost by location and service mode. Automate compensation only after reviewing pilot outcomes and approving thresholds and limits.

Before the pilot, assign an on-duty manager for missed orders, agree who can approve refunds, and confirm how the selected payment integration maps every order to its location and merchant.
