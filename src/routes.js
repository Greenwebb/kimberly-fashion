import { getProduct } from './catalog.js';

export const shopPages = {
 '/store/': {title:'The collection',category:'All', description:'Polished clothing and shoes, selected to wear together.'},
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
 '/checkout/payment/': {title:'Mobile money checkout',description:'Pay a sandbox order with Zambian mobile money.'},
 '/track-order/': {title:'Track order',description:'Look up a Kimberly Fashion order using its reference.'},
 '/order-confirmation/': {title:'Demo order confirmation',description:'View confirmation for a simulated order.'},
 '/orders/': {title:'Demo orders',description:'View locally saved test receipts.'},
 '/about/': {title:'About Kimberly',description:'A Lusaka-first women’s clothing and shoes boutique.'},
 '/help/': {title:'Customer care',description:'Find size, delivery, returns and contact information.'},
 '/404/': {title:'Page not found',description:'Return to the Kimberly Fashion collection.'},
};

export const storePath='/store';
const collections={all:'/store/',new:'/new-in/',clothing:'/clothing/',shoes:'/shoes/'};
export const collectionPath=id=>id==='all'?storePath:storePath+'?collection='+id;
export const collectionLinks=Object.entries(collections).map(([id,key])=>({id,href:collectionPath(id),title:shopPages[key].title}));
export const productPath=id=>storePath+'/'+id;
export const allPages={...pageDetails,'/shop/':shopPages['/store/']};

export function resolveRoute(pathname,query=new URLSearchParams()){
 const path=pathname.endsWith('/')?pathname:pathname+'/';
 if(path==='/store/'||path==='/shop/'){
  const item=query.get('item');
  if(item)return productRoute(item);
  const selected=query.get('collection')??'all';
  const collection=Object.hasOwn(collections,selected)?selected:'all';
  return {path:'/store/',...shopPages[collections[collection]],collection,product:null};
 }
 const entry=path.match(/^\/(?:store|product)\/([a-z0-9-]+)\/$/);
 if(entry)return productRoute(entry[1]);
 if(Object.hasOwn(allPages,path)){
  const collection=Object.keys(collections).find(id=>collections[id]===path);
  return {path,...allPages[path],product:null,collection};
 }
 return notFound();
}
function productRoute(id){
 const product=getProduct(id);
 return product?{path:productPath(id),title:product.name,description:product.description,product}:notFound();
}
const notFound=()=>({path:'/404/',...allPages['/404/'],product:null});

export function itemFromLegacyHash(hash) {
 const m=/^#product\/([a-z0-9-]+)$/.exec(hash);
 return m&&getProduct(m[1])?productPath(m[1]):null;
}
