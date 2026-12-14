import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {changeCart, safeCart, loadCatalog} from './catalog.js';
import {carePages,collectionPath,itemFromLegacyHash,resolveRoute,storePath} from './routes.js';
import {readLocal,writeLocal,makeDemoOrder,safeOrders,safeSaved} from './store.js';
import {Home,Collection,Product,Saved,Bag,Checkout,Confirmation,Orders} from './Shopping.jsx';
import {PayMobileMoney,TrackOrder} from './Payments.jsx';
import {About,Care} from './CustomerCare.jsx';
import {Icon,Logo,PageTitle,Empty} from './ui.jsx';
import './styles.css';

const headerLinks=[['Store',storePath],['About Us','/about/'],['Contact Us','/contact/'],['Track Order','/track-order/']];
const shopLinks=[['New In','new'],['Clothing','clothing'],['Shoes','shoes']];
const keys={cart:'kimberly-bag-v1',saved:'kimberly-saved-v1',orders:'kimberly-orders-v1'};
const root=createRoot(document.getElementById('root'));
const query=new URLSearchParams(window.location.search);

async function boot(){
 root.render(<><SiteHeader saved={0} count={0}/><main id="main" tabIndex="-1"><section className="wrap store-page"><p role="status" className="loading-store">Loading the Kimberly edit…</p></section></main><Footer/><MobileNav route={{path:location.pathname}} count={0}/></>);
 try{
  const response=await fetch('/data/catalog.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Catalogue unavailable');
  loadCatalog(await response.json());
 }catch{
  root.render(<><SiteHeader saved={0} count={0}/><main id="main" tabIndex="-1"><section className="wrap store-page"><PageTitle title="The catalogue couldn’t load"/><p role="alert">Try again in a moment.</p><button className="btn btn-solid mt-4" onClick={boot}>Try again</button></section></main><Footer/><MobileNav route={{path:location.pathname}} count={0}/></>);
  return;
 }
 const route=resolveRoute(window.location.pathname,query);
 const legacy=route.path==='/'?itemFromLegacyHash(window.location.hash):null;
 if(legacy){window.location.replace(legacy);return;}
 document.title=route.title+' | Kimberly Fashion';
 document.querySelector('meta[name="description"]')?.setAttribute('content',route.description);
 root.render(<App route={route}/>);
}

function SiteHeader({selected,saved,count}){
 const primaryLinks=headerLinks.map(([label,href])=><a className="nav-link" key={href} aria-current={selected===href?'page':undefined} href={href}>{label}</a>);
 return <><a className="skip" href="#main">Skip to content</a><div className="store-bar" id="top">Lusaka, Zambia <span aria-hidden="true">·</span> Private store preview</div>
 <header className="site-header"><div className="wrap header-grid">
 <details className="mobile-menu site-mobile-menu"><summary className="icon-btn" aria-label="Browse pages"><Icon name="menu"/></summary><nav aria-label="Mobile navigation">{primaryLinks}</nav></details>
 <nav className="main-nav" aria-label="Main navigation">{primaryLinks}</nav>
 <a href="/" className="home-logo" aria-label="Kimberly Fashion home"><Logo/></a>
 <div className="header-actions"><a className="icon-btn save-btn" aria-label={'Saved items, '+saved} href="/saved/"><Icon name="heart" cls={'h-5 w-5 '+(saved?'heart-filled':'')}/></a><a className="icon-btn bag-btn" aria-label={'Open shopping bag, '+count+' items'} href="/bag/"><Icon name="bag"/><span>{count}</span></a><a className="icon-btn header-search" aria-label="Search" aria-current={selected==='/search/'?'page':undefined} href="/search/"><Icon name="search"/></a></div>
 </div></header></>;
}
function Footer(){
 return <footer className="footer"><div className="wrap footer-inner multi-footer">
 <div><a href="/" aria-label="Kimberly Fashion home"><Logo white/></a><p>Women’s clothing &amp; shoes. Lusaka, Zambia.</p></div>
 <nav aria-label="Footer shop"><strong>Shop</strong><a href={storePath}>All items</a>{shopLinks.map(([label,id])=><a key={id} href={collectionPath(id)}>{label}</a>)}</nav>
 <nav aria-label="Footer customer care"><strong>Customer care</strong><a href="/help/">Help centre</a>{Object.entries(carePages).map(([path,page])=><a key={path} href={path}>{page.title}</a>)}</nav>
 <nav aria-label="Footer Kimberly"><strong>Kimberly Fashion</strong><a href="/about/">About us</a><a href="/saved/">Saved items</a><a href="/track-order/">Track order</a></nav>
 </div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Kimberly Fashion</span><span>Private preview · No live orders</span></div></footer>;
}
function App({route}){
 const [cart,setCart]=useState(()=>readLocal(keys.cart,safeCart));
 const [saved,setSaved]=useState(()=>readLocal(keys.saved,safeSaved));
 const [orders,setOrders]=useState(()=>readLocal(keys.orders,safeOrders));
 const count=cart.reduce((total,line)=>total+line.qty,0);
 const adjust=(id,size,delta)=>{const next=changeCart(cart,id,size,delta);writeLocal(keys.cart,next);setCart(next);};
 const toggleSaved=id=>{const next=saved.includes(id)?saved.filter(item=>item!==id):safeSaved([...saved,id]);writeLocal(keys.saved,next);setSaved(next);};
 const complete=method=>{
  const id='DEMO-'+Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
  const order=makeDemoOrder(cart,method,id,Date.now());
  if(!order)return;
  const next=safeOrders([order,...orders]);
  writeLocal(keys.orders,next);writeLocal(keys.cart,[]);
  setOrders(next);setCart([]);
  location.assign('/order-confirmation/?order='+id);
 };
 let page;
 if(route.product)page=<Product p={route.product} saved={saved} toggleSaved={toggleSaved} adjust={adjust}/>;
 else if(route.path==='/' )page=<Home saved={saved} toggleSaved={toggleSaved}/>;
 else if(route.path==='/search/'||route.collection)page=<Collection route={route} query={query} saved={saved} toggleSaved={toggleSaved}/>;
 else if(route.path==='/saved/')page=<Saved saved={saved} toggleSaved={toggleSaved}/>;
 else if(route.path==='/bag/')page=<Bag cart={cart} adjust={adjust}/>;
 else if(route.path==='/checkout/'||route.path==='/checkout/review/')page=<Checkout route={route} query={query} cart={cart} complete={complete}/>;
 else if(route.path==='/checkout/payment/')page=<PayMobileMoney cart={cart} query={query}/>;
 else if(route.path==='/track-order/')page=<TrackOrder orders={orders}/>;
 else if(route.path==='/order-confirmation/')page=<Confirmation query={query} orders={orders}/>;
 else if(route.path==='/orders/')page=<Orders orders={orders} clear={()=>{writeLocal(keys.orders,[]);setOrders([]);}}/>;
 else if(route.path==='/about/')page=<About/>;
 else if(route.path==='/help/'||Object.hasOwn(carePages,route.path))page=<Care route={route}/>;
 else page=<section className="wrap store-page"><PageTitle title="Page not found"/><Empty>We couldn’t find that page.</Empty></section>;
 return <><SiteHeader selected={route.collection||route.product?storePath:route.path} saved={saved.length} count={count}/><main id="main" tabIndex="-1">{page}</main><Footer/><MobileNav route={route} count={count}/></>;
}
function MobileNav({route,count}){
 const path=route.path.endsWith('/')?route.path:route.path+'/';
 const active=path==='/'?'home':
  route.product||route.collection||path==='/store/'?'store':
  path==='/saved/'?'heart':
  path==='/bag/'||path.startsWith('/checkout/')||path==='/order-confirmation/'?'bag':null;
 const links=[['home','Home','/'],['store','Store',storePath],['heart','Saved','/saved/'],['bag','Bag','/bag/']];
 return <nav className="mobile-bottom-nav" aria-label="Mobile shop tabs">{links.map(([icon,label,href])=><a href={href} key={icon} aria-current={icon===active?'page':undefined} aria-label={icon==='bag'&&count?label+', '+count+' '+(count===1?'item':'items'):undefined}>
 <span className="mobile-tab-icon"><Icon name={icon} cls="h-5 w-5"/>{icon==='bag'&&count>0&&<span className="mobile-tab-count" aria-hidden="true">{count>99?'99+':count}</span>}</span><span>{label}</span>
 </a>)}</nav>;
}
boot();
