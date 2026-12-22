/* The website's ten light color sets: one list for the website (final.js), the owner's website builder and the
   guest checkout, so all three always wear exactly the same colors.

   deep   the strip, the footer and every highlighted card    accent  headings, links and marks
   cta    the main button, always with light words            gold    the second button, always with dark words
   blush and line, where given, are used for underlines and thin rules only, never for words.
   sun, where given, is for the one thing to notice on a dark card or bar.
   Every pair that carries words is checked in tests/final-looks.test.cjs: 4.5 to 1 or better. */
window.WebsiteLooks = Object.freeze({
  navy: { name: 'Royal Navy & Burgundy', cta: '#7a1730', hover: '#5c0f22', gold: '#c9a45c', sun: '#f2a431', deep: '#13284b', accent: '#7a1730', mark: '#755314', bg: '#faf5e9', band: '#f2e8d3', card: '#fffcf4', tint: '#f4e6c8', text: '#1a2336', ink: '#0b1526', second: '#1c3b6b', blush: '#dd8e17', line: '#a98a4c' },
  bougainvillea: { name: 'Bougainvillea', cta: '#933b5b', hover: '#742a45', gold: '#aabaae', deep: '#45192e', accent: '#86304f', mark: '#5f5730', bg: '#f9f4ea', band: '#e3d6bf', card: '#fffcf6', tint: '#f3e2e3', text: '#2e1521', ink: '#200c16', second: '#4b5f52', blush: '#b5728a', line: '#9f9679' },
  pomegranate: { name: 'Pomegranate & Gold', cta: '#9b1738', hover: '#7a0f2a', gold: '#ecc069', deep: '#520a20', accent: '#8c1436', mark: '#80520f', bg: '#f8f4ee', band: '#efe7dc', card: '#fffdfa', tint: '#f6e1e2', text: '#2b141b', ink: '#1c0610', second: '#0f5257' },
  peacock: { name: 'Peacock & Marigold', cta: '#b23a16', hover: '#8e2c0f', gold: '#f3b840', deep: '#0b3c44', accent: '#0f5763', mark: '#845200', bg: '#f4f7f3', band: '#e3ece8', card: '#fdfffd', tint: '#dcebe9', text: '#14272a', ink: '#061c20', second: '#b23a16' },
  emerald: { name: 'Emerald & Rose', cta: '#a82850', hover: '#86193b', gold: '#e2bd68', deep: '#0e3a2b', accent: '#14573f', mark: '#785818', bg: '#f5f7ef', band: '#e4ebdd', card: '#fefffa', tint: '#dfebe0', text: '#16261e', ink: '#071a12', second: '#a82850' },
  saffron: { name: 'Saffron & Aubergine', cta: '#b04a00', hover: '#8c3a00', gold: '#f7b94c', deep: '#3b1532', accent: '#6b2459', mark: '#8a5200', bg: '#fdf7ec', band: '#f7e9d0', card: '#fffdf8', tint: '#fbe6c8', text: '#2a1726', ink: '#1a0817', second: '#6b2459' },
  terracotta: { name: 'Terracotta & Olive', cta: '#a8431f', hover: '#863213', gold: '#ebc56b', deep: '#363f22', accent: '#8d3c1b', mark: '#75570f', bg: '#f9f3e8', band: '#eee5d0', card: '#fffcf5', tint: '#f3dfcb', text: '#272518', ink: '#15180b', second: '#4d5b2c' },
  indigo: { name: 'Indigo & Turmeric', cta: '#4036a0', hover: '#2f2780', gold: '#f5bd3d', deep: '#241f52', accent: '#3c3391', mark: '#805400', bg: '#f7f6fa', band: '#e9e6f3', card: '#ffffff', tint: '#e5e1f5', text: '#1c1930', ink: '#100d28', second: '#a3412a' },
  mocha: { name: 'Mocha & Copper', cta: '#98491d', hover: '#783612', gold: '#e8bb8c', deep: '#382520', accent: '#7c3f20', mark: '#805230', bg: '#f8f3ed', band: '#eee3d7', card: '#fffdfa', tint: '#f1ddcd', text: '#2a1d18', ink: '#180e0a', second: '#4c5a46' },
  chili: { name: 'Charcoal & Chili', cta: '#b8261c', hover: '#951a12', gold: '#f2c25c', deep: '#262221', accent: '#a32118', mark: '#7c5510', bg: '#f8f6f3', band: '#ebe7e1', card: '#ffffff', tint: '#f6dfda', text: '#211d1c', ink: '#120f0e', second: '#375a4b' }
});
