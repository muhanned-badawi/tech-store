import { t, L, lang, setLang, getTheme, setTheme } from './i18n.js';
import { api, isDemo, cart, myOrders } from './store.js';
import {
  esc, money, round2, toast, icon, productImage, categoryIcon, badge, copyText,
  compressImage, readAsDataUrl, setCurrency, currencyObj, formatDate
} from './ui.js';

const app = document.getElementById('app');
const header = document.getElementById('header');
const footer = document.getElementById('footer');

export const shop = { settings: {}, categories: [] };

const RECEIPT_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_PDF_BYTES = 700 * 1024;

// ---------- data helpers ----------

export async function loadShopBasics() {
  const [settings, categories] = await Promise.all([api.getSettings(), api.listCategories()]);
  shop.settings = settings || {};
  shop.categories = categories.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  setCurrency(shop.settings.currency);
  document.title = `${L(shop.settings.shopName) || 'Shop'}`;
}

const catById = (id) => shop.categories.find((c) => c.id === id);

function decorate(p) {
  p._icon = catById(p.category)?.icon || 'box';
  return p;
}

async function loadProducts() {
  return (await api.listProducts()).map(decorate);
}

// Cart lines joined with live product data, so prices always come from the shop, not the browser.
async function cartLines() {
  const c = cart.get();
  const ids = Object.keys(c);
  if (!ids.length) return [];
  const products = await loadProducts();
  return ids.map((id) => {
    const p = products.find((x) => x.id === id) || null;
    const qty = c[id];
    const ok = !!p && p.stock !== 'out_of_stock';
    return { id, qty, p, ok, lineTotal: ok ? round2(p.price * qty) : 0 };
  });
}

const subtotalOf = (lines) => round2(lines.reduce((s, l) => s + l.lineTotal, 0));

function waLink(number) {
  const digits = String(number || '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : '';
}

// ---------- layout ----------

function renderHeader() {
  const name = L(shop.settings.shopName) || 'Shop';
  const theme = document.documentElement.dataset.theme;
  const q = currentParams().get('q') || '';
  const searchBox = (id) => `
    <form class="search-box" role="search" data-search-form>
      ${icon.search}
      <label class="sr-only" for="${id}">${esc(t('search'))}</label>
      <input id="${id}" type="search" name="q" value="${esc(q)}" placeholder="${esc(t('searchPlaceholder'))}" autocomplete="off">
    </form>`;
  header.innerHTML = `
    <div class="container">
      <div class="header-row">
        <a class="brand" href="#/">
          <span class="brand-mark">${icon.phone}</span>
          <span>${esc(name)}</span>
        </a>
        <div class="header-search">${searchBox('q-desktop')}</div>
        <nav class="header-actions" aria-label="${esc(t('shop'))}">
          <a class="icon-btn" href="#/orders" title="${esc(t('myOrders'))}">${icon.orders}<span class="hide-sm">${esc(t('myOrders'))}</span></a>
          <button class="icon-btn" id="lang-btn" title="${esc(t('language'))}" lang="${lang === 'ar' ? 'en' : 'ar'}">${icon.globe}<span class="hide-sm">${esc(t('switchLang'))}</span></button>
          <button class="icon-btn" id="theme-btn" title="${esc(t('theme'))}: ${esc(t(theme === 'dark' ? 'light' : 'dark'))}" aria-label="${esc(t('theme'))}">${theme === 'dark' ? icon.sun : icon.moon}</button>
          <a class="icon-btn" href="#/cart" title="${esc(t('cart'))}" aria-label="${esc(t('cart'))}">${icon.cart}<span class="cart-count" id="cart-count"></span></a>
        </nav>
      </div>
      <div class="mobile-search">${searchBox('q-mobile')}</div>
    </div>`;
  updateCartCount();
}

function renderFooter() {
  const s = shop.settings;
  const wa = waLink(s.whatsapp);
  footer.innerHTML = `
    <div class="container footer-row">
      <div>
        <strong style="color:var(--text)">${esc(L(s.shopName))}</strong>
        ${L(s.address) ? `<div>${esc(L(s.address))}</div>` : ''}
        <div>© ${new Date().getFullYear()}</div>
      </div>
      <div class="footer-links">
        ${s.phone ? `<a href="tel:${esc(s.phone)}" class="num">${esc(s.phone)}</a>` : ''}
        ${wa ? `<a href="${esc(wa)}" target="_blank" rel="noopener">${esc(t('whatsappCustomer'))}</a>` : ''}
        <a href="#/orders">${esc(t('trackOrder'))}</a>
        <a href="#/admin">${esc(t('admin'))}</a>
      </div>
    </div>`;
}

function updateCartCount() {
  const el = document.getElementById('cart-count');
  if (el) { const n = cart.count(); el.textContent = n ? String(n) : ''; }
}

header.addEventListener('click', (e) => {
  if (e.target.closest('#lang-btn')) {
    setLang(lang === 'ar' ? 'en' : 'ar');
    refreshAll();
  } else if (e.target.closest('#theme-btn')) {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    renderHeader();
  }
});

header.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-search-form]');
  if (!form) return;
  e.preventDefault();
  const q = form.q.value.trim();
  location.hash = q ? `#/?q=${encodeURIComponent(q)}` : '#/';
});

header.addEventListener('input', (e) => {
  // Live search while on the home page.
  if (e.target.name !== 'q' || currentParts().length) return;
  const q = e.target.value;
  const params = currentParams();
  if (q.trim()) params.set('q', q); else params.delete('q');
  const qs = params.toString();
  history.replaceState(null, '', `#/${qs ? '?' + qs : ''}`);
  homeState.q = q;
  renderHomeGrid();
  document.querySelectorAll('[data-search-form] input').forEach((i) => { if (i !== e.target) i.value = q; });
});

document.addEventListener('cart-changed', updateCartCount);

function refreshAll() {
  if (isDemo) document.getElementById('demo-banner').textContent = t('demoBanner');
  renderHeader();
  renderFooter();
  route();
}

// ---------- router ----------

function currentParts() { return (location.hash.slice(1).split('?')[0] || '/').split('/').filter(Boolean); }
function currentParams() { return new URLSearchParams(location.hash.split('?')[1] || ''); }

let routeToken = 0;
async function route() {
  const token = ++routeToken;
  const parts = currentParts();
  const params = currentParams();
  const [page, arg] = parts;
  const stale = () => token !== routeToken;
  document.title = L(shop.settings.shopName) || 'Shop';
  try {
    if (!page) await renderHome(params, stale);
    else if (page === 'product') await renderProduct(arg, stale);
    else if (page === 'cart') await renderCart(stale);
    else if (page === 'checkout') await renderCheckout(stale);
    else if (page === 'order') await renderOrder(arg, params, stale);
    else if (page === 'orders') await renderMyOrders(stale);
    else if (page === 'admin') {
      const admin = await import('./admin.js');
      await admin.renderAdmin(app, parts.slice(1), { stale, reloadShop: async () => { await loadShopBasics(); renderHeader(); renderFooter(); } });
    } else app.innerHTML = emptyState(icon.box, t('notFound'), '', `<a class="btn" href="#/">${esc(t('home'))}</a>`);
  } catch (err) {
    console.error(err);
    if (!stale()) app.innerHTML = emptyState(icon.x, t('errorGeneric'), '', `<button class="btn" onclick="location.reload()">${esc(t('retry'))}</button>`);
  }
}

let lastPath = '';
window.addEventListener('hashchange', () => {
  const path = currentParts().join('/');
  if (path !== lastPath) { window.scrollTo(0, 0); lastPath = path; }
  renderHeader();
  route();
});

export function loading() { app.innerHTML = '<div class="page-loading"><div class="spinner"></div></div>'; }

export function emptyState(ic, title, text = '', action = '') {
  return `<div class="container"><div class="empty">
    <div class="empty-icon">${ic}</div>
    <h2>${esc(title)}</h2>${text ? `<p class="muted">${esc(text)}</p>` : ''}${action}
  </div></div>`;
}

// ---------- home / catalog ----------

const homeState = { products: [], q: '', cat: '', sort: 'featured' };

function productCard(p) {
  const discount = p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
  const out = p.stock === 'out_of_stock';
  return `
  <article class="card product-card">
    <a class="product-media" href="#/product/${esc(p.id)}" tabindex="-1" aria-hidden="true">
      ${productImage(p)}
      ${p.stock !== 'in_stock' ? badge(p.stock) : ''}
      ${discount ? `<span class="discount num">-${discount}%</span>` : ''}
    </a>
    <div class="product-body">
      <div class="product-cat">${esc(L(catById(p.category)?.name))}</div>
      <a class="product-name" href="#/product/${esc(p.id)}" style="color:inherit">${esc(L(p.name))}</a>
      <div class="price-row">
        <span class="price">${esc(money(p.price))}</span>
        ${discount ? `<span class="old-price">${esc(money(p.comparePrice))}</span>` : ''}
      </div>
      <button class="btn btn-soft btn-sm btn-block" data-add="${esc(p.id)}" ${out ? 'disabled' : ''}>
        ${out ? esc(t('out_of_stock')) : `${icon.cart} ${esc(t('addToCart'))}`}
      </button>
    </div>
  </article>`;
}

function filterProducts() {
  const q = homeState.q.trim().toLowerCase();
  let list = homeState.products.filter((p) => {
    if (homeState.cat && p.category !== homeState.cat) return false;
    if (!q) return true;
    const hay = [p.name?.ar, p.name?.en, p.description?.ar, p.description?.en, catById(p.category)?.name?.ar, catById(p.category)?.name?.en].join(' ').toLowerCase();
    return q.split(/\s+/).every((w) => hay.includes(w));
  });
  const byName = (a, b) => L(a.name).localeCompare(L(b.name), lang);
  const stockRank = (p) => (p.stock === 'out_of_stock' ? 1 : 0);
  const sorters = {
    featured: (a, b) => stockRank(a) - stockRank(b) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || byName(a, b),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    name: byName
  };
  return list.sort(sorters[homeState.sort] || sorters.featured);
}

function renderHomeGrid() {
  const grid = document.getElementById('product-grid');
  const count = document.getElementById('result-count');
  if (!grid) return;
  const list = filterProducts();
  count.textContent = t('results', { n: list.length });
  grid.innerHTML = list.length ? list.map(productCard).join('') : `<div class="empty" style="grid-column:1/-1"><div class="empty-icon">${icon.search}</div><p>${esc(t('noResults'))}</p></div>`;
  const hero = document.getElementById('hero-area');
  if (hero) hero.hidden = !!(homeState.q.trim() || homeState.cat);
}

async function renderHome(params, stale) {
  homeState.q = params.get('q') || '';
  homeState.cat = params.get('cat') || '';
  if (!app.querySelector('#product-grid')) loading();
  const products = await loadProducts();
  if (stale()) return;
  homeState.products = products;
  const chip = (id, label, ic) => `<button class="chip ${homeState.cat === id ? 'active' : ''}" data-cat="${esc(id)}">${ic || ''}${esc(label)}</button>`;
  app.innerHTML = `
    <div class="container">
      <div id="hero-area">
        <section class="hero">
          <h1>${esc(t('heroTitle'))}</h1>
          <p>${esc(L(shop.settings.tagline))}</p>
          <a class="btn" href="#products" data-scroll>${esc(t('heroCta'))} ${icon.arrow}</a>
          <div class="hero-art">${icon.phone}</div>
        </section>
        <div class="trust">
          <div class="card trust-item">${icon.wallet}<span>${esc(t('trustPay'))}</span></div>
          <div class="card trust-item">${icon.shield}<span>${esc(t('trustVerify'))}</span></div>
          <div class="card trust-item">${icon.truck}<span>${esc(t('trustDelivery'))}</span></div>
        </div>
      </div>
      <section class="section" id="products">
        <div class="chips" role="tablist" aria-label="${esc(t('categories'))}">
          ${chip('', t('all'), icon.grid)}
          ${shop.categories.map((c) => chip(c.id, L(c.name), categoryIcon(c.icon))).join('')}
        </div>
        <div class="toolbar">
          <span class="muted small" id="result-count"></span>
          <label class="small muted" style="display:flex;align-items:center;gap:8px">${esc(t('sortBy'))}
            <select class="input" id="sort">
              ${['featured', 'priceAsc', 'priceDesc', 'name'].map((s) => `<option value="${s}" ${homeState.sort === s ? 'selected' : ''}>${esc(t('sort' + s[0].toUpperCase() + s.slice(1)))}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="products" id="product-grid"></div>
      </section>
    </div>`;
  renderHomeGrid();

  app.querySelector('.chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    homeState.cat = b.dataset.cat;
    app.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
    const p = currentParams();
    if (homeState.cat) p.set('cat', homeState.cat); else p.delete('cat');
    history.replaceState(null, '', `#/${p.toString() ? '?' + p : ''}`);
    renderHomeGrid();
  });
  app.querySelector('#sort').addEventListener('change', (e) => { homeState.sort = e.target.value; renderHomeGrid(); });
  app.querySelector('[data-scroll]').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  });
}

// Add-to-cart buttons anywhere in the storefront.
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  cart.add(b.dataset.add, 1);
  toast(t('added'));
});

// ---------- product detail ----------

function qtyControl(id, value, small = false) {
  return `<div class="qty ${small ? 'qty-sm' : ''}" data-qty="${esc(id)}">
    <button type="button" data-step="-1" aria-label="-">${icon.minus}</button>
    <input type="number" min="1" max="99" value="${value}" inputmode="numeric" aria-label="${esc(t('quantity'))}">
    <button type="button" data-step="1" aria-label="+">${icon.plus}</button>
  </div>`;
}

function bindQty(root, onChange) {
  root.querySelectorAll('[data-qty]').forEach((box) => {
    const input = box.querySelector('input');
    const setVal = (v) => {
      v = Math.max(1, Math.min(99, Math.floor(Number(v)) || 1));
      input.value = v;
      onChange?.(box.dataset.qty, v);
    };
    box.addEventListener('click', (e) => {
      const s = e.target.closest('[data-step]');
      if (s) setVal(Number(input.value) + Number(s.dataset.step));
    });
    input.addEventListener('change', () => setVal(input.value));
  });
}

async function renderProduct(id, stale) {
  loading();
  const [p, all] = await Promise.all([api.getProduct(id), loadProducts()]);
  if (stale()) return;
  if (!p || p.hidden) {
    app.innerHTML = emptyState(icon.box, t('productNotFound'), '', `<a class="btn" href="#/">${esc(t('continueShopping'))}</a>`);
    return;
  }
  decorate(p);
  document.title = `${L(p.name)} | ${L(shop.settings.shopName)}`;
  const cat = catById(p.category);
  const out = p.stock === 'out_of_stock';
  const related = all.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  app.innerHTML = `
    <div class="container">
      <nav class="breadcrumb"><a href="#/">${esc(t('home'))}</a> / ${cat ? `<a href="#/?cat=${esc(cat.id)}">${esc(L(cat.name))}</a> /` : ''} <span>${esc(L(p.name))}</span></nav>
      <div class="detail">
        <div class="card detail-media">${productImage(p)}</div>
        <div>
          ${badge(p.stock)}
          <h1 style="margin-top:10px">${esc(L(p.name))}</h1>
          <div class="detail-price">
            <span>${esc(money(p.price))}</span>
            ${p.comparePrice > p.price ? `<span class="old-price" style="font-size:1rem">${esc(money(p.comparePrice))}</span>` : ''}
          </div>
          <div class="buy-row">
            ${out ? '' : qtyControl(p.id, 1)}
            <button class="btn btn-lg" id="add-btn" ${out ? 'disabled' : ''}>${icon.cart} ${esc(out ? t('out_of_stock') : t('addToCart'))}</button>
            ${out ? '' : `<button class="btn btn-lg btn-ghost" id="buy-btn">${esc(t('buyNow'))}</button>`}
          </div>
          <div class="card card-pad">
            <h3>${esc(t('description'))}</h3>
            <p class="pre muted" style="margin:0">${esc(L(p.description))}</p>
          </div>
          <div class="trust" style="grid-template-columns:1fr">
            <div class="trust-item" style="padding:6px 0">${icon.shield}<span>${esc(t('trustVerify'))}</span></div>
            <div class="trust-item" style="padding:6px 0">${icon.truck}<span>${esc(t('trustDelivery'))}</span></div>
          </div>
        </div>
      </div>
      ${related.length ? `<section class="section"><div class="section-head"><h2>${esc(t('related'))}</h2></div><div class="products">${related.map(productCard).join('')}</div></section>` : ''}
    </div>`;
  if (out) return;
  bindQty(app);
  const qty = () => Number(app.querySelector('[data-qty] input').value) || 1;
  app.querySelector('#add-btn').addEventListener('click', () => { cart.add(p.id, qty()); toast(t('added')); });
  app.querySelector('#buy-btn').addEventListener('click', () => { cart.add(p.id, qty()); location.hash = '#/checkout'; });
}

// ---------- cart ----------

async function renderCart(stale) {
  loading();
  const lines = await cartLines();
  if (stale()) return;
  if (!lines.length) {
    app.innerHTML = emptyState(icon.cart, t('cartEmpty'), t('cartEmptyHint'), `<a class="btn" href="#/">${esc(t('continueShopping'))}</a>`);
    return;
  }
  const blocked = lines.some((l) => !l.ok);
  app.innerHTML = `
    <div class="container">
      <h1 class="page-title">${esc(t('cart'))}</h1>
      <div class="two-col">
        <div class="card card-pad">
          ${lines.map((l) => `
            <div class="cart-line">
              <div class="thumb">${l.p ? productImage(l.p) : `<div class="img-placeholder">${icon.box}</div>`}</div>
              <div>
                ${l.p ? `<a href="#/product/${esc(l.id)}" style="color:inherit;font-weight:600">${esc(L(l.p.name))}</a>` : `<span class="muted">—</span>`}
                <div class="small muted">${l.p ? esc(money(l.p.price)) : ''}</div>
                ${l.ok ? '' : `<div class="small" style="color:var(--danger)">${esc(t('itemUnavailable'))}</div>`}
                <div class="cart-line-actions">
                  ${l.ok ? qtyControl(l.id, l.qty, true) : ''}
                  <button class="btn btn-ghost btn-sm" data-remove="${esc(l.id)}">${icon.trash} ${esc(t('remove'))}</button>
                </div>
              </div>
              <div class="line-total">${l.ok ? esc(money(l.lineTotal)) : ''}</div>
            </div>`).join('')}
        </div>
        <aside class="card card-pad sticky">
          <h2>${esc(t('orderSummary'))}</h2>
          <div class="summary-row"><span>${esc(t('subtotal'))}</span><strong>${esc(money(subtotalOf(lines)))}</strong></div>
          <div class="summary-row muted"><span>${esc(t('deliveryFee'))}</span><span>${esc(t('chooseLocationForFee'))}</span></div>
          ${blocked
            ? `<button class="btn btn-lg btn-block" style="margin-top:14px" disabled>${esc(t('proceedCheckout'))}</button>`
            : `<a class="btn btn-lg btn-block" style="margin-top:14px" href="#/checkout">${esc(t('proceedCheckout'))}</a>`}
          <a class="btn btn-ghost btn-block" style="margin-top:8px" href="#/">${esc(t('continueShopping'))}</a>
        </aside>
      </div>
    </div>`;
  bindQty(app, (id, v) => { cart.set(id, v); renderCart(stale); });
  app.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => { cart.set(b.dataset.remove, 0); renderCart(stale); }));
}

// ---------- checkout ----------

async function renderCheckout(stale) {
  loading();
  const [lines, locations, methods] = await Promise.all([
    cartLines(), api.listLocations(), api.listPaymentMethods()
  ]);
  if (stale()) return;
  if (!lines.length) { location.hash = '#/cart'; return; }
  if (lines.some((l) => !l.ok)) { toast(t('errCartChanged'), 'err'); location.hash = '#/cart'; return; }
  locations.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  methods.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const subtotal = subtotalOf(lines);
  let receipt = null;

  app.innerHTML = `
    <div class="container">
      <h1 class="page-title">${esc(t('checkout'))}</h1>
      <form class="two-col" id="checkout-form" novalidate>
        <div>
          <section class="card card-pad checkout-step">
            <div class="step-title"><span class="step-num">1</span><h2 style="margin:0">${esc(t('contactDetails'))}</h2></div>
            <div class="grid-2">
              ${field('name', t('fullName'), `<input class="input" id="f-name" name="name" autocomplete="name" maxlength="100">`, t('errName'))}
              ${field('phone', t('phone'), `<input class="input num" id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="30" style="text-align:start">`, t('errPhone'))}
            </div>
            ${field('email', `${t('email')} <span class="muted small">(${t('optional')})</span>`, `<input class="input" id="f-email" name="email" type="email" autocomplete="email" maxlength="120">`, t('errEmail'))}
          </section>

          <section class="card card-pad checkout-step">
            <div class="step-title"><span class="step-num">2</span><h2 style="margin:0">${esc(t('deliveryLocation'))}</h2></div>
            ${locations.length ? field('location', '', `<div class="choice-list">${locations.map((l) => `
              <label class="choice"><input type="radio" name="location" value="${esc(l.id)}">
                <span class="choice-main">${esc(L(l.name))}</span>
                <span class="choice-side">${l.fee ? esc(money(l.fee)) : esc(t('free'))}</span></label>`).join('')}</div>`, t('errLocation'))
              : `<div class="notice notice-warn">${icon.pin}<span>${esc(t('noLocations'))}</span></div>`}
            ${field('address', t('address'), `<input class="input" id="f-address" name="address" autocomplete="street-address" maxlength="300" placeholder="${esc(t('addressHint'))}">`, t('errAddress'))}
            ${field('notes', `${t('notes')} <span class="muted small">(${t('optional')})</span>`, `<textarea class="input" id="f-notes" name="notes" maxlength="1000" placeholder="${esc(t('notesHint'))}"></textarea>`)}
          </section>

          <section class="card card-pad checkout-step">
            <div class="step-title"><span class="step-num">3</span><h2 style="margin:0">${esc(t('paymentMethod'))}</h2></div>
            ${methods.length ? field('payment', '', `<div class="choice-list">${methods.map((m) => `
              <label class="choice"><input type="radio" name="payment" value="${esc(m.id)}">
                <span class="choice-main">${esc(L(m.name))}</span>${icon.wallet}</label>`).join('')}</div>`, t('errPayment'))
              : `<div class="notice notice-warn">${icon.wallet}<span>${esc(t('noPaymentMethods'))}</span></div>`}
            <div id="pay-box"></div>
          </section>

          <section class="card card-pad checkout-step">
            <div class="step-title"><span class="step-num">4</span><h2 style="margin:0">${esc(t('uploadReceipt'))}</h2></div>
            ${field('receipt', '', `
              <input type="file" id="f-receipt" accept="image/jpeg,image/png,image/webp,application/pdf" hidden>
              <div id="receipt-area"></div>
              <span class="hint">${esc(t('receiptHint'))}</span>`, t('errReceipt'))}
            ${field('confirm', '', `<label class="check"><input type="checkbox" name="confirm"><span>${esc(t('confirmPaid'))}</span></label>`, t('errConfirm'))}
            <div class="notice notice-warn">${icon.shield}<span>${esc(t('verifyNotice'))}</span></div>
          </section>
        </div>

        <aside class="card card-pad sticky">
          <h2>${esc(t('orderSummary'))}</h2>
          ${lines.map((l) => `<div class="summary-item"><span>${esc(L(l.p.name))} × <span class="num">${l.qty}</span></span><span class="nowrap">${esc(money(l.lineTotal))}</span></div>`).join('')}
          <div style="border-top:1px solid var(--border);margin:10px 0 4px"></div>
          <div class="summary-row"><span>${esc(t('subtotal'))}</span><strong>${esc(money(subtotal))}</strong></div>
          <div class="summary-row"><span>${esc(t('deliveryFee'))}</span><strong id="sum-fee" class="muted">${esc(t('chooseLocationForFee'))}</strong></div>
          <div class="summary-row summary-total"><span>${esc(t('total'))}</span><span id="sum-total">${esc(money(subtotal))}</span></div>
          <button class="btn btn-lg btn-block" style="margin-top:14px" type="submit" id="submit-btn" ${!methods.length || !locations.length ? 'disabled' : ''}>${icon.check} ${esc(t('placeOrder'))}</button>
          <p class="small muted" style="margin:10px 0 0;text-align:center">${esc(t('trustVerify'))}</p>
        </aside>
      </form>
    </div>`;

  const form = app.querySelector('#checkout-form');
  const selected = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value;
  const getLoc = () => locations.find((l) => l.id === selected('location'));
  const getMethod = () => methods.find((m) => m.id === selected('payment'));
  const totalNow = () => { const l = getLoc(); return l ? subtotal + l.fee : subtotal; };

  function updateSummary() {
    const loc = getLoc();
    const feeEl = app.querySelector('#sum-fee');
    feeEl.textContent = loc ? (loc.fee ? money(loc.fee) : t('free')) : t('chooseLocationForFee');
    feeEl.classList.toggle('muted', !loc);
    app.querySelector('#sum-total').textContent = money(totalNow());
    const due = app.querySelector('#amount-due');
    if (due) due.textContent = money(totalNow());
  }

  function renderPayBox() {
    const m = getMethod();
    const box = app.querySelector('#pay-box');
    if (!m) { box.innerHTML = ''; return; }
    box.innerHTML = `
      <div class="pay-box">
        <div class="field-label">${esc(t('payInstructions'))}</div>
        <p class="pre" style="margin:6px 0 10px">${esc(L(m.instructions))}</p>
        ${m.details ? `<div class="field-label">${esc(t('accountDetails'))}</div>
        <div class="pay-details"><span class="pre" dir="auto">${esc(m.details)}</span>
          <button type="button" class="btn btn-ghost btn-sm" id="copy-details">${icon.copy} ${esc(t('copy'))}</button></div>` : ''}
        <div class="amount-due"><span>${esc(t('amountToPay'))}</span><span id="amount-due">${esc(money(totalNow()))}</span></div>
      </div>`;
    box.querySelector('#copy-details')?.addEventListener('click', () => copyText(m.details));
  }

  function renderReceiptArea() {
    const area = app.querySelector('#receipt-area');
    if (!receipt) {
      area.innerHTML = `<div class="drop-zone" tabindex="0" role="button" id="drop">${icon.upload}<span>${esc(t('dropFile'))}</span></div>`;
    } else {
      area.innerHTML = `<div class="file-preview">
        ${receipt.type === 'application/pdf' ? `<div class="file-icon">${icon.file}</div>` : `<img src="${receipt.dataUrl}" alt="">`}
        <span class="file-name" dir="auto">${esc(receipt.name)}</span>
        <button type="button" class="btn btn-ghost btn-sm" id="change-file">${esc(t('changeFile'))}</button></div>`;
    }
  }

  async function takeFile(file) {
    const f = form.querySelector('[data-field="receipt"]');
    const fail = (msg) => { receipt = null; renderReceiptArea(); f.classList.add('invalid'); f.querySelector('.field-error').textContent = msg; };
    if (!file) return;
    if (!RECEIPT_TYPES.includes(file.type)) return fail(t('errReceiptType'));
    try {
      if (file.type === 'application/pdf') {
        if (file.size > MAX_PDF_BYTES) return fail(t('errPdfSize'));
        receipt = { dataUrl: await readAsDataUrl(file), name: file.name.slice(0, 200), type: file.type, size: file.size };
      } else {
        if (file.size > MAX_IMAGE_BYTES) return fail(t('errReceiptSize'));
        const dataUrl = await compressImage(file, 1600, 900000);
        receipt = { dataUrl, name: file.name.slice(0, 200), type: 'image/jpeg', size: Math.round(dataUrl.length * 0.75) };
      }
    } catch {
      return fail(t('errReceiptSize'));
    }
    f.classList.remove('invalid');
    f.querySelector('.field-error').textContent = t('errReceipt');
    renderReceiptArea();
  }

  renderReceiptArea();
  const fileInput = app.querySelector('#f-receipt');
  const area = app.querySelector('#receipt-area');
  area.addEventListener('click', (e) => { if (e.target.closest('#drop, #change-file')) fileInput.click(); });
  area.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'drop') { e.preventDefault(); fileInput.click(); } });
  area.addEventListener('dragover', (e) => { e.preventDefault(); area.querySelector('#drop')?.classList.add('drag'); });
  area.addEventListener('dragleave', () => area.querySelector('#drop')?.classList.remove('drag'));
  area.addEventListener('drop', (e) => { e.preventDefault(); takeFile(e.dataTransfer.files[0]); });
  fileInput.addEventListener('change', () => { takeFile(fileInput.files[0]); fileInput.value = ''; });

  form.addEventListener('change', (e) => {
    if (e.target.name === 'location') updateSummary();
    if (e.target.name === 'payment') renderPayBox();
    e.target.closest('.field')?.classList.remove('invalid');
  });
  form.addEventListener('input', (e) => e.target.closest('.field')?.classList.remove('invalid'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (n) => (form.elements[n]?.value || '').trim();
    const customer = { name: v('name'), phone: v('phone'), email: v('email'), address: v('address'), notes: v('notes') };
    const errors = {
      name: customer.name.length < 2,
      phone: !/^\+?[\d\s-]{6,30}$/.test(customer.phone) || customer.phone.replace(/\D/g, '').length < 6,
      email: !!customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email),
      address: customer.address.length < 3,
      location: !getLoc(),
      payment: !getMethod(),
      receipt: !receipt,
      confirm: !form.elements.confirm.checked
    };
    let first = null;
    for (const [k, bad] of Object.entries(errors)) {
      const f = form.querySelector(`[data-field="${k}"]`);
      f?.classList.toggle('invalid', bad);
      if (bad && !first) first = f;
    }
    if (first) {
      toast(t('errFixFields'), 'err');
      first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const btn = app.querySelector('#submit-btn');
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> ${esc(t('placing'))}`;
    try {
      // Re-check the cart against live prices and stock right before submitting.
      const fresh = await cartLines();
      if (fresh.some((l) => !l.ok) || subtotalOf(fresh) !== subtotal) {
        toast(t('errCartChanged'), 'err');
        location.hash = '#/cart';
        return;
      }
      const loc = getLoc();
      const method = getMethod();
      const items = fresh.map((l) => ({ productId: l.id, name: l.p.name, price: l.p.price, qty: l.qty, lineTotal: l.lineTotal }));
      const order = {
        items, subtotal, deliveryFee: loc.fee, total: subtotal + loc.fee, currency: currencyObj(),
        locationId: loc.id, locationName: loc.name,
        paymentMethodId: method.id, paymentMethodName: method.name,
        customer, status: 'awaiting_payment', paymentReview: 'pending', reviewNote: '',
        receipt: { name: receipt.name, type: receipt.type, size: receipt.size }
      };
      const publicView = {
        status: order.status, paymentReview: order.paymentReview, reviewNote: '',
        items: items.map(({ name, price, qty, lineTotal }) => ({ name, price, qty, lineTotal })),
        subtotal, deliveryFee: order.deliveryFee, total: order.total, currency: order.currency,
        locationName: loc.name, paymentMethodName: method.name
      };
      const id = api.newOrderId();
      await api.createOrder(id, order, publicView, receipt);
      cart.clear();
      myOrders.add(id);
      location.hash = `#/order/${id}?new=1`;
    } catch (err) {
      console.error(err);
      toast(t('errorGeneric'), 'err');
      btn.disabled = false;
      btn.innerHTML = `${icon.check} ${esc(t('placeOrder'))}`;
    }
  });
}

function field(name, label, control, error = '') {
  return `<div class="field" data-field="${name}">
    ${label ? `<label ${control.includes(`id="f-${name}"`) ? `for="f-${name}"` : ''}>${label}</label>` : ''}
    ${control}
    ${error ? `<span class="field-error">${esc(error)}</span>` : ''}
  </div>`;
}

// ---------- order status ----------

const FLOW = ['awaiting_payment', 'payment_confirmed', 'preparing', 'out_for_delivery', 'delivered'];

function timeline(status) {
  const idx = FLOW.indexOf(status);
  return `<div class="timeline">${FLOW.map((s, i) => `
    <div class="tl-step ${i <= idx ? 'done' : ''}"><div class="tl-dot">${i <= idx ? icon.check : ''}</div>${esc(t(s))}</div>`).join('')}</div>`;
}

async function renderOrder(id, params, stale) {
  loading();
  const o = id ? await api.getOrderStatus(id) : null;
  if (stale()) return;
  if (!o) {
    app.innerHTML = emptyState(icon.search, t('orderNotFound'), '', `<a class="btn" href="#/orders">${esc(t('trackOrder'))}</a>`);
    return;
  }
  myOrders.add(id);
  const isNew = params.get('new') === '1';
  const bad = o.status === 'cancelled' || o.paymentReview === 'rejected';
  const good = o.status !== 'awaiting_payment' && !bad;
  const title = o.status === 'awaiting_payment' ? t('awaitingTitle') : t(o.status);
  const wa = waLink(shop.settings.whatsapp);
  app.innerHTML = `
    <div class="container" style="max-width:820px">
      <div class="card status-hero" style="margin-top:24px">
        <div class="big-icon ${bad ? 'bad' : good ? 'ok' : ''}">${bad ? icon.x : good ? icon.check : icon.shield}</div>
        ${isNew ? `<p style="font-weight:600;color:var(--success);margin-bottom:4px">${esc(t('orderPlaced'))}</p>` : ''}
        <h1>${esc(title)}</h1>
        ${o.status === 'awaiting_payment' ? `<p class="muted" style="max-width:520px;margin:0 auto 12px">${esc(t('awaitingText'))}</p>` : ''}
        <div class="small muted" style="margin-bottom:6px">${esc(t('orderNumber'))}</div>
        <div class="order-code"><span>${esc(id)}</span><button class="icon-btn" style="height:28px;min-width:28px;padding:0" id="copy-id" aria-label="${esc(t('copy'))}">${icon.copy}</button></div>
        ${o.status !== 'cancelled' ? timeline(o.status) : ''}
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px">
          <span>${esc(t('status'))}: ${badge(o.status)}</span>
          <span>${esc(t('paymentStatus'))}: ${badge(o.paymentReview)}</span>
        </div>
        ${o.paymentReview === 'rejected' ? `<div class="notice notice-danger" style="margin-top:14px;text-align:start">${icon.x}<span>${esc(t('rejectedHelp'))}</span></div>` : ''}
        ${o.reviewNote ? `<div class="notice" style="margin-top:14px;text-align:start">${icon.chat}<span><strong>${esc(t('noteFromShop'))}:</strong> <span class="pre">${esc(o.reviewNote)}</span></span></div>` : ''}
      </div>

      <div class="card card-pad" style="margin-top:16px">
        <div class="section-head"><h2>${esc(t('orderSummary'))}</h2>
          <button class="btn btn-ghost btn-sm" id="refresh">${esc(t('refresh'))}</button></div>
        ${(o.items || []).map((i) => `<div class="summary-item"><span>${esc(L(i.name))} × <span class="num">${i.qty}</span></span><span class="nowrap">${esc(money(i.lineTotal))}</span></div>`).join('')}
        <div style="border-top:1px solid var(--border);margin:10px 0 4px"></div>
        <div class="summary-row"><span>${esc(t('subtotal'))}</span><span>${esc(money(o.subtotal))}</span></div>
        <div class="summary-row"><span>${esc(t('deliveryFee'))} — ${esc(L(o.locationName))}</span><span>${o.deliveryFee ? esc(money(o.deliveryFee)) : esc(t('free'))}</span></div>
        <div class="summary-row summary-total"><span>${esc(t('total'))}</span><span>${esc(money(o.total))}</span></div>
        <dl class="kv" style="margin-top:14px">
          <dt>${esc(t('paymentMethod'))}</dt><dd>${esc(L(o.paymentMethodName))}</dd>
          <dt>${esc(t('orderDate'))}</dt><dd>${esc(formatDate(o.createdAt))}</dd>
        </dl>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
        <a class="btn btn-ghost" href="#/">${esc(t('continueShopping'))}</a>
        ${wa ? `<a class="btn btn-ghost" href="${esc(wa)}" target="_blank" rel="noopener">${icon.chat} ${esc(t('contactUs'))}</a>` : ''}
      </div>
    </div>`;
  app.querySelector('#copy-id').addEventListener('click', () => copyText(id));
  app.querySelector('#refresh').addEventListener('click', () => renderOrder(id, new URLSearchParams(), stale));
}

async function renderMyOrders(stale) {
  loading();
  const ids = myOrders.get();
  const statuses = (await Promise.all(ids.map((id) => api.getOrderStatus(id).then((s) => s && { ...s, id })))).filter(Boolean);
  if (stale()) return;
  app.innerHTML = `
    <div class="container" style="max-width:820px">
      <h1 class="page-title">${esc(t('myOrders'))}</h1>
      <form class="card card-pad" id="track-form">
        <h2>${esc(t('trackOrder'))}</h2>
        <p class="muted small">${esc(t('trackHint'))}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <input class="input num" name="id" required style="flex:1;min-width:200px;text-align:start" aria-label="${esc(t('orderNumber'))}" placeholder="${esc(t('orderNumber'))}">
          <button class="btn">${icon.search} ${esc(t('track'))}</button>
        </div>
      </form>
      <div class="card" style="margin-top:16px">
        ${statuses.length ? `<div class="table-wrap"><table class="table stack">
          <thead><tr><th>${esc(t('orderNumber'))}</th><th>${esc(t('date'))}</th><th>${esc(t('total'))}</th><th>${esc(t('status'))}</th></tr></thead>
          <tbody>${statuses.map((o) => `
            <tr class="clickable" data-href="#/order/${esc(o.id)}">
              <td data-label="${esc(t('orderNumber'))}"><a href="#/order/${esc(o.id)}" class="num">${esc(o.id.slice(0, 10).toUpperCase())}…</a></td>
              <td data-label="${esc(t('date'))}">${esc(formatDate(o.createdAt))}</td>
              <td data-label="${esc(t('total'))}" class="nowrap">${esc(money(o.total))}</td>
              <td>${badge(o.status)}</td>
            </tr>`).join('')}</tbody></table></div>`
          : `<div class="empty"><div class="empty-icon">${icon.orders}</div><p class="muted">${esc(t('noSavedOrders'))}</p></div>`}
      </div>
    </div>`;
  app.querySelector('#track-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = e.target.id.value.trim();
    if (id) location.hash = `#/order/${encodeURIComponent(id)}`;
  });
  app.querySelectorAll('tr[data-href]').forEach((tr) => tr.addEventListener('click', () => { location.hash = tr.dataset.href; }));
}

// ---------- boot ----------

async function boot() {
  if (isDemo) {
    const b = document.getElementById('demo-banner');
    b.hidden = false;
    b.textContent = t('demoBanner');
  }
  document.documentElement.dataset.theme = getTheme();
  try {
    await loadShopBasics();
  } catch (err) {
    console.error(err);
  }
  lastPath = currentParts().join('/');
  renderHeader();
  renderFooter();
  route();
}

boot();
