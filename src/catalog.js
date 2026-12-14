export const products = [
 {id:'column-blazer', name:'The Column Blazer', type:'Clothing', style:'Tailoring', price:1190, colour:'Charcoal', swatch:'#333333', sizes:['XS','S','M','L','XL'], image:'blazer.webp', alt:'Charcoal tailored blazer over a white top', description:'A clean, single-breasted blazer with a relaxed shoulder. Layer it over a simple tee for the day or satin for dinner.'},
 {id:'after-dark-midi', name:'The After Dark Midi', type:'Clothing', style:'Dresses', price:980, colour:'Graphite', swatch:'#454545', sizes:['XS','S','M','L'], image:'dress.webp', alt:'Graphite sleeveless satin midi dress', description:'An understated satin midi that makes a complete look with minimal styling. Try it with a simple slingback.'},
 {id:'point-slingback', name:'The Point Slingback', type:'Shoes', style:'Heels', price:790, colour:'Black', swatch:'#1f1f1f', sizes:['36','37','38','39','40','41'], image:'heels.webp', alt:'Black pointed-toe slingback shoes', description:'A sharp pointed toe and a simple slingback strap. An easy finishing touch for tailored trousers or an evening dress.'},
 {id:'wide-leg-trouser', name:'The Wide Leg Trouser', type:'Clothing', style:'Tailoring', price:810, colour:'Pearl Grey', swatch:'#a6a6a6', sizes:['XS','S','M','L','XL'], image:'trousers.webp', alt:'Pearl grey high-waisted wide-leg trousers', description:'A high waist and a generous straight drape. Wear it with a crisp shirt, a fitted top or the Column Blazer.'},
 {id:'court-sneaker', name:'The Court Sneaker', type:'Shoes', style:'Sneakers', price:850, colour:'White', swatch:'#fff', sizes:['36','37','38','39','40','41'], image:'sneakers.webp', alt:'White low-top lace-up sneakers', description:'A clean low-top that softens a tailored look and works just as well with denim.'},
 {id:'poplin-shirt', name:'The Poplin Shirt', type:'Clothing', style:'Shirts', price:640, colour:'White', swatch:'#fff', sizes:['XS','S','M','L','XL'], image:'shirt.webp', alt:'White poplin shirt with a crisp collar', description:'A relaxed white shirt with a crisp collar. Tuck it in for a sharper silhouette or wear it loose over trousers.'},
];
const newEditIds = ['column-blazer','after-dark-midi','point-slingback'];
const byId = new Map(products.map(p => [p.id,p]));
export const getProduct = id => byId.get(id);
export const money = n => 'K' + new Intl.NumberFormat('en-ZM',{maximumFractionDigits:0}).format(n);
export function findProducts(category='All', query='', sort='featured'){
 const aliases={slingbacks:'slingback',blazers:'blazer',shirts:'shirt',sneaker:'sneaker',dresses:'dress',grey:'gray'};
 const normalize=text=>text.toLowerCase().replaceAll('grey','gray');
 const words=normalize(query).trim().split(/\s+/).filter(Boolean).map(w=>aliases[w]??w);
 const list=products.filter(p => (category==='All'||(category==='New In'&&newEditIds.includes(p.id))||p.type===category)&&words.every(w=>normalize([p.name,p.type,p.style,p.colour,p.description].join(' ')).includes(w)));
 if(sort==='price-up') list.sort((a,b)=>a.price-b.price);
 if(sort==='price-down') list.sort((a,b)=>b.price-a.price);
 return list;
}
export function safeCart(value){
 if(!Array.isArray(value))return [];
 const out=[];
 for(const line of value){const p=getProduct(line?.id);
 if(!p?.sizes.includes(line?.size)||!Number.isInteger(line?.qty)||line.qty<1)continue;
 const prev=out.find(x=>x.id===p.id&&x.size===line.size);
 if(prev)prev.qty=Math.min(9,prev.qty+line.qty);else out.push({id:p.id,size:line.size,qty:Math.min(9,line.qty)});
 }
 return out;
}
export function changeCart(cart,id,size,delta){
 const p=getProduct(id); if(!p?.sizes.includes(size)||!Number.isInteger(delta))return cart;
 const old=cart.find(x=>x.id===id&&x.size===size);
 if(!old)return delta>0?[...cart,{id,size,qty:Math.min(9,delta)}]:cart;
 const next=old.qty+delta;
 return next<1?cart.filter(x=>x!==old):cart.map(x=>x===old?{...x,qty:Math.min(next,9)}:x);
}
export const cartSubtotal=cart=>cart.reduce((total,line)=>total+(getProduct(line.id)?.price??0)*line.qty,0);
