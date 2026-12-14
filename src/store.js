import { getProduct, safeCart, cartSubtotal } from './catalog.js';

export const deliveryOptions = Object.freeze({
  delivery: { label: 'Lusaka delivery', note: 'Try the delivery path. Real coverage, fees and timing will be confirmed before launch.' },
  pickup: { label: 'Pickup in Lusaka', note: 'Try collecting an order. A real pickup point and collection hours have not been announced.' },
});

export const fitNotes = Object.freeze({
  'column-blazer': 'Relaxed shoulder. Measure a blazer you already like across the chest and shoulder.',
  'after-dark-midi': 'Compare the bust, waist and hip measurements of a dress that fits.',
  'point-slingback': 'Check EU sizing against the pair you wear most often. Pointed toes can feel narrower.',
  'wide-leg-trouser': 'Check waist, hip and inseam against a favourite pair of trousers.',
  'court-sneaker': 'Measure both feet and use the longer measurement when checking a supplier’s chart.',
  'poplin-shirt': 'For a relaxed fit, compare the chest and shoulder widths with a shirt you already own.',
});

const pairings = {
  'column-blazer': ['wide-leg-trouser', 'point-slingback'],
  'after-dark-midi': ['point-slingback', 'column-blazer'],
  'point-slingback': ['after-dark-midi', 'wide-leg-trouser'],
  'wide-leg-trouser': ['column-blazer', 'court-sneaker'],
  'court-sneaker': ['wide-leg-trouser', 'poplin-shirt'],
  'poplin-shirt': ['wide-leg-trouser', 'court-sneaker'],
};
export const relatedProducts = id => (pairings[id] ?? []).map(getProduct);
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
