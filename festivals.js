/* The festivals Royal India Palace celebrates in Queens: the Indian festivals its guests keep, and the American holidays
   when New York eats out. One list for the website (festival calendar, festival colors) and the owner dashboard
   (festival planner, the overview card and the assistant).

   date / end    the day, or the first and last day (YYYY-MM-DD, New York time)
   kind          'india' or 'usa'
   look          a website color set (website-looks.js) for the festival's own card, and for the whole site only when the
                 owner turns festival colors on in the Website Builder (off by default: the site keeps its house colors)
   decor         'snow': gentle gold and silver snowflakes from `lead` days before until `end` (Christmas, New Year)
   expected      true where the date waits on the moon (Eid). The site says "expected".
   check         true where calendars disagree by a day or more; the dashboard asks the owner to confirm it
   plan          for the owner: what usually changes that week, and what to get ready. Numbers are planning
                 guides from typical Indian restaurants in the US, not this restaurant's own history.

   Lunar dates for 2027 checked against several published Hindu and Islamic calendars (December 2026). */
window.PalaceFestivals = (() => {
  const menu = 'index.html#menu-book', reserve = 'restaurant.html?view=reservations', cater = 'restaurant.html?view=catering',
    halls = 'restaurant.html?view=banquets', gifts = 'restaurant.html?view=gift-cards';
  const list = [
    { id: 'christmas-2026', name: 'Christmas', date: '2026-12-24', end: '2026-12-25', kind: 'usa', look: 'emerald', decor: 'snow', lead: 14,
      greet: 'Merry Christmas from the Palace', line: 'Open Christmas Eve and Christmas Day. A family feast for the table, and tandoori platters to share.',
      cta: ['Book a Christmas table', reserve], plan: { lift: 'Dinner covers often up 25–40%', prep: ['Double tandoori platters and biryani', 'Gift cards at the counter'], staff: 'Add 2 servers and 1 runner for dinner', promo: 'Holiday family feast email' } },
    { id: 'new-year-2027', name: 'New Year’s Eve', date: '2026-12-31', end: '2027-01-01', kind: 'usa', look: 'navy', decor: 'snow', lead: 5,
      greet: 'Ring in 2027 at the Palace', line: 'A late dinner and a toast at midnight. Book a table, or the hall for your own party.',
      cta: ['Reserve for New Year’s Eve', reserve], plan: { lift: 'Late-night bookings sell out first', prep: ['Set a prix fixe menu', 'Hold deposits for parties of 8+'], staff: 'Full team until 1 AM', promo: 'Countdown dinner SMS to regulars' } },
    { id: 'lohri-2027', name: 'Lohri', date: '2027-01-13', kind: 'india', look: 'saffron', lead: 6,
      greet: 'Happy Lohri', line: 'The Punjabi bonfire festival. Sarson da saag, makki di roti, and gajak and rewri for the table.',
      cta: ['Order for Lohri night', menu], plan: { lift: 'Punjabi families order big for home parties', prep: ['Saag and makki roti as a special', 'Rewri and gajak boxes'], staff: 'One more on packing for takeout', promo: 'Lohri party trays post' } },
    { id: 'sankranti-2027', name: 'Makar Sankranti & Pongal', date: '2027-01-14', end: '2027-01-15', kind: 'india', look: 'saffron', lead: 3, check: true,
      greet: 'Happy Sankranti and Pongal', line: 'The harvest festival. Sweet pongal, til laddoo and a South Indian thali for the day.',
      cta: ['See the festival menu', menu], plan: { lift: 'South Indian thalis and sweets move fastest', prep: ['Sweet pongal special', 'Til laddoo by the box'], staff: 'Usual team', promo: 'Harvest thali post' } },
    { id: 'republic-day-2027', name: 'Republic Day (India)', date: '2027-01-26', kind: 'india', look: 'saffron', lead: 3,
      greet: 'Happy Republic Day', line: 'Tricolor desserts and community lunches. Book the hall for your association’s celebration.',
      cta: ['Book a community event', halls], plan: { lift: 'Community groups book lunches and halls', prep: ['Tricolor dessert special'], staff: 'Banquet team if a hall is booked', promo: 'Message community associations' } },
    { id: 'valentines-2027', name: 'Valentine’s Day', date: '2027-02-14', kind: 'usa', look: 'pomegranate', lead: 7,
      greet: 'Valentine’s dinner at the Palace', line: 'A candlelit dinner for two in the dining room, with a dessert to share.',
      cta: ['Reserve for two', reserve], plan: { lift: 'Tables for two sell out; few walk-ins', prep: ['Set a dinner-for-two menu', 'Rose kulfi or gulab jamun to share'], staff: 'Full floor team', promo: 'Dinner for two email, 10 days ahead' } },
    { id: 'eid-al-fitr-2027', name: 'Eid al-Fitr', date: '2027-03-10', kind: 'india', look: 'emerald', lead: 5, expected: true,
      greet: 'Eid Mubarak', line: 'Celebrate the end of Ramadan with biryani, kebabs and sheer khurma. Family platters to order ahead.',
      cta: ['Order Eid platters', cater], plan: { lift: 'Large family and catering orders', prep: ['Biryani and kebab platters', 'Sheer khurma special'], staff: 'Extra hands on catering prep', promo: 'Eid platters, order ahead post' } },
    { id: 'holi-2027', name: 'Holi', date: '2027-03-22', kind: 'india', look: 'bougainvillea', lead: 7,
      greet: 'Happy Holi', line: 'The festival of colors. Thandai, gujiya and chaat, and our hall for your Holi party.',
      cta: ['Plan a Holi party', halls], plan: { lift: 'Chaat, thandai and sweets; weekend parties', prep: ['Thandai and gujiya specials', 'Chaat counter for parties'], staff: 'One more on the chaat station', promo: 'Holi party package post' } },
    { id: 'vaisakhi-2027', name: 'Vaisakhi', date: '2027-04-14', kind: 'india', look: 'saffron', lead: 5,
      greet: 'Happy Vaisakhi', line: 'The Punjabi new year and harvest. Chole bhature, lassi and a Punjabi thali.',
      cta: ['See the festival menu', menu], plan: { lift: 'Punjabi thalis and lassi', prep: ['Chole bhature special', 'Extra lassi batches'], staff: 'Usual team', promo: 'Vaisakhi thali post' } },
    { id: 'mothers-day-2027', name: 'Mother’s Day', date: '2027-05-09', kind: 'usa', look: 'bougainvillea', lead: 10,
      greet: 'Treat Mom to the Palace', line: 'Brunch or dinner for the whole family, and a gift card she will use.',
      cta: ['Book a family table', reserve], plan: { lift: 'Busiest Sunday of spring', prep: ['Family feast menu', 'Gift cards at the host stand'], staff: 'Full team, both services', promo: 'Mother’s Day booking email' } },
    { id: 'eid-al-adha-2027', name: 'Eid al-Adha', date: '2027-05-16', kind: 'india', look: 'emerald', lead: 5, expected: true,
      greet: 'Eid Mubarak', line: 'Goat biryani, nihari and kebabs for the family table. Order platters ahead.',
      cta: ['Order Eid platters', cater], plan: { lift: 'Goat dishes and family platters', prep: ['Order extra goat early', 'Biryani platters'], staff: 'Extra catering prep', promo: 'Eid platters post' } },
    { id: 'memorial-day-2027', name: 'Memorial Day', date: '2027-05-31', kind: 'usa', look: 'navy', lead: 4,
      greet: 'Memorial Day cookouts, Palace style', line: 'Tandoori platters and kebabs for your long-weekend cookout.',
      cta: ['Order party trays', cater], plan: { lift: 'Catering trays for the long weekend', prep: ['Tandoori and kebab trays'], staff: 'Packing station busy', promo: 'Long weekend trays email' } },
    { id: 'fathers-day-2027', name: 'Father’s Day', date: '2027-06-20', kind: 'usa', look: 'navy', lead: 7,
      greet: 'Father’s Day at the Palace', line: 'The mixed grill, a cold drink and the whole family at one table.',
      cta: ['Book a family table', reserve], plan: { lift: 'Busy Sunday dinner', prep: ['Mixed grill special'], staff: 'Full dinner team', promo: 'Father’s Day grill post' } },
    { id: 'july-4-2027', name: 'Independence Day', date: '2027-07-04', kind: 'usa', look: 'navy', lead: 6,
      greet: 'Happy Fourth of July', line: 'Party trays for the cookout and the fireworks: tandoori, kebabs, samosas and mango lassi.',
      cta: ['Order party trays', cater], plan: { lift: 'Catering up, dining room quieter', prep: ['Tray menu ready by July 1', 'Mango lassi by the gallon'], staff: 'Shift staff from floor to packing', promo: 'Fourth of July trays email' } },
    { id: 'india-day-2027', name: 'Independence Day (India)', date: '2027-08-15', kind: 'india', look: 'saffron', lead: 5,
      greet: 'Happy Independence Day, India', line: 'Parade day in New York. Tricolor sweets and a thali to celebrate.',
      cta: ['See the festival menu', menu], plan: { lift: 'India Day Parade weekend traffic', prep: ['Tricolor sweets', 'Parade-day takeout boxes'], staff: 'Busy lunch', promo: 'Parade weekend post' } },
    { id: 'raksha-bandhan-2027', name: 'Raksha Bandhan', date: '2027-08-17', kind: 'india', look: 'terracotta', lead: 5,
      greet: 'Happy Raksha Bandhan', line: 'Brothers and sisters at one table. Mithai boxes to give, and a family thali.',
      cta: ['Order mithai boxes', menu], plan: { lift: 'Sweet boxes and family dinners', prep: ['Mithai gift boxes'], staff: 'Usual team', promo: 'Rakhi sweet boxes post' } },
    { id: 'janmashtami-2027', name: 'Janmashtami', date: '2027-08-25', kind: 'india', look: 'peacock', lead: 4, check: true,
      greet: 'Happy Janmashtami', line: 'A vegetarian festival menu with makhan mishri, panjiri and kheer.',
      cta: ['See the festival menu', menu], plan: { lift: 'Vegetarian and fasting dishes', prep: ['Vegetarian festival thali', 'Kheer and panjiri'], staff: 'Usual team', promo: 'Janmashtami thali post' } },
    { id: 'ganesh-2027', name: 'Ganesh Chaturthi', date: '2027-09-04', kind: 'india', look: 'saffron', lead: 5,
      greet: 'Ganpati Bappa Morya', line: 'Modak by the box and a vegetarian festival thali for the ten days.',
      cta: ['Order modak', menu], plan: { lift: 'Modak and vegetarian orders for ten days', prep: ['Modak by the box'], staff: 'Usual team', promo: 'Modak pre-order post' } },
    { id: 'labor-day-2027', name: 'Labor Day', date: '2027-09-06', kind: 'usa', look: 'navy', lead: 4,
      greet: 'Labor Day weekend', line: 'The last cookout of summer. Party trays, ready when you are.',
      cta: ['Order party trays', cater], plan: { lift: 'Catering trays', prep: ['Tray menu'], staff: 'Packing station busy', promo: 'Long weekend trays email' } },
    { id: 'onam-2027', name: 'Onam', date: '2027-09-12', kind: 'india', look: 'emerald', lead: 5,
      greet: 'Happy Onam', line: 'A Kerala sadya on a banana leaf, with payasam to finish. Order ahead for your family.',
      cta: ['Order the Onam sadya', cater], plan: { lift: 'Pre-ordered sadya for families', prep: ['Sadya by pre-order only', 'Banana leaves ordered'], staff: 'One more cook the day before', promo: 'Sadya pre-order post' } },
    { id: 'navratri-2027', name: 'Navratri & Dussehra', date: '2027-09-30', end: '2027-10-09', kind: 'india', look: 'chili', lead: 5,
      greet: 'Happy Navratri', line: 'Nine nights of garba. A vrat-friendly menu, and our ballroom for your garba night.',
      cta: ['Book a garba night', halls], plan: { lift: 'Hall bookings for garba; fasting menu', prep: ['Vrat menu: sabudana, kuttu, no onion or garlic', 'Ballroom set for dance'], staff: 'Banquet team on weekends', promo: 'Garba night hall post' } },
    { id: 'karva-chauth-2027', name: 'Karva Chauth', date: '2027-10-18', kind: 'india', look: 'pomegranate', lead: 4,
      greet: 'Happy Karva Chauth', line: 'Break the fast at the Palace after moonrise. Tables held until late.',
      cta: ['Reserve after moonrise', reserve], plan: { lift: 'Late dinners for couples after moonrise', prep: ['Hold tables from 8 PM'], staff: 'Late dinner team', promo: 'Moonrise dinner post' } },
    { id: 'diwali-2027', name: 'Diwali', date: '2027-10-29', kind: 'india', look: 'saffron', lead: 10,
      greet: 'Happy Diwali from the Palace', line: 'The festival of lights. Diwali thalis, mithai gift boxes, and our halls for your family party.',
      cta: ['Plan your Diwali party', halls], plan: { lift: 'Biggest week of the year: catering, sweets and halls', prep: ['Mithai boxes by pre-order', 'Diwali thali', 'Corporate gift orders'], staff: 'Every hand on deck all week', promo: 'Diwali campaign 3 weeks ahead' } },
    { id: 'guru-nanak-2027', name: 'Guru Nanak Jayanti', date: '2027-11-14', kind: 'india', look: 'saffron', lead: 4, check: true,
      greet: 'Happy Gurpurab', line: 'A vegetarian langar-style thali, with kada prasad for the table.',
      cta: ['See the festival menu', menu], plan: { lift: 'Vegetarian thalis; community orders', prep: ['Vegetarian thali'], staff: 'Usual team', promo: 'Gurpurab thali post' } },
    { id: 'thanksgiving-2027', name: 'Thanksgiving', date: '2027-11-25', kind: 'usa', look: 'terracotta', lead: 10,
      greet: 'Thanksgiving with a little spice', line: 'Tandoori turkey and all the sides, to dine in or take home.',
      cta: ['Pre-order Thanksgiving', cater], plan: { lift: 'Pre-orders for home tables', prep: ['Tandoori turkey by pre-order', 'Sides by the tray'], staff: 'Packing station from 10 AM', promo: 'Thanksgiving pre-order email' } },
    { id: 'christmas-2027', name: 'Christmas', date: '2027-12-24', end: '2027-12-25', kind: 'usa', look: 'emerald', decor: 'snow', lead: 14,
      greet: 'Merry Christmas from the Palace', line: 'Open Christmas Eve and Christmas Day, with a family feast for the table.',
      cta: ['Book a Christmas table', reserve], plan: { lift: 'Dinner covers often up 25–40%', prep: ['Double tandoori platters'], staff: 'Add servers for dinner', promo: 'Holiday feast email' } },
    { id: 'new-year-2028', name: 'New Year’s Eve', date: '2027-12-31', end: '2028-01-01', kind: 'usa', look: 'navy', decor: 'snow', lead: 5,
      greet: 'Ring in 2028 at the Palace', line: 'A late dinner and a toast at midnight.', cta: ['Reserve for New Year’s Eve', reserve],
      plan: { lift: 'Late-night bookings sell out first', prep: ['Prix fixe menu'], staff: 'Full team until 1 AM', promo: 'Countdown dinner SMS' } }
  ].map(item => Object.freeze({ ...item, end: item.end || item.date }));

  const DAY = 86400000;
  // Today in New York, as YYYY-MM-DD.
  const today = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const shift = (iso, days) => new Date(Date.parse(iso + 'T12:00:00Z') + days * DAY).toISOString().slice(0, 10);
  const daysUntil = (iso, now) => Math.round((Date.parse(iso + 'T12:00:00Z') - Date.parse(today(now) + 'T12:00:00Z')) / DAY);
  // Festivals that have not ended, soonest first.
  const upcoming = (now = new Date(), kind = '') => list.filter(item => item.end >= today(now) && (!kind || item.kind === kind));
  // The festival whose colors the site wears today, if any: from `lead` days before until its last day.
  const current = (now = new Date()) => list.find(item => shift(item.date, -(item.lead ?? 7)) <= today(now) && today(now) <= item.end) || null;

  // The owner chooses in the Website Builder whether the whole site takes on festival colors. Off unless switched on:
  // the website keeps its published house colors.
  const KEY = 'royal-india-festival-looks';
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const followsFestivals = () => read(KEY) === 'on';
  const setFollows = on => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* This visit only. */ } };
  // Seasonal touches (snowfall over Christmas and New Year) leave the colors alone. On unless switched off.
  const DECOR_KEY = 'royal-india-festival-decor';
  const showsDecor = () => read(DECOR_KEY) !== 'off';
  const setDecor = on => { try { localStorage.setItem(DECOR_KEY, on ? 'on' : 'off'); } catch { /* This visit only. */ } };
  const decorFor = (now = new Date()) => (showsDecor() && list.find(item => item.decor && shift(item.date, -(item.lead ?? 7)) <= today(now) && today(now) <= item.end)?.decor) || '';
  // A guest who picks colors in the Colors panel keeps them for the visit.
  const GUEST = 'royal-india-guest-look';
  const guestChose = () => { try { return sessionStorage.getItem(GUEST) === '1'; } catch { return false; } };
  const markGuestChoice = () => { try { sessionStorage.setItem(GUEST, '1'); } catch { /* Fine. */ } };
  // The color set to wear now: the festival's, or the one passed in (the published house set).
  const lookFor = (fallback, now = new Date()) => {
    const festival = followsFestivals() && !guestChose() ? current(now) : null;
    return festival ? festival.look : fallback;
  };

  const label = (item, options = {}) => {
    const fmt = (iso, extra) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...extra }).format(new Date(iso + 'T12:00:00Z'));
    const range = item.end !== item.date ? `${fmt(item.date, options)} – ${fmt(item.end, item.end.slice(5, 7) === item.date.slice(5, 7) ? { month: undefined } : {})}` : fmt(item.date, options);
    return (item.expected ? 'Expected ' : '') + range;
  };

  return Object.freeze({ list, today, shift, daysUntil, upcoming, current, followsFestivals, setFollows, guestChose, markGuestChoice, lookFor, label, KEY, showsDecor, setDecor, decorFor, DECOR_KEY });
})();
