// Live backend: Firestore + Firebase Auth. Access control lives in firestore.rules.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getFirestore, collection, doc, getDoc, getDocs, setDoc, deleteDoc, query, where,
  writeBatch, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { firebaseConfig } from './config.js';
import { seedSettings, seedCategories, seedProducts, seedLocations, seedPaymentMethods } from './seed.js';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const withId = (snap) => ({ ...snap.data(), id: snap.id });
const tsToIso = (o) => {
  for (const k of ['createdAt', 'updatedAt', 'reviewedAt']) if (o[k]?.toDate) o[k] = o[k].toDate().toISOString();
  return o;
};
const strip = (obj) => { const { id, ...rest } = obj; return rest; };

async function all(coll, ...constraints) {
  const snap = await getDocs(constraints.length ? query(collection(db, coll), ...constraints) : collection(db, coll));
  return snap.docs.map((d) => tsToIso(withId(d)));
}

async function put(coll, item) {
  const ref = item.id ? doc(db, coll, item.id) : doc(collection(db, coll));
  await setDoc(ref, strip(item));
  return ref.id;
}

// ---- auth ----
export function onAuth(cb) { onAuthStateChanged(auth, (u) => cb(u ? { email: u.email, uid: u.uid } : null)); }
export async function login(email, password) { await signInWithEmailAndPassword(auth, email, password); }
export async function logout() { await signOut(auth); }
export async function isAdmin() {
  const u = auth.currentUser;
  if (!u) return false;
  try { return (await getDoc(doc(db, 'admins', u.uid))).exists(); } catch { return false; }
}

// ---- catalog ----
export async function getSettings() {
  const s = await getDoc(doc(db, 'settings', 'shop'));
  return s.exists() ? s.data() : { ...seedSettings };
}
export async function saveSettings(s) { await setDoc(doc(db, 'settings', 'shop'), s); }

export const listCategories = () => all('categories');
export const saveCategory = (c) => put('categories', c);
export const deleteCategory = (id) => deleteDoc(doc(db, 'categories', id));

export const listProducts = ({ includeHidden = false } = {}) =>
  includeHidden ? all('products') : all('products', where('hidden', '==', false));
export async function getProduct(id) {
  try {
    const s = await getDoc(doc(db, 'products', id));
    return s.exists() ? withId(s) : null;
  } catch { return null; } // hidden products are not readable by customers
}
export const saveProduct = (p) => put('products', p);
export const deleteProduct = (id) => deleteDoc(doc(db, 'products', id));

export const listLocations = ({ includeDisabled = false } = {}) =>
  includeDisabled ? all('locations') : all('locations', where('enabled', '==', true));
export const saveLocation = (l) => put('locations', l);
export const deleteLocation = (id) => deleteDoc(doc(db, 'locations', id));

export const listPaymentMethods = ({ includeDisabled = false } = {}) =>
  includeDisabled ? all('paymentMethods') : all('paymentMethods', where('enabled', '==', true));
export const savePaymentMethod = (m) => put('paymentMethods', m);
export const deletePaymentMethod = (id) => deleteDoc(doc(db, 'paymentMethods', id));

// ---- orders ----
export function newOrderId() { return doc(collection(db, 'orders')).id; }

// Writes the private order, its public status view and the private receipt in one atomic batch.
export async function createOrder(id, order, publicView, receipt) {
  const b = writeBatch(db);
  b.set(doc(db, 'receipts', id), { ...receipt, createdAt: serverTimestamp() });
  b.set(doc(db, 'orders', id), { ...order, createdAt: serverTimestamp() });
  b.set(doc(db, 'orderStatus', id), { ...publicView, createdAt: serverTimestamp() });
  await b.commit();
}

export async function getOrderStatus(id) {
  try {
    const s = await getDoc(doc(db, 'orderStatus', id));
    return s.exists() ? tsToIso(withId(s)) : null;
  } catch { return null; }
}

export async function listOrders() {
  const orders = await all('orders');
  return orders.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}
export async function getOrder(id) {
  const s = await getDoc(doc(db, 'orders', id));
  return s.exists() ? tsToIso(withId(s)) : null;
}

export async function updateOrder(id, patch) {
  const b = writeBatch(db);
  const data = { ...patch, updatedAt: serverTimestamp() };
  if ('reviewedAt' in data) data.reviewedAt = serverTimestamp();
  b.update(doc(db, 'orders', id), data);
  const pub = { updatedAt: serverTimestamp() };
  for (const k of ['status', 'paymentReview', 'reviewNote']) if (k in patch) pub[k] = patch[k];
  b.update(doc(db, 'orderStatus', id), pub);
  await b.commit();
}

export async function getReceipt(id) {
  const s = await getDoc(doc(db, 'receipts', id));
  return s.exists() ? s.data() : null;
}

export async function installStarterData() {
  const b = writeBatch(db);
  b.set(doc(db, 'settings', 'shop'), seedSettings);
  for (const [coll, items] of [['categories', seedCategories], ['products', seedProducts], ['locations', seedLocations], ['paymentMethods', seedPaymentMethods]]) {
    for (const item of items) b.set(doc(db, coll, item.id), strip(item));
  }
  await b.commit();
}
