// Chooses the live Firebase backend, or the in-browser demo when no Firebase config is set.
import { firebaseConfig } from './config.js';

export const isDemo = !firebaseConfig?.apiKey || firebaseConfig.apiKey.startsWith('YOUR_');
export const api = isDemo ? await import('./data-demo.js') : await import('./data-firebase.js');

// Cart: { productId: qty } kept in localStorage.
const CART_KEY = 'techshop_cart';
const ORDERS_KEY = 'techshop_my_orders';

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage unavailable */ }
}

export const cart = {
  get: () => read(CART_KEY, {}),
  count() { return Object.values(this.get()).reduce((a, b) => a + b, 0); },
  set(id, qty) {
    const c = this.get();
    qty = Math.max(0, Math.min(99, Math.floor(qty) || 0));
    if (qty) c[id] = qty; else delete c[id];
    write(CART_KEY, c);
    document.dispatchEvent(new Event('cart-changed'));
  },
  add(id, qty = 1) { this.set(id, (this.get()[id] || 0) + qty); },
  clear() { write(CART_KEY, {}); document.dispatchEvent(new Event('cart-changed')); }
};

export const myOrders = {
  get: () => read(ORDERS_KEY, []),
  add(id) { const l = this.get().filter((x) => x !== id); l.unshift(id); write(ORDERS_KEY, l.slice(0, 30)); }
};
