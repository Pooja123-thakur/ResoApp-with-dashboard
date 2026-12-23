/* Language switcher for the guest website and checkout (blueprint 15.4).
   Translates the site's own buttons, menus and headings. Dish names and descriptions stay as the restaurant wrote them
   until it adds translations in the dashboard (Menu → Multilingual Content). These are preview translations: the restaurant
   should have each language checked by a native speaker before going live. */
(() => {
  if (window.PalaceLanguage) return;
  const LANGS = [['en', 'English'], ['hi', 'हिन्दी'], ['es', 'Español'], ['pa', 'ਪੰਜਾਬੀ'], ['fr', 'Français']];
  const KEY = 'palace-lang';
  // English text → [Hindi, Spanish, Punjabi, French]
  const T = {
    'Explore Menu': ['मेन्यू देखें', 'Ver el menú', 'ਮੀਨੂ ਦੇਖੋ', 'Voir le menu'],
    'Menu': ['मेन्यू', 'Menú', 'ਮੀਨੂ', 'Menu'],
    'View full menu': ['पूरा मेन्यू देखें', 'Ver el menú completo', 'ਪੂਰਾ ਮੀਨੂ ਦੇਖੋ', 'Voir tout le menu'],
    'View Full Menu': ['पूरा मेन्यू देखें', 'Ver el menú completo', 'ਪੂਰਾ ਮੀਨੂ ਦੇਖੋ', 'Voir tout le menu'],
    'Open the full menu': ['पूरा मेन्यू खोलें', 'Abrir el menú completo', 'ਪੂਰਾ ਮੀਨੂ ਖੋਲ੍ਹੋ', 'Ouvrir tout le menu'],
    'Search the menu': ['मेन्यू में खोजें', 'Buscar en el menú', 'ਮੀਨੂ ਵਿੱਚ ਖੋਜੋ', 'Rechercher dans le menu'],
    'Filters': ['फ़िल्टर', 'Filtros', 'ਫ਼ਿਲਟਰ', 'Filtres'],
    'Reserve a table': ['टेबल बुक करें', 'Reservar una mesa', 'ਟੇਬਲ ਬੁੱਕ ਕਰੋ', 'Réserver une table'],
    'Reserve a Table': ['टेबल बुक करें', 'Reservar una mesa', 'ਟੇਬਲ ਬੁੱਕ ਕਰੋ', 'Réserver une table'],
    'Book a table': ['टेबल बुक करें', 'Reservar mesa', 'ਟੇਬਲ ਬੁੱਕ ਕਰੋ', 'Réserver une table'],
    'Reserve': ['बुक करें', 'Reservar', 'ਬੁੱਕ ਕਰੋ', 'Réserver'],
    'Reservations': ['आरक्षण', 'Reservas', 'ਰਿਜ਼ਰਵੇਸ਼ਨ', 'Réservations'],
    'Order': ['ऑर्डर', 'Pedir', 'ਆਰਡਰ', 'Commander'],
    'Order food': ['खाना ऑर्डर करें', 'Pedir comida', 'ਖਾਣਾ ਆਰਡਰ ਕਰੋ', 'Commander à manger'],
    'Order online': ['ऑनलाइन ऑर्डर करें', 'Pedir en línea', 'ਆਨਲਾਈਨ ਆਰਡਰ ਕਰੋ', 'Commander en ligne'],
    'Add to order': ['ऑर्डर में जोड़ें', 'Añadir al pedido', 'ਆਰਡਰ ਵਿੱਚ ਜੋੜੋ', 'Ajouter à la commande'],
    'How would you like to order?': ['आप कैसे ऑर्डर करना चाहेंगे?', '¿Cómo quieres pedir?', 'ਤੁਸੀਂ ਕਿਵੇਂ ਆਰਡਰ ਕਰਨਾ ਚਾਹੋਗੇ?', 'Comment souhaitez-vous commander ?'],
    'Continue': ['जारी रखें', 'Continuar', 'ਜਾਰੀ ਰੱਖੋ', 'Continuer'],
    'Back': ['वापस', 'Atrás', 'ਵਾਪਸ', 'Retour'],
    'Dine': ['भोजन', 'Comer aquí', 'ਖਾਣਾ', 'Dîner'],
    'Celebrate': ['जश्न मनाएँ', 'Celebrar', 'ਜਸ਼ਨ ਮਨਾਓ', 'Célébrer'],
    'Plan an event': ['कार्यक्रम की योजना बनाएँ', 'Planear un evento', 'ਸਮਾਗਮ ਦੀ ਯੋਜਨਾ ਬਣਾਓ', 'Organiser un événement'],
    'Banquets & Events': ['बैंक्वेट और कार्यक्रम', 'Banquetes y eventos', 'ਬੈਂਕੁਇਟ ਅਤੇ ਸਮਾਗਮ', 'Banquets et événements'],
    'Catering': ['केटरिंग', 'Catering', 'ਕੇਟਰਿੰਗ', 'Traiteur'],
    'Offers & events': ['ऑफ़र और कार्यक्रम', 'Ofertas y eventos', 'ਆਫ਼ਰ ਅਤੇ ਸਮਾਗਮ', 'Offres et événements'],
    'Offers & Events': ['ऑफ़र और कार्यक्रम', 'Ofertas y eventos', 'ਆਫ਼ਰ ਅਤੇ ਸਮਾਗਮ', 'Offres et événements'],
    'Offers & gifts': ['ऑफ़र और उपहार', 'Ofertas y regalos', 'ਆਫ਼ਰ ਅਤੇ ਤੋਹਫ਼ੇ', 'Offres et cadeaux'],
    'Offers': ['ऑफ़र', 'Ofertas', 'ਆਫ਼ਰ', 'Offres'],
    'Events': ['कार्यक्रम', 'Eventos', 'ਸਮਾਗਮ', 'Événements'],
    'Rewards': ['रिवॉर्ड्स', 'Recompensas', 'ਇਨਾਮ', 'Récompenses'],
    'Gift Cards': ['गिफ़्ट कार्ड', 'Tarjetas de regalo', 'ਗਿਫ਼ਟ ਕਾਰਡ', 'Cartes cadeaux'],
    'Today’s Specials': ['आज के स्पेशल', 'Especiales de hoy', 'ਅੱਜ ਦੇ ਸਪੈਸ਼ਲ', 'Plats du jour'],
    'Today’s specials': ['आज के स्पेशल', 'Especiales de hoy', 'ਅੱਜ ਦੇ ਸਪੈਸ਼ਲ', 'Plats du jour'],
    'Offers & festivals': ['ऑफ़र और त्योहार', 'Ofertas y festividades', 'ਆਫ਼ਰ ਅਤੇ ਤਿਉਹਾਰ', 'Offres et fêtes'],
    'Coming up': ['जल्द आ रहा है', 'Próximamente', 'ਜਲਦੀ ਆ ਰਿਹਾ ਹੈ', 'À venir'],
    'On now': ['अभी चल रहा है', 'Ahora', 'ਹੁਣ ਚੱਲ ਰਿਹਾ ਹੈ', 'En ce moment'],
    'All offers': ['सभी ऑफ़र', 'Todas las ofertas', 'ਸਾਰੇ ਆਫ਼ਰ', 'Toutes les offres'],
    'Add to my calendar': ['मेरे कैलेंडर में जोड़ें', 'Añadir a mi calendario', 'ਮੇਰੇ ਕੈਲੰਡਰ ਵਿੱਚ ਜੋੜੋ', 'Ajouter à mon agenda'],
    'Visit': ['हमसे मिलें', 'Visítanos', 'ਸਾਨੂੰ ਮਿਲੋ', 'Nous rendre visite'],
    'Visit us': ['हमसे मिलें', 'Visítanos', 'ਸਾਨੂੰ ਮਿਲੋ', 'Nous rendre visite'],
    'Contact us': ['संपर्क करें', 'Contáctanos', 'ਸੰਪਰਕ ਕਰੋ', 'Nous contacter'],
    'Find a location': ['स्थान खोजें', 'Buscar un local', 'ਸਥਾਨ ਲੱਭੋ', 'Trouver un restaurant'],
    'Our locations': ['हमारे स्थान', 'Nuestros locales', 'ਸਾਡੇ ਸਥਾਨ', 'Nos restaurants'],
    'View all locations': ['सभी स्थान देखें', 'Ver todos los locales', 'ਸਾਰੇ ਸਥਾਨ ਦੇਖੋ', 'Voir tous les restaurants'],
    'Get directions': ['रास्ता देखें', 'Cómo llegar', 'ਰਸਤਾ ਦੇਖੋ', 'Itinéraire'],
    'Our story': ['हमारी कहानी', 'Nuestra historia', 'ਸਾਡੀ ਕਹਾਣੀ', 'Notre histoire'],
    'Careers': ['नौकरियाँ', 'Empleo', 'ਨੌਕਰੀਆਂ', 'Carrières'],
    'Restaurant help': ['सहायता', 'Ayuda', 'ਮਦਦ', 'Aide'],
    'Help': ['सहायता', 'Ayuda', 'ਮਦਦ', 'Aide'],
    'Home': ['होम', 'Inicio', 'ਹੋਮ', 'Accueil'],
    'Closed now': ['अभी बंद है', 'Cerrado ahora', 'ਹੁਣ ਬੰਦ ਹੈ', 'Fermé actuellement'],
    'Open now': ['अभी खुला है', 'Abierto ahora', 'ਹੁਣ ਖੁੱਲ੍ਹਾ ਹੈ', 'Ouvert'],
    'Sign In / Join': ['साइन इन / जुड़ें', 'Iniciar sesión / Unirse', 'ਸਾਈਨ ਇਨ / ਜੁੜੋ', 'Connexion / Inscription'],
    'My Profile': ['मेरी प्रोफ़ाइल', 'Mi perfil', 'ਮੇਰੀ ਪ੍ਰੋਫ਼ਾਈਲ', 'Mon profil'],
    'My Orders': ['मेरे ऑर्डर', 'Mis pedidos', 'ਮੇਰੇ ਆਰਡਰ', 'Mes commandes'],
    'Track Order': ['ऑर्डर ट्रैक करें', 'Seguir pedido', 'ਆਰਡਰ ਟ੍ਰੈਕ ਕਰੋ', 'Suivre la commande'],
    'Saved Addresses': ['सहेजे गए पते', 'Direcciones guardadas', 'ਸੰਭਾਲੇ ਪਤੇ', 'Adresses enregistrées'],
    'Favorites': ['पसंदीदा', 'Favoritos', 'ਮਨਪਸੰਦ', 'Favoris'],
    'Notifications & privacy': ['सूचनाएँ और गोपनीयता', 'Notificaciones y privacidad', 'ਸੂਚਨਾਵਾਂ ਅਤੇ ਪਰਦੇਦਾਰੀ', 'Notifications et confidentialité'],
    'Sign Out': ['साइन आउट', 'Cerrar sesión', 'ਸਾਈਨ ਆਉਟ', 'Déconnexion'],
    'Sign up': ['साइन अप करें', 'Suscribirse', 'ਸਾਈਨ ਅੱਪ ਕਰੋ', 'S’inscrire'],
    'Your Order': ['आपका ऑर्डर', 'Tu pedido', 'ਤੁਹਾਡਾ ਆਰਡਰ', 'Votre commande'],
    'Your bag': ['आपका बैग', 'Tu bolsa', 'ਤੁਹਾਡਾ ਬੈਗ', 'Votre panier'],
    'Review your bag': ['अपना बैग देखें', 'Revisa tu bolsa', 'ਆਪਣਾ ਬੈਗ ਦੇਖੋ', 'Vérifiez votre panier'],
    'Your details': ['आपकी जानकारी', 'Tus datos', 'ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ', 'Vos coordonnées'],
    'Payment': ['भुगतान', 'Pago', 'ਭੁਗਤਾਨ', 'Paiement'],
    'Review and pay': ['जाँचें और भुगतान करें', 'Revisa y paga', 'ਜਾਂਚੋ ਅਤੇ ਭੁਗਤਾਨ ਕਰੋ', 'Vérifier et payer'],
    'Order type': ['ऑर्डर का प्रकार', 'Tipo de pedido', 'ਆਰਡਰ ਦੀ ਕਿਸਮ', 'Type de commande'],
    'How would you like your order?': ['आप अपना ऑर्डर कैसे लेना चाहेंगे?', '¿Cómo quieres recibir tu pedido?', 'ਤੁਸੀਂ ਆਪਣਾ ਆਰਡਰ ਕਿਵੇਂ ਲੈਣਾ ਚਾਹੋਗੇ?', 'Comment souhaitez-vous recevoir votre commande ?'],
    'Pickup': ['पिकअप', 'Recoger', 'ਪਿਕਅੱਪ', 'À emporter'],
    'Curbside': ['कर्बसाइड', 'Recogida en el auto', 'ਕਰਬਸਾਈਡ', 'Retrait en voiture'],
    'Delivery': ['डिलीवरी', 'Entrega a domicilio', 'ਡਿਲੀਵਰੀ', 'Livraison'],
    'As soon as possible': ['जितनी जल्दी हो सके', 'Lo antes posible', 'ਜਿੰਨੀ ਜਲਦੀ ਹੋ ਸਕੇ', 'Dès que possible'],
    'Schedule for later': ['बाद के लिए तय करें', 'Programar para más tarde', 'ਬਾਅਦ ਲਈ ਤੈਅ ਕਰੋ', 'Programmer pour plus tard'],
    'Add a tip': ['टिप जोड़ें', 'Añadir propina', 'ਟਿਪ ਜੋੜੋ', 'Ajouter un pourboire'],
    'Promo code': ['प्रोमो कोड', 'Código promocional', 'ਪ੍ਰੋਮੋ ਕੋਡ', 'Code promo'],
    'Track my order': ['मेरा ऑर्डर ट्रैक करें', 'Seguir mi pedido', 'ਮੇਰਾ ਆਰਡਰ ਟ੍ਰੈਕ ਕਰੋ', 'Suivre ma commande'],
    'Call': ['कॉल करें', 'Llamar', 'ਕਾਲ ਕਰੋ', 'Appeler'],
    'Directions': ['रास्ता', 'Cómo llegar', 'ਰਸਤਾ', 'Itinéraire'],
    'Signatures': ['ख़ास व्यंजन', 'Especialidades', 'ਖ਼ਾਸ ਪਕਵਾਨ', 'Spécialités'],
    'Banquets': ['बैंक्वेट', 'Banquetes', 'ਬੈਂਕੁਇਟ', 'Banquets'],
    'See what’s in it': ['इसमें क्या है देखें', 'Ver qué incluye', 'ਇਸ ਵਿੱਚ ਕੀ ਹੈ ਦੇਖੋ', 'Voir le contenu'],
    'Scan menu': ['मेन्यू स्कैन करें', 'Escanear menú', 'ਮੀਨੂ ਸਕੈਨ ਕਰੋ', 'Scanner le menu'],
    'Staff sign-in': ['स्टाफ़ साइन इन', 'Acceso del personal', 'ਸਟਾਫ਼ ਸਾਈਨ ਇਨ', 'Connexion du personnel']
  };
  const index = { hi: 0, es: 1, pa: 2, fr: 3 };
  const original = new WeakMap();
  const SKIP = 'script,style,textarea,input,select,option,code,[data-no-translate],.lang-pick';
  let lang = 'en';
  try { const saved = localStorage.getItem(KEY); if (LANGS.some(([id]) => id === saved)) lang = saved; } catch { /* English. */ }
  let busy = false;

  function translate(root = document.body) {
    if (!root) return;
    busy = true;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest(SKIP)) continue;
      const source = original.get(node) ?? node.nodeValue;
      const key = source.trim();
      if (!key || !T[key]) continue;
      original.set(node, source);
      const next = lang === 'en' ? source : source.replace(key, T[key][index[lang]]);
      if (node.nodeValue !== next) node.nodeValue = next;
    }
    busy = false;
  }
  const picker = place => `<label class="lang-pick lang-${place}" data-no-translate><span>Language</span><select data-lang-pick aria-label="Language · भाषा · Idioma · ਭਾਸ਼ਾ · Langue">${LANGS.map(([id, name]) => `<option value="${id}"${id === lang ? ' selected' : ''} lang="${id}">${name}</option>`).join('')}</select><small>${lang === 'en' ? '' : 'Dish names stay in English for now.'}</small></label>`;
  function mount() {
    document.querySelectorAll('.site-menu').forEach(menu => { if (!menu.querySelector('.lang-pick')) menu.insertAdjacentHTML('beforeend', picker('drawer')); });
    const foot = document.querySelector('footer.fo, footer.of-foot, footer');
    if (foot && !foot.querySelector('.lang-pick')) foot.insertAdjacentHTML('beforeend', `<div class="lang-foot">${picker('footer')}</div>`);
  }
  function set(next) {
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch { /* This page only. */ }
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang-pick]').forEach(select => { select.value = lang; select.parentElement.querySelector('small').textContent = lang === 'en' ? '' : 'Dish names stay in English for now.'; });
    translate();
  }
  const style = document.createElement('style');
  style.textContent = `.lang-pick{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:14px 0 4px;font-size:14px}
.lang-pick select{font:inherit;padding:6px 28px 6px 10px;border-radius:var(--control-radius,8px);border:1px solid color-mix(in srgb,currentColor 40%,transparent);background:transparent;color:inherit;cursor:pointer}
.lang-pick option{color:#1d1d1d;background:#fff}.lang-pick small{width:100%;opacity:.8}.lang-pick small:empty{display:none}
.site-menu .lang-pick{padding:0 var(--drawer-gutter,18px)}.lang-foot{display:flex;justify-content:center;padding:4px 16px 18px}`;
  document.head.append(style);
  document.addEventListener('change', event => { if (event.target.matches('[data-lang-pick]')) set(event.target.value); });
  let queued = false;
  const observer = new MutationObserver(() => {
    if (busy || queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mount(); if (lang !== 'en') translate(); });
  });
  const start = () => {
    document.documentElement.lang = lang;
    mount();
    if (lang !== 'en') translate();
    observer.observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.PalaceLanguage = { set, get: () => lang, languages: LANGS };
})();
