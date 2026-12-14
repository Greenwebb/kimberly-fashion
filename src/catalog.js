const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const label = (value,max=100) => typeof value==='string' && value.trim().length>0 && value.length<=max;
let byId=new Map();
export let products=Object.freeze([]);

export function loadCatalog(payload){
 if(payload?.currency!=='ZMW'||!Array.isArray(payload.products))throw new Error('Invalid catalogue format');
 const ids=new Set();
 const next=payload.products.map(row=>{
  if(!row||!label(row.id,80)||!slug.test(row.id)||ids.has(row.id)||!label(row.name)||!['Clothing','Shoes'].includes(row.type)||
     !label(row.style)||!Number.isSafeInteger(row.price)||row.price<0||row.price>1e7||!label(row.colour)||
     typeof row.swatch!=='string'||!/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(row.swatch)||
     !Array.isArray(row.sizes)||!row.sizes.length||!row.sizes.every(v=>label(v,12))||
     typeof row.image!=='string'||!(/^[A-Za-z0-9_-]+\.(webp|png|jpe?g|avif)$/i.test(row.image))||
     !label(row.alt,200)||!label(row.description,1500))throw new Error('Invalid product record');
  ids.add(row.id);
  return Object.freeze({
   id:row.id,name:row.name,type:row.type,style:row.style,price:row.price,colour:row.colour,swatch:row.swatch,
   sizes:Object.freeze([...new Set(row.sizes)]),image:row.image,alt:row.alt,description:row.description,newIn:row.newIn===true,
   fitNote:label(row.fitNote,500)?row.fitNote:'',
   relatedIds:Object.freeze(Array.isArray(row.relatedIds)?[...new Set(row.relatedIds.filter(x=>label(x,80)&&slug.test(x)&&x!==row.id))].slice(0,4):[]),
  });
 });
 products=Object.freeze(next);
 byId=new Map(products.map(p=>[p.id,p]));
 return products;
}
export const getProduct=id=>byId.get(id);
export const money = n => 'K' + new Intl.NumberFormat('en-ZM',{maximumFractionDigits:0}).format(n);
export function findProducts(category='All', query='', sort='featured'){
 const aliases={slingbacks:'slingback',blazers:'blazer',shirts:'shirt',sneaker:'sneaker',dresses:'dress',grey:'gray'};
 const normalize=text=>text.toLowerCase().replaceAll('grey','gray');
 const words=normalize(query).trim().split(/\s+/).filter(Boolean).map(w=>aliases[w]??w);
 const list=products.filter(p => (category==='All'||(category==='New In'&&p.newIn)||p.type===category)&&words.every(w=>normalize([p.name,p.type,p.style,p.colour,p.description].join(' ')).includes(w)));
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
