// Demo backend: same API as data-firebase.js, stored in this browser's localStorage.
import { seedSettings, seedCategories, seedProducts, seedLocations, seedPaymentMethods } from './seed.js';

const KEY = 'techshop_demo_db_v1';
const DEMO_PASSWORD = 'admin123';
const clone = (v) => JSON.parse(JSON.stringify(v));
const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, clone(x)]));

let memory = null;

function load() {
  if (memory) return memory;
  try { memory = JSON.parse(localStorage.getItem(KEY)); } catch { memory = null; }
  if (!memory) {
    memory = {
      settings: clone(seedSettings),
      categories: byId(seedCategories),
      products: byId(seedProducts),
      locations: byId(seedLocations),
      paymentMethods: byId(seedPaymentMethods),
      orders: {}, orderStatus: {}, receipts: {}
    };
    persist();
  }
  return memory;
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(memory)); }
  catch (e) { throw new Error('demo-storage-full'); }
}

const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(15)), (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
const list = (coll) => Object.values(load()[coll]).map(clone);

function put(coll, item) {
  const db = load();
  const id = item.id || randomId();
  db[coll][id] = { ...clone(item), id };
  persist();
  return id;
}

function remove(coll, id) {
  delete load()[coll][id];
  persist();
}

// ---- auth ----
let authListeners = [];
const currentUser = () => {
  try { const e = sessionStorage.getItem('demo_admin'); return e ? { email: e, uid: 'demo' } : null; } catch { return null; }
};
export function onAuth(cb) { authListeners.push(cb); cb(currentUser()); }
export async function login(email, password) {
  if (password !== DEMO_PASSWORD) throw new Error('auth/invalid-credential');
  sessionStorage.setItem('demo_admin', email || 'admin@demo');
  authListeners.forEach((cb) => cb(currentUser()));
}
export async function logout() { sessionStorage.removeItem('demo_admin'); authListeners.forEach((cb) => cb(null)); }
export async function isAdmin() { return !!currentUser(); }

// ---- catalog ----
export async function getSettings() { return clone(load().settings); }
export async function saveSettings(s) { load().settings = clone(s); persist(); }

export async function listCategories() { return list('categories'); }
export async function saveCategory(c) { return put('categories', c); }
export async function deleteCategory(id) { remove('categories', id); }

export async function listProducts({ includeHidden = false } = {}) {
  return list('products').filter((p) => includeHidden || !p.hidden);
}
export async function getProduct(id) {
  const p = load().products[id];
  return p && !p.hidden ? clone(p) : (p && currentUser() ? clone(p) : null);
}
export async function saveProduct(p) { return put('products', p); }
export async function deleteProduct(id) { remove('products', id); }

export async function listLocations({ includeDisabled = false } = {}) {
  return list('locations').filter((l) => includeDisabled || l.enabled);
}
export async function saveLocation(l) { return put('locations', l); }
export async function deleteLocation(id) { remove('locations', id); }

export async function listPaymentMethods({ includeDisabled = false } = {}) {
  return list('paymentMethods').filter((m) => includeDisabled || m.enabled);
}
export async function savePaymentMethod(m) { return put('paymentMethods', m); }
export async function deletePaymentMethod(id) { remove('paymentMethods', id); }

// ---- orders ----
export function newOrderId() { return randomId(); }

export async function createOrder(id, order, publicView, receipt) {
  const db = load();
  const loc = db.locations[order.locationId];
  if (!loc || !loc.enabled || loc.fee !== order.deliveryFee) throw new Error('permission-denied');
  const now = new Date().toISOString();
  db.receipts[id] = { ...receipt, createdAt: now };
  db.orders[id] = { ...clone(order), id, createdAt: now };
  db.orderStatus[id] = { ...clone(publicView), id, createdAt: now };
  try { persist(); } catch (e) {
    delete db.receipts[id]; delete db.orders[id]; delete db.orderStatus[id];
    throw e;
  }
}

export async function getOrderStatus(id) {
  const s = load().orderStatus[id];
  return s ? clone(s) : null;
}

export async function listOrders() {
  return list('orders').sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}
export async function getOrder(id) { const o = load().orders[id]; return o ? clone(o) : null; }

export async function updateOrder(id, patch) {
  const db = load();
  const now = new Date().toISOString();
  Object.assign(db.orders[id], clone(patch), { updatedAt: now });
  const pub = {};
  for (const k of ['status', 'paymentReview', 'reviewNote']) if (k in patch) pub[k] = patch[k];
  Object.assign(db.orderStatus[id], pub, { updatedAt: now });
  persist();
}

export async function getReceipt(id) { const r = load().receipts[id]; return r ? clone(r) : null; }

export async function installStarterData() { /* demo is pre-seeded */ }
