# Restaurant OS owner flow

[Open the owner dashboard](../owner-dashboard.html) · [Walk through ordering and fulfillment](restaurant-ordering-mockups.html?view=flow) · [Ordering implementation playbook](restaurant-ordering-jira-playbook.md)

## Operating model

The owner lands on one page with four metrics, inline notifications, nine common tasks, the Restaurant Assistant, and the full order queue. Quick actions open their forms in the same workspace. **Manage orders** and order alerts switch that workspace back to the queue, where staff can see prep, handoff, payment status, and guest tracking together.

| Owner action | Review flow | Production handoff |
| --- | --- | --- |
| Update menu | Review prices, ingredients, dietary fields, and availability. Preview a multi-item price change. | Store branch/channel overrides and versioned updates. Publish only after permission and review. Validate nutrition, allergens, and dietary claims with the restaurant before publication. |
| Manage orders | Open the order service board, accept or flag tickets, publish prep and handoff milestones, and inspect payment and notification history. | Implement the ordering Jira playbook, including location isolation, server timers, verified payments, and reconciliation. |
| Reservations | Review name, party size, time, note, and status. Change sample request status. | Check table/time capacity, prevent double booking, preserve audit history, and send confirmation or cancellation. |
| Manage events | Review banquet and catering inquiries, or draft public events and venue tours with date, guest count, contact, venue/package, budget, and menu notes. | Reuse inquiry and venue data. Add quote approval, available date checks, optional deposits, and booking confirmation. |
| Create offer | Draft the offer type, date range, price, eligibility, and terms. | Validate branch, time zone, limits, and order eligibility before publishing. |
| Edit website | Draft regular hours, a date-specific hours exception, headline, and search description. | Add preview, permissions, versioned publish and rollback. Keep the public website unchanged during review. |
| Customer reviews | Review sample guest feedback and save a reply preview. | Connect an approved review source and require explicit approval before posting. |
| Marketing | Draft a campaign with channel, audience, planned date, and copy. | Use approved channels and audiences, enforce consent and opt-out, and require review before sending or scheduling. |
| View reports | Review sample sales, orders, acceptance queue, and fulfillment modes. | Calculate metrics from branch-scoped order and payment events. Show freshness and reconciliation status. |

## Assistant and onboarding

1. **Collect inputs.** Enter a restaurant name and existing website URL, select menu PDFs or images, logo, and photos, or paste sample menu text. The review shows structured rows from pasted text and records selected filenames locally.
2. **Prepare drafts.** A production extraction service should propose a menu catalog and branded website draft. Show the original source next to each extracted value with validation. Flag missing prices, categories, ingredients, nutritional values, allergen details, and low-confidence reads for human review.
3. **Interpret a request.** The current assistant is a guided simulation with supported requests for hours, biryani prices, offers, events, and campaigns. It also directs staff to matching operational screens. A production assistant should resolve the location, exact action, dates, item set, and values. Ask for missing details before proposing a change.
4. **Review and approve.** Show affected fields and before/after values. Request an explicit approval for writes. Use staff permissions and revalidate the proposed change server-side. Keep send, publish, refund, and other sensitive actions under their own approval rules.
5. **Apply and record.** Apply only the approved action, report the result, and retain the actor, location, time, and version. Keep drafts separate from the published restaurant and expose the outcome in the relevant module.

## Build sequence

| Phase | Deliverables |
| --- | --- |
| **Digital presence** | Owner home, menu and website drafts, QR menu, source review for AI import, verified dining information, and publish controls. |
| **Direct operations** | Guest ordering, payment provider selection, tracking, reservations, staff notifications, and the owner order board. Add loyalty after order eligibility and identity are settled. |
| **Growth** | Banquet, catering, event packages, offers, reviews, marketing approvals, and branch reporting. Add marketplace listing as a separate discovery initiative. |
| **Modular rollout** | Choose modules and pricing after pilot evidence. Keep payments, delivery, and communications behind provider interfaces. Consider POS and kitchen connectors where the restaurant needs them. |

Review each owner tile, run a guest order through collection, and confirm that the assistant shows a proposed change before applying it. The prototype stores local drafts and simulates order and payment behavior. Live AI extraction, website publication, messaging, and payment require production services and approvals.
