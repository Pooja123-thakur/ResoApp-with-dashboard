/* My Palace members on the dashboard: the rewards and gift cards guests see in My Palace, for the team.
   My Palace (website-guest-dashboard.js) keeps a summary of each signed-in member under palace-guest-summary.
   Loyalty & rewards, Gift cards and Counter redemption read it here. When the counter redeems a member's reward or
   takes money off a gift card, it is written to palace-counter-use, and My Palace takes it off the same reward or card.
   PREVIEW: both sides share this browser's storage. A server keeps one customer record later, in the same shape. */
(() => {
  const SUMMARY = 'palace-guest-summary', USE = 'palace-counter-use';
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* This visit only. */ } };
  const digits = value => String(value || '').replace(/\D/g, '');
  const use = () => { const kept = read(USE, {}); return { rewards: kept.rewards || {}, cards: kept.cards || {} }; };
  // A member with the counter's own use applied: redeemed rewards are gone, card balances are lower.
  function withUse(member) {
    const used = use();
    const ready = (member.rewards?.ready || []).filter(item => !used.rewards[item.id]);
    const counter = Object.values(used.rewards).filter(line => line.member === member.key).reduce((sum, line) => sum + line.amount, 0);
    const cards = (member.cards || []).map(card => { const spent = (used.cards[card.id] || []).reduce((sum, line) => sum + line.amount, 0); return { ...card, balance: Math.max(0, card.balance - spent) }; });
    return { ...member, rewards: { ...member.rewards, ready, used: (member.rewards?.used || 0) + counter }, cards };
  }
  const list = () => Object.entries(read(SUMMARY, {})).map(([key, member]) => withUse({ key, ...member })).sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
  // Find by member number, phone or email (what a guest reads out or shows at the counter).
  function find(code) {
    const text = String(code || '').trim().toLowerCase(), number = digits(code);
    if (!text) return null;
    return list().find(member => member.email && member.email.toLowerCase() === text || number.length >= 7 && (digits(member.member) === number || digits(member.phone).slice(-10) === number.slice(-10))) || null;
  }
  function redeemReward(member, id, by) {
    const kept = use(), reward = member.rewards.ready.find(item => item.id === id);
    if (!reward || kept.rewards[id]) return null;
    kept.rewards[id] = { amount: reward.amount, date: new Date().toISOString().slice(0, 10), by, member: member.key };
    write(USE, kept);
    return reward;
  }
  function chargeCard(member, id, amount, by) {
    const kept = use(), card = member.cards.find(item => item.id === id);
    if (!card || amount <= 0 || amount > card.balance) return null;
    (kept.cards[id] ||= []).push({ amount, date: new Date().toISOString().slice(0, 10), by, member: member.key });
    write(USE, kept);
    return { ...card, balance: card.balance - amount };
  }
  /* The panels the dashboard pages show (OwnerSuite helpers). */
  const S = () => window.OwnerSuite;
  const cash = cents => S().env().money(Math.round(cents || 0));
  const none = 'No guest has signed in to My Palace in this browser yet. Open the website, sign in (the sample account works) and their rewards and gift cards appear here.';
  function rewardsPanel({ limit = 6 } = {}) {
    const { panel, table, esc, pill, empty, link } = S(), members = list();
    return panel('My Palace members (' + members.length + ')', members.length ? table(['Member', 'Member no.', 'Toward next reward', 'Rewards ready', 'Saved so far', 'Gift cards'], members.map(m => ({ id: m.key, cells: [
      `<b>${esc(m.name)}</b><small class="es-sub">${esc(m.email || m.phone)}</small>`, esc(m.member), `${cash(m.rewards.counted)} <small class="es-sub">of ${cash(m.rewards.spend)}</small>`,
      m.rewards.ready.length ? pill(m.rewards.ready.length + ' × ' + cash(m.rewards.ready[0].amount) + ' off', 'green') : '<span class="adm-muted">None yet</span>', cash(m.rewards.used),
      m.cards.length ? cash(m.cards.reduce((sum, card) => sum + card.balance, 0)) + ` <small class="es-sub">${m.cards.length} ${m.cards.length === 1 ? 'card' : 'cards'}</small>` : '—'] })), { limit }) : empty(none),
      link(S().locationUrl('redeem'), 'Counter redemption'));
  }
  function cardsPanel({ limit = 6 } = {}) {
    const { panel, table, esc, empty } = S(), members = list();
    const cards = members.flatMap(m => m.cards.map(card => ({ ...card, owner: m })));
    const sent = members.flatMap(m => (m.sent || []).map(item => ({ ...item, owner: m })));
    return panel('Gift cards in My Palace (' + cards.length + ')', cards.length ? table(['Card', 'Held by', 'Value', 'Balance', 'From', 'Added'], cards.map(card => ({ id: card.id, cells: [
      '•••• ' + esc(card.last4), `<b>${esc(card.owner.name)}</b><small class="es-sub">${esc(card.owner.member)}</small>`, cash(card.amount), `<b>${cash(card.balance)}</b>`, esc(card.from || '—'), esc(card.added || '')] })), { limit }) : empty(none)) +
      (sent.length ? panel('Gift cards members sent', table(['Date', 'From', 'To', 'Amount', 'Status'], sent.map((item, i) => ({ id: 'sent' + i, cells: [esc(item.date), esc(item.owner.name), esc(item.to), cash(item.amount), esc(item.status)] })), { limit: 4 })) : '');
  }
  window.PalaceMembers = { SUMMARY, USE, list, find, redeemReward, chargeCard, rewardsPanel, cardsPanel, cash };
})();
