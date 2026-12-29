# Royal India Palace · Website coverage audit
27 December 2026 · [Live sitemap](https://royalindiany.com/sitemap.xml) · [Item, text and link evidence](live-audit.xlsx)

**Partial coverage.** Food names and listed prices reconcile. Confirm bar pricing and how orders and inquiries reach staff before using the local site for sales.

## Highest priority

1. [Ballroom](https://royalindiany.com/ballroom-packages) lists four hours per guest at $20 for beer or $25 for open bar, plus an optional $5 premium bottle upgrade. It also states a two-hour minimum without giving a shorter-duration price. Local rates are $10, $15 and $25 per person **per hour**. For 100 people over four hours the local premium tier computes $6,000 versus $2,500 for live open bar, before extras. The selections differ too. Confirm the rate and contents together. Check restaurant-event-catalog.js lines 94–99, restaurant-event-cart.js line 94, restaurant-event-ui.js, restaurant-plans.js, restaurant-services.js and royal-drawer.js.
   - The live beer list has six brands. Local adds wine. Reconcile all nine open-bar labels, especially Ketel One, Bacardi, Espolòn, Johnnie Walker Black and Baileys. The live upgrade has six labels. Local Royal names only Grey Goose and Woodford Reserve as additions, leaving Don Julio, Patrón, Hennessy and Casamigos outside that description.
   - Furniture, linens, place settings, buffet equipment, soda, ice, setup and cleanup are represented. The live page asks guests to discuss wait, bar and buffet staff during the tour. The drawer lists them as included. Confirm staffing charges.
2. [Online ordering](https://royalindiapalace.cloveronline.com/) is the live homepage destination. Local restaurant-bag.js routes to order-flow.html without a configured Clover URL. Confirm the intended provider and receipt by the kitchen. A local checkout alone cannot establish fulfillment.
3. **Inquiries** in royal-drawer.js lines 145–158 compose an email. The customer must send it. The drawer requires only name and phone and lacks a dedicated email field. There are also external links and separate planners. Verify each entry point before relying on lead capture.

## Menu reconciliation

- [Food](https://royalindiany.com/food-menu) has 65 item blocks. Expanding four groups to 24 curry choices yields 85 entries. All 85 are in assets/js/shared/restaurant-data.js. All 84 stated prices agree including the shared $14 vegetarian price. Six wings have no published price in either source. Confirm before enabling purchase. The chicken noodle option is mentioned but lacks a dedicated price and catalog entry. Four portion labels drop “pc” while retaining counts.
- [Drinks](https://royalindiany.com/drink-menu) has 27 entries. All six nonalcoholic prices agree. The local site links to the live menu but 21 drinks are absent from the local catalog and four-page menu PDF. Confirm whether to show them as dine-in only.
  - $7 beer — Corona, Taj Mahal, Stella Artois, Modelo, Heineken.
  - $8 wine — Pinot Grigio, Chardonnay, Moscato, Rosé, Cabernet Sauvignon, Merlot.
  - $12 spirits — Jameson, Tito’s, Grey Goose, Jose Cuervo, Jack Daniels.
  - $15 spirits — Hennessy, Casamigos, Teremana, Black Label, Chivas.
- All 91 local names appear in the PDF after portion normalization. Of 78 food descriptions supplied live, 44 local description fields are empty and 34 differ. Seven breads lack live descriptions. Ingredient arrays sometimes preserve omitted details. For example Gajar Halwa lists milk and nuts in local ingredients but omits both from the short description and PDF description. Preserve those details. Verify recipes independently.
- In the workbook filter Menu by price result or copy result. The last column lists missing word occurrences ignoring case and punctuation. Rephrasing can retain meaning.

## Services and other pages

- [Event space](https://royalindiany.com/event-space) matches Galaxy 200, Skylark 200, Cellar 100 and combined 400. Venue features, catering, décor and outside food are represented. The live form requires date, type, 1–400 guests, space, name, phone and email. The drawer lacks matching validation, alternate date, separate catering and bar choices, referral source, contact preference and callback time. Local hall rental amounts and bundled prices need owner confirmation.
- [Private parties](https://royalindiany.com/party) uses a [separate form](https://tmt.spotapps.co/private-parties?spot_id=792595) for 20–300 guests. The drawer lacks that dedicated route, time, duration, company, full occasion list and referral choices. The live homepage mentions up to 500 guests. Resolve these three limits by booking type before advertising capacity.
- [Catering](https://royalindiany.com/catering) and its [form](https://tmt.spotapps.co/catering?spot_id=792595) support the local half-pan 20–35 and full-pan 60+ figures. The live selector allows 25–200 guests, pickup only, with pricing by inquiry. Local FAQ offers delivery and ZIP-based pricing. Verify delivery, tray prices and the $600 holiday offer. The drawer also lacks the widget’s time, company, service type, referral and full occasion choices. Both hosted inquiry forms include optional marketing consent and terms links. Preserve those choices if collecting marketing preferences locally.
- [Décor vendors](https://royalindiany.com/menus) is linked as a package source in restaurant-services.js lines 101–114. It now lists five vendors. Local package claims about lighting, throne chairs, backdrops and florals need separate support. Add the directory and links if desired.
  - POParazzi Balloons · arches · poparazziballoons.com · 347-204-5252
  - Magical Events Decorations · event décor · @magicaleventsdecorations
  - TLC Entertainment & Event Group · DJ, LED robot and hora loca · Adrian · tlcdjs.com · @tlcent · 516-414-0914
  - Blue Elephant Decor · mandaps · blueelephantdecors.com · @blueelephantdecor · 516-675-7244
  - DJ Krish Entertainment · DJ and lighting · djkrish.com · @djkrishny · 917-400-7761
- [Events](https://royalindiany.com/events) lists six dates. Five match through March 8. Add St. Patrick’s Day, Wednesday March 17, 2027, 11 AM–11 PM. Christmas 2026 remains in both local lists and the announcement data. Check expiry in restaurant-data.js and royal-drawer.js. The drawer lacks the live invitations, month filter and pinboard, agenda and calendar views.
- [Accessibility](https://royalindiany.com/accessibility-page-01) has no equivalent statement found in the scanned storefront. Include the AA target, third-party limitations, feedback email, two-business-day response goal and phone assistance during opening hours if approved. This audit does not assess WCAG compliance.
- [Homepage](https://royalindiany.com/) matches address, daily 11:30 AM–11 PM hours, phone, email, telephone reservation, Instagram, Facebook and family history highlights. Google points to a Maps search locally instead of the live review destination. The story, promotions, hiring and reservation copy are condensed. Y. David and Mya G reviews are shortened in the drawer. The local newsletter link targets the live map section. Verify signup visibility and confirmation. Gallery image identity and rotating promotions remain unverified.
- [Jobs](https://tmt.spotapps.co/job-listings?spot_id=792595) is linked locally. The hosted application asks for experience and supports an optional cover letter and résumé. Its heading and introduction describe ballroom rentals. Correct that in the hosted service.

## Scope and interpretation

All ten sitemap pages and three public form documents returned HTTP 200. The workbook records HTML text nodes including repeated navigation, hidden templates and calendar entries, selected metadata, image alt text, accessibility labels, links and form targets. Page text and destination matches are literal searches across index.html, restaurant.html, final-pages.html and website/shared JavaScript. A hit may occur in unused code. A review flag may reflect formatting, dynamic composition or an equivalent route. Sequence numbers reflect HTML order. Menu results use evaluated local catalog data and extracted PDF text. No visual browser walkthrough, image OCR, logged-in flows, Clover inventory comparison, form submissions, payment or live delivery tests were performed. Dynamic and image-only words may be missing. No application files were changed.
