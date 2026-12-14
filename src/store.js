import { getProduct, safeCart, cartSubtotal } from './catalog.js';

export const deliveryOptions = Object.freeze({
  delivery: { label: 'Lusaka delivery', note: 'Try the delivery path. Real coverage, fees and timing will be confirmed before launch.' },
  pickup: { label: 'Pickup in Lusaka', note: 'Try collecting an order. A real pickup point and collection hours have not been announced.' },
});

export function relatedProducts(id){
 const product=getProduct(id);
 if(!product)return [];
 return product.relatedIds.map(getProduct).filter(Boolean);
}
export const safeSaved = value => Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string' && getProduct(id)))] : [];
export const productHash = id => '#product/' + id;
export function productFromHash(hash) {
  const match = /^#product\/([a-z0-9-]+)$/.exec(hash);
  return match ? getProduct(match[1])?.id ?? null : null;
}
export function makeDemoOrder(items, method, id, time) {
  const lines = safeCart(items);
  if (!lines.length || !Object.hasOwn(deliveryOptions, method) || !/^DEMO-[A-Z0-9]{8}$/.test(id) || !Number.isFinite(time) || time <= 0 || time > 8.64e15) return null;
  return { id, time, method, lines, subtotal: cartSubtotal(lines), count: lines.reduce((total, line) => total + line.qty, 0) };
}
export function safeOrders(value) {
  if (!Array.isArray(value)) return [];
  const ids = new Set();
  return value.flatMap(order => {
    const saved = makeDemoOrder(order?.lines, order?.method, order?.id, order?.time);
    if (!saved || ids.has(saved.id)) return [];
    ids.add(saved.id);
    return [saved];
  }).slice(0,5);
}
export function readLocal(key, sanitise) {
  try { return sanitise(JSON.parse(window.localStorage.getItem(key) || '[]')); }
  catch { return []; }
}
export function writeLocal(key, data) {
  try { window.localStorage.setItem(key, JSON.stringify(data)); }
  catch { /* The demo still works if storage is unavailable. */ }
}
