// Admin panel: orders & payment verification, products, categories, delivery, payment methods, settings.
import { t, L } from './i18n.js';
import { api, isDemo } from './store.js';
import {
  esc, money, round2, toast, icon, productImage, categoryIcon, badge, confirmDialog,
  compressImage, dataUrlToBlobUrl, formatDate, statusList, stockList
} from './ui.js';
import { shop, loading } from './app.js';

let user;
let adminCache = { uid: null, ok: false };
const authReady = new Promise((resolve) => {
  api.onAuth((u) => { user = u; resolve(); });
});

let app, ctx;

export async function renderAdmin(root, sub, context) {
  app = root;
  ctx = context;
  loading();
  await authReady;
  if (ctx.stale()) return;
  if (!user) return renderLogin();
  if (adminCache.uid !== user.uid) adminCache = { uid: user.uid, ok: await api.isAdmin() };
  if (ctx.stale()) return;
  if (!adminCache.ok) return renderNotAdmin();

  const section = sub[0] || 'orders';
  const sections = {
    orders: () => (sub[1] ? orderDetail(sub[1]) : ordersList()),
    products: productsSection,
    categories: categoriesSection,
    locations: locationsSection,
    payments: paymentsSection,
    settings: settingsSection
  };
  await shell(section, sections[section] || sections.orders);
}

// ---------- auth screens ----------

function renderLogin() {
  app.innerHTML = `
    <div class="container">
      <form class="card card-pad login-wrap" id="login-form">
        <div class="empty-icon" style="width:52px;height:52px;border-radius:50%;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center;margin-bottom:12px">${icon.shield}</div>
        <h1>${esc(t('adminLogin'))}</h1>
        ${isDemo ? `<div class="notice notice-warn" style="margin-bottom:14px">${icon.settings}<span>${esc(t('demoLoginHint'))}</span></div>` : ''}
        <div class="field"><label for="l-email">${esc(t('email'))}</label><input class="input" id="l-email" name="email" type="email" autocomplete="username" required></div>
        <div class="field"><label for="l-pass">${esc(t('password'))}</label><input class="input" id="l-pass" name="password" type="password" autocomplete="current-password" required></div>
        <p class="field-error" id="login-error" style="display:none"></p>
        <button class="btn btn-block btn-lg" id="login-btn">${esc(t('signIn'))}</button>
      </form>
    </div>`;
  const form = app.querySelector('#login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('#login-btn');
    const errEl = form.querySelector('#login-error');
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> ${esc(t('signingIn'))}`;
    errEl.style.display = 'none';
    try {
      await api.login(form.email.value.trim(), form.password.value);
      adminCache = { uid: null, ok: false };
      renderAdmin(app, [], ctx);
    } catch (err) {
      console.error(err);
      errEl.textContent = t('loginError');
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = t('signIn');
    }
  });
}

function renderNotAdmin() {
  app.innerHTML = `
    <div class="container"><div class="card card-pad login-wrap" style="text-align:center">
      <h1>${esc(t('notAdmin'))}</h1>
      <p class="muted num">${esc(user.email || '')}</p>
      <button class="btn" id="out">${icon.logout} ${esc(t('signOut'))}</button>
    </div></div>`;
  app.querySelector('#out').addEventListener('click', signOut);
}

async function signOut() {
  await api.logout();
  adminCache = { uid: null, ok: false };
  location.hash = '#/admin';
  renderAdmin(app, [], ctx);
}

// ---------- shell ----------

async function shell(active, renderSection) {
  const nav = [
    ['orders', t('orders'), icon.orders],
    ['products', t('products'), icon.box],
    ['categories', t('manageCategories'), icon.tag],
    ['locations', t('deliveryLocations'), icon.pin],
    ['payments', t('paymentMethods'), icon.wallet],
    ['settings', t('settings'), icon.settings]
  ];
  app.innerHTML = `
    <div class="container admin-shell">
      <nav class="card admin-nav" aria-label="${esc(t('admin'))}">
        ${nav.map(([id, label, ic]) => `<a href="#/admin/${id}" class="${active === id ? 'active' : ''}">${ic}<span>${esc(label)}</span>${id === 'orders' ? '<span class="nav-count" id="pending-count" hidden></span>' : ''}</a>`).join('')}
        <a href="#" id="signout">${icon.logout}<span>${esc(t('signOut'))}</span></a>
        <div class="admin-user">${esc(user.email || '')}</div>
      </nav>
      <section id="admin-content"><div class="page-loading"><div class="spinner"></div></div></section>
    </div>`;
  app.querySelector('#signout').addEventListener('click', (e) => { e.preventDefault(); signOut(); });
  // Clicking the section you're already on reloads it (the hash doesn't change, so the router won't).
  app.querySelector('.admin-nav').addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/admin/"]');
    if (a && a.getAttribute('href') === location.hash) {
      e.preventDefault();
      renderAdmin(app, location.hash.split('/').slice(2), ctx);
    }
  });
  await renderSection();
}

const content = () => app.querySelector('#admin-content');

function setPendingCount(n) {
  const el = app.querySelector('#pending-count');
  if (el) { el.hidden = !n; el.textContent = n; }
}

function empty(text) {
  return `<div class="empty"><div class="empty-icon">${icon.box}</div><p class="muted">${esc(text)}</p></div>`;
}

// Generic modal form. onSave(form) returns true to close.
function openModal(title, body, onSave, saveLabel = t('save')) {
  const dlg = document.createElement('dialog');
  dlg.className = 'modal';
  dlg.innerHTML = `
    <form novalidate>
      <div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-close aria-label="${esc(t('close'))}">${icon.x}</button></div>
      <div class="modal-body">${body}</div>
      <div class="modal-foot">
        <button type="button" class="btn btn-ghost" data-close>${esc(t('cancel'))}</button>
        <button class="btn" type="submit">${esc(saveLabel)}</button>
      </div>
    </form>`;
  document.body.append(dlg);
  const form = dlg.querySelector('form');
  const close = () => { dlg.close(); dlg.remove(); };
  dlg.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  dlg.addEventListener('cancel', () => dlg.remove());
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      if (await onSave(form)) { close(); toast(t('saved')); }
    } catch (err) {
      console.error(err);
      toast(t('errorGeneric'), 'err');
    } finally {
      btn.disabled = false;
    }
  });
  dlg.showModal();
  return dlg;
}

const inp = (name, label, value = '', attrs = '') =>
  `<div class="field"><label for="m-${name}">${esc(label)}</label><input class="input" id="m-${name}" name="${name}" value="${esc(value)}" ${attrs}></div>`;
const area = (name, label, value = '', attrs = '') =>
  `<div class="field"><label for="m-${name}">${esc(label)}</label><textarea class="input" id="m-${name}" name="${name}" ${attrs}>${esc(value)}</textarea></div>`;
const sw = (name, label, checked) =>
  `<label class="switch" style="margin:4px 16px 12px 0"><input type="checkbox" name="${name}" ${checked ? 'checked' : ''}>${esc(label)}</label>`;
const num = (v) => { const n = Number(String(v).replace(/,/g, '')); return Number.isFinite(n) ? round2(n) : NaN; };

// ---------- orders ----------

async function ordersList() {
  const [orders, products, methods] = await Promise.all([
    api.listOrders(), api.listProducts({ includeHidden: true }), api.listPaymentMethods({ includeDisabled: true })
  ]);
  if (ctx.stale()) return;
  const pending = orders.filter((o) => o.paymentReview === 'pending' && o.status !== 'cancelled').length;
  setPendingCount(pending);
  const confirmed = orders.filter((o) => o.paymentReview === 'accepted' && o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);
  const state = { status: '', q: '' };

  const starter = !isDemo && !products.length && !methods.length ? `
    <div class="card card-pad" style="margin-bottom:16px">
      <h2>${esc(t('starterTitle'))}</h2>
      <p class="muted">${esc(t('starterText'))}</p>
      <button class="btn" id="install">${icon.plus} ${esc(t('installStarter'))}</button>
    </div>` : '';

  content().innerHTML = `
    ${starter}
    <div class="stats">
      <div class="card stat"><div class="stat-label">${esc(t('newOrders'))}</div><div class="stat-value num" style="color:var(--warning)">${pending}</div></div>
      <div class="card stat"><div class="stat-label">${esc(t('totalOrders'))}</div><div class="stat-value num">${orders.length}</div></div>
      <div class="card stat"><div class="stat-label">${esc(t('revenueConfirmed'))}</div><div class="stat-value" style="font-size:1.1rem">${esc(money(confirmed))}</div></div>
      <div class="card stat"><div class="stat-label">${esc(t('productsCount'))}</div><div class="stat-value num">${products.length}</div></div>
    </div>
    <div class="card card-pad">
      <div class="section-head"><h2>${esc(t('orders'))}</h2><button class="btn btn-ghost btn-sm" id="reload">${esc(t('refresh'))}</button></div>
      <div class="filters">
        <input class="input" id="o-search" type="search" placeholder="${esc(t('searchOrders'))}" aria-label="${esc(t('searchOrders'))}">
        <select class="input" id="o-status" aria-label="${esc(t('filterStatus'))}" style="flex:0 1 220px">
          <option value="">${esc(t('allStatuses'))}</option>
          <option value="review">${esc(t('newOrders'))}</option>
          ${statusList.map((s) => `<option value="${s}">${esc(t(s))}</option>`).join('')}
        </select>
      </div>
      <div id="orders-table"></div>
    </div>`;

  function draw() {
    const q = state.q.trim().toLowerCase();
    const list = orders.filter((o) => {
      if (state.status === 'review' && !(o.paymentReview === 'pending' && o.status !== 'cancelled')) return false;
      if (state.status && state.status !== 'review' && o.status !== state.status) return false;
      if (!q) return true;
      return [o.id, o.customer?.name, o.customer?.phone].join(' ').toLowerCase().includes(q);
    });
    content().querySelector('#orders-table').innerHTML = list.length ? `
      <div class="table-wrap"><table class="table stack">
        <thead><tr><th>${esc(t('orderNumber'))}</th><th>${esc(t('date'))}</th><th>${esc(t('customer'))}</th><th>${esc(t('total'))}</th><th>${esc(t('paymentStatus'))}</th><th>${esc(t('status'))}</th></tr></thead>
        <tbody>${list.map((o) => `
          <tr class="clickable" data-id="${esc(o.id)}">
            <td data-label="${esc(t('orderNumber'))}"><a href="#/admin/orders/${esc(o.id)}" class="num">${esc(o.id.slice(0, 8).toUpperCase())}</a></td>
            <td data-label="${esc(t('date'))}" class="small">${esc(formatDate(o.createdAt))}</td>
            <td data-label="${esc(t('customer'))}"><div style="font-weight:600">${esc(o.customer?.name)}</div><div class="small muted num">${esc(o.customer?.phone)}</div></td>
            <td data-label="${esc(t('total'))}" class="nowrap"><strong>${esc(money(o.total))}</strong><div class="small muted">${esc(L(o.paymentMethodName))}</div></td>
            <td>${badge(o.paymentReview)}</td>
            <td>${badge(o.status)}</td>
          </tr>`).join('')}</tbody></table></div>` : empty(t('noOrders'));
    content().querySelectorAll('tr[data-id]').forEach((tr) => tr.addEventListener('click', () => { location.hash = `#/admin/orders/${tr.dataset.id}`; }));
  }
  draw();
  content().querySelector('#o-search').addEventListener('input', (e) => { state.q = e.target.value; draw(); });
  content().querySelector('#o-status').addEventListener('change', (e) => { state.status = e.target.value; draw(); });
  content().querySelector('#reload').addEventListener('click', ordersList);
  content().querySelector('#install')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    try {
      await api.installStarterData();
      await ctx.reloadShop();
      toast(t('installed'));
      ordersList();
    } catch (err) { console.error(err); toast(t('errorGeneric'), 'err'); e.target.disabled = false; }
  });
}

async function orderDetail(id) {
  const [o, products] = await Promise.all([api.getOrder(id), api.listProducts({ includeHidden: true })]);
  if (ctx.stale()) return;
  if (!o) { content().innerHTML = `<div class="card">${empty(t('orderNotFound'))}</div>`; return; }

  // Compare the stored item prices with current product prices, as a safety check before confirming payment.
  const current = round2(o.items.reduce((s, i) => {
    const p = products.find((x) => x.id === i.productId);
    return s + (p ? p.price : i.price) * i.qty;
  }, 0));
  const priceOk = current === round2(o.subtotal);
  const c = o.customer || {};
  const waDigits = String(c.phone || '').replace(/\D/g, '');

  content().innerHTML = `
    <a href="#/admin/orders" class="small"><span style="display:inline-block;transform:scaleX(-1);vertical-align:middle">${icon.arrow}</span> ${esc(t('back'))}</a>
    <div class="section-head" style="margin-top:8px">
      <div>
        <h1 style="margin:0">${esc(t('orderDetails'))}</h1>
        <div class="small muted"><span class="num">${esc(id)}</span> · ${esc(formatDate(o.createdAt))}</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${badge(o.status)} ${badge(o.paymentReview)}</div>
    </div>

    <div class="detail-grid">
      <div class="card card-pad">
        <h2>${esc(t('customer'))}</h2>
        <dl class="kv">
          <dt>${esc(t('fullName'))}</dt><dd>${esc(c.name)}</dd>
          <dt>${esc(t('phone'))}</dt><dd><span class="num">${esc(c.phone)}</span>
            <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
              <a class="btn btn-ghost btn-sm" href="tel:${esc(c.phone)}">${esc(t('callCustomer'))}</a>
              ${waDigits ? `<a class="btn btn-ghost btn-sm" href="https://wa.me/${esc(waDigits)}" target="_blank" rel="noopener">${esc(t('whatsappCustomer'))}</a>` : ''}
            </div></dd>
          ${c.email ? `<dt>${esc(t('email'))}</dt><dd>${esc(c.email)}</dd>` : ''}
          <dt>${esc(t('deliveryLocation'))}</dt><dd>${esc(L(o.locationName))}</dd>
          <dt>${esc(t('address'))}</dt><dd class="pre">${esc(c.address)}</dd>
          ${c.notes ? `<dt>${esc(t('notes'))}</dt><dd class="pre">${esc(c.notes)}</dd>` : ''}
        </dl>
      </div>

      <div class="card card-pad">
        <h2>${esc(t('items'))}</h2>
        ${o.items.map((i) => `<div class="summary-item"><span>${esc(L(i.name))} × <span class="num">${i.qty}</span> <span class="small">(${esc(money(i.price))})</span></span><span class="nowrap">${esc(money(i.lineTotal))}</span></div>`).join('')}
        <div style="border-top:1px solid var(--border);margin:10px 0 4px"></div>
        <div class="summary-row"><span>${esc(t('subtotal'))}</span><span>${esc(money(o.subtotal))}</span></div>
        <div class="summary-row"><span>${esc(t('deliveryFee'))}</span><span>${o.deliveryFee ? esc(money(o.deliveryFee)) : esc(t('free'))}</span></div>
        <div class="summary-row summary-total"><span>${esc(t('total'))}</span><span>${esc(money(o.total))}</span></div>
        <div class="notice ${priceOk ? 'notice-ok' : 'notice-warn'} small" style="margin-top:10px">${priceOk ? icon.check : icon.shield}<span>${esc(priceOk ? t('priceCheckOk') : t('priceCheckWarn', { amount: money(current) }))}</span></div>
      </div>

      <div class="card card-pad">
        <h2>${esc(t('paymentProof'))}</h2>
        <dl class="kv" style="margin-bottom:12px">
          <dt>${esc(t('paymentMethod'))}</dt><dd>${esc(L(o.paymentMethodName))}</dd>
          <dt>${esc(t('amountToPay'))}</dt><dd><strong>${esc(money(o.total))}</strong></dd>
        </dl>
        <div id="receipt"><div class="page-loading" style="min-height:160px"><div class="spinner"></div></div></div>
      </div>

      <form class="card card-pad" id="review-form">
        <h2>${esc(t('reviewProof'))}</h2>
        <div class="field">
          <span class="field-label">${esc(t('paymentStatus'))}</span>
          <div class="choice-list">
            ${['pending', 'accepted', 'rejected'].map((r) => `
              <label class="choice"><input type="radio" name="review" value="${r}" ${o.paymentReview === r ? 'checked' : ''}>
                <span class="choice-main">${esc(r === 'accepted' ? t('acceptProof') : r === 'rejected' ? t('rejectProof') : t('pending'))}</span>
                ${r === 'accepted' ? `<span style="color:var(--success)">${icon.check}</span>` : r === 'rejected' ? `<span style="color:var(--danger)">${icon.x}</span>` : ''}</label>`).join('')}
          </div>
        </div>
        <div class="field">
          <label for="r-status">${esc(t('updateStatus'))}</label>
          <select class="input" id="r-status" name="status">${statusList.map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${esc(t(s))}</option>`).join('')}</select>
        </div>
        <div class="field">
          <label for="r-note">${esc(t('reviewNote'))}</label>
          <textarea class="input" id="r-note" name="note" maxlength="500">${esc(o.reviewNote || '')}</textarea>
        </div>
        ${o.reviewedBy ? `<p class="small muted">${esc(t('reviewedBy'))}: ${esc(o.reviewedBy)} · ${esc(formatDate(o.reviewedAt))}</p>` : ''}
        <button class="btn btn-block btn-lg" id="save-review">${esc(t('saveChanges'))}</button>
      </form>
    </div>`;

  loadReceipt(id, o.receipt);

  const form = content().querySelector('#review-form');
  form.addEventListener('change', (e) => {
    // Helpful defaults: accepting moves an unpaid order to "Payment confirmed".
    if (e.target.name !== 'review') return;
    if (e.target.value === 'accepted' && form.status.value === 'awaiting_payment') form.status.value = 'payment_confirmed';
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('#save-review');
    btn.disabled = true;
    const review = form.review.value;
    const patch = { status: form.status.value, paymentReview: review, reviewNote: form.note.value.trim() };
    if (review !== o.paymentReview) { patch.reviewedBy = user.email || ''; patch.reviewedAt = new Date().toISOString(); }
    try {
      await api.updateOrder(id, patch);
      toast(t('saved'));
      orderDetail(id);
    } catch (err) {
      console.error(err);
      toast(t('errorGeneric'), 'err');
      btn.disabled = false;
    }
  });
}

async function loadReceipt(id, meta) {
  const box = content().querySelector('#receipt');
  try {
    const r = await api.getReceipt(id);
    if (!box.isConnected) return;
    if (!r?.dataUrl) throw new Error('missing');
    const url = dataUrlToBlobUrl(r.dataUrl);
    const isPdf = r.type === 'application/pdf';
    box.innerHTML = `
      <div class="receipt-view">${isPdf ? `<iframe src="${url}" title="${esc(t('paymentProof'))}"></iframe>` : `<img src="${url}" alt="${esc(t('paymentProof'))}">`}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px;flex-wrap:wrap">
        <span class="small muted" dir="auto">${esc(r.name || meta?.name || '')}</span>
        <a class="btn btn-ghost btn-sm" href="${url}" target="_blank" rel="noopener">${esc(isPdf ? t('openPdf') : t('openImage'))}</a>
      </div>`;
  } catch (err) {
    console.error(err);
    if (box.isConnected) box.innerHTML = `<div class="notice notice-danger">${icon.x}<span>${esc(t('receiptLoadError'))}</span></div>`;
  }
}

// ---------- products ----------

async function productsSection() {
  const products = await api.listProducts({ includeHidden: true });
  if (ctx.stale()) return;
  const catName = (id) => L(shop.categories.find((c) => c.id === id)?.name) || t('noCategory');
  const iconOf = (p) => ({ ...p, _icon: shop.categories.find((c) => c.id === p.category)?.icon });
  let q = '';
  content().innerHTML = `
    <div class="card card-pad">
      <div class="section-head"><h2>${esc(t('products'))}</h2><button class="btn" id="add">${icon.plus} ${esc(t('addProduct'))}</button></div>
      <div class="filters"><input class="input" type="search" id="p-search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}"></div>
      <div id="p-table"></div>
    </div>`;
  function draw() {
    const list = products
      .filter((p) => !q || [p.name?.ar, p.name?.en].join(' ').toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => L(a.name).localeCompare(L(b.name)));
    content().querySelector('#p-table').innerHTML = list.length ? `
      <div class="table-wrap"><table class="table stack">
        <thead><tr><th>${esc(t('products'))}</th><th>${esc(t('category'))}</th><th>${esc(t('price'))}</th><th>${esc(t('stockStatus'))}</th><th></th><th></th></tr></thead>
        <tbody>${list.map((p) => `
          <tr>
            <td><div class="cell-flex"><div class="thumb">${productImage(iconOf(p))}</div><strong>${esc(L(p.name))}</strong></div></td>
            <td data-label="${esc(t('category'))}">${esc(catName(p.category))}</td>
            <td data-label="${esc(t('price'))}" class="nowrap">${esc(money(p.price))}</td>
            <td>${badge(p.stock)}</td>
            <td>${p.hidden ? badge('hidden', 'cancelled') : badge('visible')}</td>
            <td><div class="row-actions">
              <button class="btn btn-ghost btn-sm" data-act="toggle" data-id="${esc(p.id)}" title="${esc(p.hidden ? t('show') : t('hide'))}">${p.hidden ? icon.eye : icon.eyeOff} <span>${esc(p.hidden ? t('show') : t('hide'))}</span></button>
              <button class="btn btn-ghost btn-sm" data-act="edit" data-id="${esc(p.id)}" title="${esc(t('edit'))}">${icon.edit} <span>${esc(t('edit'))}</span></button>
              <button class="btn btn-ghost btn-sm" data-act="delete" data-id="${esc(p.id)}" aria-label="${esc(t('delete'))}" title="${esc(t('delete'))}" style="color:var(--danger)">${icon.trash}</button>
            </div></td>
          </tr>`).join('')}</tbody></table></div>` : empty(t('noProducts'));
  }
  draw();
  content().querySelector('#p-search').addEventListener('input', (e) => { q = e.target.value; draw(); });
  content().querySelector('#add').addEventListener('click', () => productModal(null));
  content().querySelector('#p-table').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const p = products.find((x) => x.id === b.dataset.id);
    if (b.dataset.act === 'edit') productModal(p);
    if (b.dataset.act === 'toggle') {
      try { await api.saveProduct({ ...p, hidden: !p.hidden }); toast(t('saved')); productsSection(); }
      catch (err) { console.error(err); toast(t('errorGeneric'), 'err'); }
    }
    if (b.dataset.act === 'delete' && await confirmDialog(t('confirmDelete', { name: L(p.name) }))) {
      try { await api.deleteProduct(p.id); toast(t('deleted')); productsSection(); }
      catch (err) { console.error(err); toast(t('errorGeneric'), 'err'); }
    }
  });
}

function productModal(p) {
  const d = p || { name: {}, description: {}, category: shop.categories[0]?.id || '', price: '', comparePrice: '', stock: 'in_stock', image: '', hidden: false, featured: false };
  let image = d.image || '';
  const body = `
    <div class="grid-2">
      ${inp('nameAr', t('nameAr'), d.name?.ar, 'dir="rtl" maxlength="150" required')}
      ${inp('nameEn', t('nameEn'), d.name?.en, 'dir="ltr" maxlength="150" required')}
    </div>
    <div class="grid-2">
      ${area('descAr', t('descAr'), d.description?.ar, 'dir="rtl" maxlength="3000"')}
      ${area('descEn', t('descEn'), d.description?.en, 'dir="ltr" maxlength="3000"')}
    </div>
    <div class="grid-2">
      <div class="field"><label for="m-category">${esc(t('category'))}</label>
        <select class="input" id="m-category" name="category">
          <option value="">${esc(t('noCategory'))}</option>
          ${shop.categories.map((c) => `<option value="${esc(c.id)}" ${d.category === c.id ? 'selected' : ''}>${esc(L(c.name))}</option>`).join('')}
        </select></div>
      <div class="field"><label for="m-stock">${esc(t('stockStatus'))}</label>
        <select class="input" id="m-stock" name="stock">${stockList.map((s) => `<option value="${s}" ${d.stock === s ? 'selected' : ''}>${esc(t(s))}</option>`).join('')}</select></div>
    </div>
    <div class="grid-2">
      ${inp('price', t('price'), d.price, 'type="number" min="0" step="any" inputmode="decimal" required')}
      ${inp('comparePrice', `${t('comparePrice')} (${t('optional')})`, d.comparePrice || '', 'type="number" min="0" step="any" inputmode="decimal"')}
    </div>
    <div class="field">
      <span class="field-label">${esc(t('photo'))}</span>
      <div class="photo-edit">
        <div class="thumb" id="photo-preview"></div>
        <div style="display:flex;flex-direction:column;gap:8px;flex:1;min-width:200px">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <label class="btn btn-soft btn-sm">${icon.upload} ${esc(t('uploadPhoto'))}<input type="file" accept="image/*" id="photo-file" hidden></label>
            <button type="button" class="btn btn-ghost btn-sm" id="photo-remove">${esc(t('removePhoto'))}</button>
          </div>
          <input class="input" id="photo-url" placeholder="${esc(t('photoUrl'))}" dir="ltr" value="${image.startsWith('http') ? esc(image) : ''}">
        </div>
      </div>
    </div>
    <div>${sw('visible', t('visible'), !d.hidden)}${sw('featured', t('featuredProduct'), d.featured)}</div>`;

  const dlg = openModal(p ? t('editProduct') : t('addProduct'), body, async (form) => {
    const nameAr = form.nameAr.value.trim(), nameEn = form.nameEn.value.trim();
    const price = num(form.price.value);
    const compare = form.comparePrice.value ? num(form.comparePrice.value) : 0;
    if (!nameAr || !nameEn) { toast(t('fillBothNames'), 'err'); return false; }
    if (!(price > 0) || !(compare >= 0)) { toast(t('invalidPrice'), 'err'); return false; }
    const urlVal = form.querySelector('#photo-url').value.trim();
    if (urlVal) image = urlVal;
    await api.saveProduct({
      ...(p ? { id: p.id } : {}),
      name: { ar: nameAr, en: nameEn },
      description: { ar: form.descAr.value.trim(), en: form.descEn.value.trim() },
      category: form.category.value, stock: form.stock.value,
      price, comparePrice: compare, image,
      hidden: !form.visible.checked, featured: form.featured.checked
    });
    productsSection();
    return true;
  });

  const preview = () => {
    const cat = shop.categories.find((c) => c.id === dlg.querySelector('#m-category').value);
    dlg.querySelector('#photo-preview').innerHTML = productImage({ image, name: {}, _icon: cat?.icon });
  };
  preview();
  dlg.querySelector('#m-category').addEventListener('change', preview);
  dlg.querySelector('#photo-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      image = await compressImage(file, 900, 300000);
      dlg.querySelector('#photo-url').value = '';
      preview();
    } catch { toast(t('imageTooLarge'), 'err'); }
  });
  dlg.querySelector('#photo-url').addEventListener('change', (e) => { image = e.target.value.trim(); preview(); });
  dlg.querySelector('#photo-remove').addEventListener('click', () => { image = ''; dlg.querySelector('#photo-url').value = ''; preview(); });
}

// ---------- categories ----------

const CATEGORY_ICONS = ['phone', 'tablet', 'laptop', 'headphones', 'watch', 'plug', 'box'];

async function categoriesSection() {
  await ctx.reloadShop();
  if (ctx.stale()) return;
  const cats = shop.categories;
  content().innerHTML = `
    <div class="card card-pad">
      <div class="section-head"><h2>${esc(t('manageCategories'))}</h2><button class="btn" id="add">${icon.plus} ${esc(t('addCategory'))}</button></div>
      ${cats.length ? `<div class="table-wrap"><table class="table stack">
        <thead><tr><th>${esc(t('categoryName'))}</th><th>${esc(t('sortOrder'))}</th><th></th></tr></thead>
        <tbody>${cats.map((c) => `
          <tr><td><div class="cell-flex"><span style="color:var(--primary)">${categoryIcon(c.icon)}</span><strong>${esc(c.name?.ar)}</strong> <span class="muted">/ ${esc(c.name?.en)}</span></div></td>
            <td data-label="${esc(t('sortOrder'))}" class="num">${esc(c.order ?? 0)}</td>
            <td><div class="row-actions">
              <button class="btn btn-ghost btn-sm" data-act="edit" data-id="${esc(c.id)}">${icon.edit} ${esc(t('edit'))}</button>
              <button class="btn btn-ghost btn-sm" data-act="delete" data-id="${esc(c.id)}" aria-label="${esc(t('delete'))}" style="color:var(--danger)">${icon.trash}</button>
            </div></td></tr>`).join('')}</tbody></table></div>` : empty(t('noItems'))}
    </div>`;
  const modal = (c) => {
    const d = c || { name: {}, icon: 'box', order: cats.length + 1 };
    openModal(c ? t('edit') : t('addCategory'), `
      <div class="grid-2">${inp('nameAr', t('nameAr'), d.name?.ar, 'dir="rtl" required maxlength="80"')}${inp('nameEn', t('nameEn'), d.name?.en, 'dir="ltr" required maxlength="80"')}</div>
      <div class="grid-2">
        <div class="field"><span class="field-label">${esc(t('icon'))}</span><div style="display:flex;gap:6px;flex-wrap:wrap">
          ${CATEGORY_ICONS.map((i) => `<label class="choice" style="padding:8px 10px"><input type="radio" name="icon" value="${i}" ${d.icon === i ? 'checked' : ''}>${categoryIcon(i)}</label>`).join('')}
        </div></div>
        ${inp('order', t('sortOrder'), d.order ?? 0, 'type="number" step="1"')}
      </div>`, async (form) => {
      const ar = form.nameAr.value.trim(), en = form.nameEn.value.trim();
      if (!ar || !en) { toast(t('fillBothNames'), 'err'); return false; }
      await api.saveCategory({ ...(c ? { id: c.id } : {}), name: { ar, en }, icon: form.icon.value || 'box', order: Number(form.order.value) || 0 });
      categoriesSection();
      return true;
    });
  };
  content().querySelector('#add').addEventListener('click', () => modal(null));
  content().firstElementChild.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const c = cats.find((x) => x.id === b.dataset.id);
    if (b.dataset.act === 'edit') modal(c);
    if (b.dataset.act === 'delete' && await confirmDialog(t('confirmDelete', { name: L(c.name) }))) {
      try { await api.deleteCategory(c.id); toast(t('deleted')); categoriesSection(); }
      catch (err) { console.error(err); toast(t('errorGeneric'), 'err'); }
    }
  });
}

// ---------- delivery locations ----------

async function locationsSection() {
  const locs = (await api.listLocations({ includeDisabled: true })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (ctx.stale()) return;
  content().innerHTML = `
    <div class="card card-pad">
      <div class="section-head"><h2>${esc(t('deliveryLocations'))}</h2><button class="btn" id="add">${icon.plus} ${esc(t('addLocation'))}</button></div>
      ${locs.length ? `<div class="table-wrap"><table class="table stack">
        <thead><tr><th>${esc(t('deliveryLocation'))}</th><th>${esc(t('fee'))}</th><th></th><th></th></tr></thead>
        <tbody>${locs.map((l) => `
          <tr><td><strong>${esc(l.name?.ar)}</strong> <span class="muted">/ ${esc(l.name?.en)}</span></td>
            <td data-label="${esc(t('fee'))}" class="nowrap">${l.fee ? esc(money(l.fee)) : esc(t('free'))}</td>
            <td>${l.enabled ? badge('enabled') : badge('disabled', 'cancelled')}</td>
            <td><div class="row-actions">
              <button class="btn btn-ghost btn-sm" data-act="toggle" data-id="${esc(l.id)}">${esc(l.enabled ? t('disable') : t('enable'))}</button>
              <button class="btn btn-ghost btn-sm" data-act="edit" data-id="${esc(l.id)}">${icon.edit} ${esc(t('edit'))}</button>
              <button class="btn btn-ghost btn-sm" data-act="delete" data-id="${esc(l.id)}" aria-label="${esc(t('delete'))}" style="color:var(--danger)">${icon.trash}</button>
            </div></td></tr>`).join('')}</tbody></table></div>` : empty(t('noItems'))}
    </div>`;
  const modal = (l) => {
    const d = l || { name: {}, fee: '', enabled: true, order: locs.length + 1 };
    openModal(l ? t('editLocation') : t('addLocation'), `
      <div class="grid-2">${inp('nameAr', t('nameAr'), d.name?.ar, 'dir="rtl" required maxlength="80"')}${inp('nameEn', t('nameEn'), d.name?.en, 'dir="ltr" required maxlength="80"')}</div>
      <div class="grid-2">${inp('fee', t('fee'), d.fee, 'type="number" min="0" step="any" inputmode="decimal" required')}${inp('order', t('sortOrder'), d.order ?? 0, 'type="number" step="1"')}</div>
      ${sw('enabled', t('enabled'), d.enabled)}`, async (form) => {
      const ar = form.nameAr.value.trim(), en = form.nameEn.value.trim();
      const fee = num(form.fee.value);
      if (!ar || !en) { toast(t('fillBothNames'), 'err'); return false; }
      if (form.fee.value === '' || !(fee >= 0)) { toast(t('invalidPrice'), 'err'); return false; }
      await api.saveLocation({ ...(l ? { id: l.id } : {}), name: { ar, en }, fee, enabled: form.enabled.checked, order: Number(form.order.value) || 0 });
      locationsSection();
      return true;
    });
  };
  content().querySelector('#add').addEventListener('click', () => modal(null));
  content().firstElementChild.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const l = locs.find((x) => x.id === b.dataset.id);
    try {
      if (b.dataset.act === 'edit') modal(l);
      if (b.dataset.act === 'toggle') { await api.saveLocation({ ...l, enabled: !l.enabled }); toast(t('saved')); locationsSection(); }
      if (b.dataset.act === 'delete' && await confirmDialog(t('confirmDelete', { name: L(l.name) }))) { await api.deleteLocation(l.id); toast(t('deleted')); locationsSection(); }
    } catch (err) { console.error(err); toast(t('errorGeneric'), 'err'); }
  });
}

// ---------- payment methods ----------

async function paymentsSection() {
  const methods = (await api.listPaymentMethods({ includeDisabled: true })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (ctx.stale()) return;
  content().innerHTML = `<div>
    <div class="section-head"><h2>${esc(t('paymentMethods'))}</h2><button class="btn" id="add">${icon.plus} ${esc(t('addPaymentMethod'))}</button></div>
    ${methods.length ? methods.map((m) => `
      <div class="card card-pad" style="margin-bottom:12px">
        <div class="section-head" style="margin-bottom:8px">
          <div class="cell-flex"><span style="color:var(--primary)">${icon.wallet}</span><h3 style="margin:0">${esc(m.name?.ar)} <span class="muted">/ ${esc(m.name?.en)}</span></h3> ${m.enabled ? badge('enabled') : badge('disabled', 'cancelled')}</div>
          <div class="row-actions">
            <button class="btn btn-ghost btn-sm" data-act="toggle" data-id="${esc(m.id)}">${esc(m.enabled ? t('disable') : t('enable'))}</button>
            <button class="btn btn-ghost btn-sm" data-act="edit" data-id="${esc(m.id)}">${icon.edit} ${esc(t('edit'))}</button>
            <button class="btn btn-ghost btn-sm" data-act="delete" data-id="${esc(m.id)}" aria-label="${esc(t('delete'))}" style="color:var(--danger)">${icon.trash}</button>
          </div>
        </div>
        <p class="small muted pre" style="margin-bottom:8px">${esc(L(m.instructions))}</p>
        ${m.details ? `<div class="pay-details" style="margin:0"><span class="pre" dir="auto">${esc(m.details)}</span></div>` : ''}
      </div>`).join('') : `<div class="card">${empty(t('noItems'))}</div>`}</div>`;
  const modal = (m) => {
    const d = m || { name: {}, instructions: {}, details: '', enabled: true, order: methods.length + 1 };
    openModal(m ? t('editPaymentMethod') : t('addPaymentMethod'), `
      <div class="grid-2">${inp('nameAr', t('displayNameAr'), d.name?.ar, 'dir="rtl" required maxlength="60"')}${inp('nameEn', t('displayNameEn'), d.name?.en, 'dir="ltr" required maxlength="60"')}</div>
      <div class="grid-2">${area('insAr', t('instructionsAr'), d.instructions?.ar, 'dir="rtl" maxlength="1500"')}${area('insEn', t('instructionsEn'), d.instructions?.en, 'dir="ltr" maxlength="1500"')}</div>
      <div class="field"><label for="m-details">${esc(t('detailsLabel'))}</label>
        <textarea class="input" id="m-details" name="details" dir="auto" maxlength="1000">${esc(d.details)}</textarea>
        <span class="hint">${esc(t('detailsHint'))}</span></div>
      <div class="grid-2">${inp('order', t('sortOrder'), d.order ?? 0, 'type="number" step="1"')}<div class="field" style="justify-content:end">${sw('enabled', t('enabled'), d.enabled)}</div></div>`,
    async (form) => {
      const ar = form.nameAr.value.trim(), en = form.nameEn.value.trim();
      if (!ar || !en) { toast(t('fillBothNames'), 'err'); return false; }
      await api.savePaymentMethod({
        ...(m ? { id: m.id } : {}),
        name: { ar, en }, instructions: { ar: form.insAr.value.trim(), en: form.insEn.value.trim() },
        details: form.details.value.trim(), enabled: form.enabled.checked, order: Number(form.order.value) || 0
      });
      paymentsSection();
      return true;
    });
  };
  content().querySelector('#add').addEventListener('click', () => modal(null));
  content().firstElementChild.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const m = methods.find((x) => x.id === b.dataset.id);
    try {
      if (b.dataset.act === 'edit') modal(m);
      if (b.dataset.act === 'toggle') { await api.savePaymentMethod({ ...m, enabled: !m.enabled }); toast(t('saved')); paymentsSection(); }
      if (b.dataset.act === 'delete' && await confirmDialog(t('confirmDelete', { name: L(m.name) }))) { await api.deletePaymentMethod(m.id); toast(t('deleted')); paymentsSection(); }
    } catch (err) { console.error(err); toast(t('errorGeneric'), 'err'); }
  });
}

// ---------- settings ----------

async function settingsSection() {
  const s = await api.getSettings();
  if (ctx.stale()) return;
  content().innerHTML = `
    <form class="card card-pad" id="settings-form">
      <h2>${esc(t('settings'))}</h2>
      <div class="grid-2">${inp('shopNameAr', t('shopNameAr'), s.shopName?.ar, 'dir="rtl" maxlength="60"')}${inp('shopNameEn', t('shopNameEn'), s.shopName?.en, 'dir="ltr" maxlength="60"')}</div>
      <div class="grid-2">${inp('taglineAr', t('taglineAr'), s.tagline?.ar, 'dir="rtl" maxlength="160"')}${inp('taglineEn', t('taglineEn'), s.tagline?.en, 'dir="ltr" maxlength="160"')}</div>
      <div class="grid-2">${inp('curAr', t('currencyAr'), s.currency?.ar, 'dir="rtl" maxlength="10"')}${inp('curEn', t('currencyEn'), s.currency?.en, 'dir="ltr" maxlength="10"')}</div>
      <div class="grid-2">${inp('phone', t('phone'), s.phone, 'type="tel" dir="ltr" maxlength="30"')}${inp('whatsapp', t('whatsapp'), s.whatsapp, 'type="tel" dir="ltr" maxlength="30" placeholder="+249…"')}</div>
      <div class="grid-2">${inp('addrAr', t('shopAddressAr'), s.address?.ar, 'dir="rtl" maxlength="200"')}${inp('addrEn', t('shopAddressEn'), s.address?.en, 'dir="ltr" maxlength="200"')}</div>
      <button class="btn btn-lg">${esc(t('saveChanges'))}</button>
    </form>`;
  const form = content().querySelector('#settings-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (n) => form[n].value.trim();
    try {
      await api.saveSettings({
        shopName: { ar: v('shopNameAr'), en: v('shopNameEn') },
        tagline: { ar: v('taglineAr'), en: v('taglineEn') },
        currency: { ar: v('curAr') || 'ج.س', en: v('curEn') || 'SDG' },
        phone: v('phone'), whatsapp: v('whatsapp'),
        address: { ar: v('addrAr'), en: v('addrEn') }
      });
      await ctx.reloadShop();
      toast(t('saved'));
    } catch (err) { console.error(err); toast(t('errorGeneric'), 'err'); }
  });
}
