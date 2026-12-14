import { products, getProduct } from './catalog.js';

export const shopPages = {
 '/shop/': {title:'The collection',category:'All', description:'Polished clothing and shoes, selected to wear together.'},
 '/new-in/': {title:'New in',category:'New In', description:'A small edit of the latest sample styles.'},
 '/clothing/': {title:'Clothing',category:'Clothing', description:'Tailoring, dresses and everyday pieces that earn their place in your wardrobe.'},
 '/shoes/': {title:'Shoes',category:'Shoes', description:'Finished looks start here. Discover slingbacks and clean everyday sneakers.'},
};

export const carePages = {
 '/size-guide/': {title:'Size guide', description:'How to check clothing and EU shoe sizes.'},
 '/delivery/': {title:'Delivery & pickup', description:'How Lusaka delivery and pickup work in the preview.'},
 '/returns/': {title:'Returns & exchanges', description:'What to expect before real orders open.'},
 '/contact/': {title:'Contact', description:'Customer contact and ordering information for Kimberly Fashion.'},
};

export const pageDetails = {
 '/': {title:'The Lusaka Edit',description:'Clothing and shoes that work together, starting in Lusaka.'},
 ...shopPages,
 ...carePages,
 '/search/': {title:'Search',description:'Find clothing and shoes in the sample collection.'},
 '/saved/': {title:'Saved items',description:'Revisit the styles you saved in this browser.'},
 '/bag/': {title:'Your bag',description:'Review items and sizes in your bag.'},
 '/checkout/': {title:'Checkout preview',description:'Choose Lusaka pickup or delivery for a demo order.'},
 '/checkout/review/': {title:'Review demo order',description:'Check quantities, method and your sample total.'},
 '/order-confirmation/': {title:'Demo order confirmation',description:'View confirmation for a simulated order.'},
 '/orders/': {title:'Demo orders',description:'View locally saved test receipts.'},
 '/about/': {title:'About Kimberly',description:'A Lusaka-first women’s clothing and shoes boutique.'},
 '/help/': {title:'Customer care',description:'Find size, delivery, returns and contact information.'},
 '/404/': {title:'Page not found',description:'Return to the Kimberly Fashion collection.'},
};

export const productPath=id=>'/product/'+id+'/';
export const allPages={
 ...pageDetails,
 ...Object.fromEntries(products.map(p=>[productPath(p.id),{title:p.name,description:p.description}])),
};

export function resolveRoute(pathname) {
 const path=pathname.endsWith('/')?pathname:pathname+'/';
 if(Object.hasOwn(allPages,path)){
   const parts=path.match(/^\/product\/([a-z0-9-]+)\/$/);
   return {path,...allPages[path],product:parts?getProduct(parts[1]):null};
 }
 return {path:'/404/',...allPages['/404/'],product:null};
}
export function itemFromLegacyHash(hash) {
 const m=/^#product\/([a-z0-9-]+)$/.exec(hash);
 return m&&getProduct(m[1])?productPath(m[1]):null;
}
