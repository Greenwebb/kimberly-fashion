import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {getProduct, findProducts, changeCart, safeCart, money, cartSubtotal} from './catalog.js';
import {deliveryOptions, fitNotes, relatedProducts, safeSaved, makeDemoOrder, safeOrders, readLocal, writeLocal, productHash, productFromHash} from './store.js';
import {CustomerCare, SizeGuide} from './CustomerCare.jsx';
import './styles.css';

const media = f => import.meta.env.BASE_URL + 'media/' + f;
const paths = {
 search:<><circle cx="11" cy="11" r="6.6"/><path d="m16 16 4 4"/></>,
 bag:<><path d="M5 8h14l1.2 12H3.8L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
 heart:<path d="M20.8 8.8c0 4.6-8.8 9.4-8.8 9.4s-8.8-4.8-8.8-9.4a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z"/>,
 x:<path d="m6 6 12 12M18 6 6 18"/>, plus:<path d="M12 5v14M5 12h14"/>,minus:<path d="M5 12h14"/>,check:<path d="m5 12 4 4L19 6"/>,
 chevron:<path d="m7 10 5 5 5-5"/>, menu:<path d="M4 8h16M4 16h16"/>, hanger:<><path d="M10 7a2 2 0 1 1 3 2l-1 1v2"/><path d="m12 12-8 5a1 1 0 0 0 .5 2h15a1 1 0 0 0 .5-2l-8-5Z"/></>,
 pin:<><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></>,
};
function Icon({name,cls='h-5 w-5'}){return <svg className={cls} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>}
function Logo({white=false}){return <img className="logo" src={media(white?'kimberly-logo-white.svg':'kimberly-logo.svg')} alt="Kimberly Fashion" width="439" height="162"/>}
function Panel({title,onClose,children,wide=false}){
 const ref=useRef(null);
 useEffect(()=>{const el=ref.current;
 if(el&&!el.open)el.showModal();
 const old=document.body.style.overflow;
 document.body.style.overflow='hidden';
 return()=>{if(el?.open)el.close();document.body.style.overflow=old;};
 },[]);
 return <dialog ref={ref} className={'panel '+(wide?'panel-wide':'')} aria-label={title} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===ref.current)onClose();}}>
   <div className="panel-layout"><div className="panel-head"><h2>{title}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x"/></button></div>{children}</div>
 </dialog>;
}
function ProductImage({p, className=''}){return <img className={'product-image '+className} src={media(p.image)} alt={p.alt} width="512" height="512" loading="lazy"/>}
function ProductDetail({p,close,add,saved,toggleSaved,openProduct}){
 const [size,setSize]=useState(''),[error,setError]=useState(false);
 return <Panel title="Item details" onClose={close} wide><div className="item-layout"><ProductImage p={p}/>
 <div className="item-info"><span className="eyebrow">{p.style}</span><h3 className="display">{p.name}</h3><p className="item-price">{money(p.price)}</p><p className="muted">{p.description}</p>
 <div className="mt-5 flex items-center gap-2 text-sm"><span className="swatch" style={{background:p.swatch}}/>{p.colour}</div>
 <p className="mt-4 muted text-sm">{fitNotes[p.id]}</p>
 <fieldset className="mt-6"><legend className="font-bold text-sm">{p.type==='Shoes'?'Size (EU)':'Size'}</legend><div className="size-grid">{p.sizes.map(s=><button type="button" key={s} aria-pressed={size===s} className={'size '+(size===s?'selected':'')} onClick={()=>{setSize(s);setError(false);}}>{s}</button>)}</div></fieldset>
 {error&&<p role="alert" className="mt-2 text-sm font-bold">Choose a size first.</p>}
 <button type="button" className="btn btn-solid mt-5 w-full" onClick={()=>size?add(p.id,size):setError(true)}>Add to bag</button>
 <button type="button" className="btn btn-outline mt-2 w-full gap-2" aria-pressed={saved} onClick={()=>toggleSaved(p.id)}><Icon name="heart" cls={'h-5 w-5 '+(saved?'heart-filled':'')}/>{saved?'Saved to your list':'Save for later'}</button>
 <p className="mt-3 text-sm muted">Sample item. No real stock or payment.</p>
 <details className="item-guide"><summary>Size guide</summary><SizeGuide type={p.type}/></details>
 </div></div>
 <section className="related panel-content"><h3>Wear it with</h3><div className="related-grid">{relatedProducts(p.id).map(item=><a key={item.id} href={productHash(item.id)} onClick={e=>navigateItem(e,item.id,openProduct)}><ProductImage p={item}/><strong>{item.name}</strong><span>{money(item.price)}</span></a>)}</div></section>
 </Panel>;
}
function Cart({items,onClose,onChange,onCheckout}){
 const subtotal=cartSubtotal(items);
 return <Panel title="Your bag" onClose={onClose}>
 {items.length===0?<div className="p-7 text-center"><Icon name="bag" cls="mx-auto mb-4 h-8 w-8"/><p>Your bag is empty.</p><button className="btn btn-outline mt-5" onClick={onClose}>Keep browsing</button></div>:
 <><div className="cart-items">{items.map(l=>{const p=getProduct(l.id);return <div key={l.id+'-'+l.size} className="cart-line"><ProductImage p={p}/><div className="min-w-0"><h3 className="font-bold">{p.name}</h3><p className="text-sm muted">{p.colour} · Size {l.size}</p><div className="qty"><button onClick={()=>onChange(l.id,l.size,-1)} aria-label={'Decrease quantity of '+p.name}><Icon name="minus" cls="h-4 w-4"/></button><span aria-label="Quantity">{l.qty}</span><button disabled={l.qty>=9} onClick={()=>onChange(l.id,l.size,1)} aria-label={'Increase quantity of '+p.name}><Icon name="plus" cls="h-4 w-4"/></button></div></div><div className="text-right"><strong>{money(p.price*l.qty)}</strong><button className="remove" onClick={()=>onChange(l.id,l.size,-l.qty)}>Remove</button></div></div>})}</div>
 <div className="panel-bottom"><div className="flex justify-between text-lg font-bold"><span>Subtotal</span><span>{money(subtotal)}</span></div><p className="mt-1 text-sm muted">Sample prices in ZMW. No delivery fees are applied.</p><button className="btn btn-solid mt-5 w-full" onClick={onCheckout}>Preview checkout</button></div></>}
 </Panel>;
}
function OrderLines({items}) {
 return <ul className="order-lines">{items.map(l=><li key={l.id+'-'+l.size}><span>{getProduct(l.id).name} · {l.size} × {l.qty}</span><strong>{money(getProduct(l.id).price*l.qty)}</strong></li>)}</ul>;
}
function Checkout({items,onBack,onConfirm,onClose}){
 const [method,setMethod]=useState('delivery'),[review,setReview]=useState(false);
 const subtotal=cartSubtotal(items);
 return <Panel title={review?'Review demo order':'Checkout preview'} onClose={onClose}>
 <form className="panel-content" onSubmit={e=>{e.preventDefault();if(items.length){if(review)onConfirm(method);else setReview(true);}}}>
 <p className="demo-note">No order is sent and no payment is taken. Don’t enter any personal information.</p>
 <p className="checkout-step" aria-live="polite">{review?'Step 2 of 2 · Review':'Step 1 of 2 · Fulfilment'}</p>
 {review?<div className="checkout-summary"><strong>{deliveryOptions[method].label}</strong><button type="button" className="text-link" onClick={()=>setReview(false)}>Change</button></div>:
 <fieldset><legend className="font-bold">How would you receive it?</legend>
 {Object.entries(deliveryOptions).map(([key,value])=><label className="choice" key={key}><input type="radio" name="method" value={key} checked={method===key} onChange={()=>setMethod(key)}/><span>{value.label}</span></label>)}</fieldset>}
 <p className="mt-3 text-sm muted">{deliveryOptions[method].note}</p>
 <OrderLines items={items}/>
 <div className="checkout-summary"><span>Sample merchandise total</span><strong>{money(subtotal)}</strong></div>
 <p className="mt-2 text-sm muted">No delivery charge is simulated. Amount due now: K0.</p>
 <button className="btn btn-solid mt-6 w-full" type="submit" disabled={!items.length}>{review?'Complete demo order':'Review demo order'}</button>
 <button className="text-link mt-4" type="button" onClick={review?()=>setReview(false):onBack}>{review?'Back to fulfilment':'Back to bag'}</button></form></Panel>;
}
function DemoReceipt({order,close,shop,openOrders}) {
 return <Panel title="Demo order complete" onClose={close}><div className="panel-content">
 <div className="receipt-icon"><Icon name="check" cls="h-7 w-7"/></div>
 <h3 className="display text-4xl">That’s the full flow.</h3>
 <p className="mt-3 muted">Nothing was sent or charged. This receipt is saved only in this browser.</p>
 <div className="checkout-summary mt-4"><span>{order.id}</span><strong>{deliveryOptions[order.method].label}</strong></div>
 <OrderLines items={order.lines}/>
 <div className="checkout-summary"><span>Sample total</span><strong>{money(order.subtotal)}</strong></div>
 <button className="btn btn-solid mt-6 w-full" onClick={shop}>Back to shopping</button>
 <button className="text-link mt-4" onClick={openOrders}>View demo orders</button></div></Panel>;
}
function OrderHistory({orders,close,clear,shop}) {
 return <Panel title="Demo orders" onClose={close}><div className="panel-content">
 <p className="demo-note">These are tests, not customer orders. Only the five latest tests are kept in this browser.</p>
 {orders.length?<><ul className="history-list">{orders.map(order=><li key={order.id}><details><summary><span>{order.id}<small>{new Intl.DateTimeFormat('en-ZM',{dateStyle:'medium',timeZone:'Africa/Lusaka'}).format(order.time)} · {deliveryOptions[order.method].label}</small></span><strong>{money(order.subtotal)}</strong></summary><OrderLines items={order.lines}/></details></li>)}</ul><button className="text-link mt-4" onClick={clear}>Clear demo history</button></>:
 <><p className="mt-5 muted">No test orders yet.</p><button className="btn btn-outline mt-5" onClick={shop}>Browse the collection</button></>}
 </div></Panel>;
}
function navigateItem(event,id,open) {
 if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0)return;
 event.preventDefault();
 open(id);
}
function Saved({ids,close,open,toggle,shop}) {
 return <Panel title="Saved items" onClose={close}><div className="panel-content"><p className="muted">Private to this browser. No sign-in needed.</p>
 {ids.length?<ul className="saved-list">{ids.map(id=>{const item=getProduct(id);return <li key={id}><a href={productHash(id)} onClick={e=>navigateItem(e,id,open)}><ProductImage p={item}/><span><strong>{item.name}</strong><small>{money(item.price)}</small></span></a><button type="button" className="icon-btn" aria-label={'Remove '+item.name+' from saved items'} onClick={()=>toggle(id)}><Icon name="x"/></button></li>;})}</ul>:
 <><p className="mt-6">Your list is empty. Use the heart on any item to save it.</p><button className="btn btn-outline mt-5" onClick={shop}>Browse the collection</button></>}
 </div></Panel>;
}
function Search({close,onFind,initial}){
 const [input,setInput]=useState(initial);
 const suggestions=findProducts('All',input).slice(0,4);
 return <Panel title="Search the collection" onClose={close}><div className="panel-content">
 <form onSubmit={e=>{e.preventDefault();onFind(input.trim());}}><label className="font-bold" htmlFor="search-field">Find clothing or shoes</label><div className="search-field"><Icon name="search"/><input id="search-field" autoFocus value={input} onChange={e=>setInput(e.target.value)} placeholder="Try blazer or slingback"/></div>
 <button className="btn btn-solid mt-3 w-full" type="submit">Show results</button></form>
 <ul className="mt-5">{input.trim()?suggestions.map(p=><li key={p.id}><button className="text-link my-2" onClick={()=>onFind(p.name)}>{p.name}</button></li>):['Clothing','Shoes','Tailoring'].map(s=><li key={s}><button className="text-link my-2" onClick={()=>onFind(s)}>{s}</button></li>)}</ul>
 </div></Panel>;
}
const keys={cart:'kimberly-bag-v1',saved:'kimberly-saved-v1',orders:'kimberly-orders-v1'};
const categories=['New In','Clothing','Shoes'];
const initialPanel=()=>{const id=productFromHash(window.location.hash);return id?{name:'product',id}:null;};
function App(){
 const [category,setCategory]=useState('All'),[query,setQuery]=useState(''),[sort,setSort]=useState('featured');
 const [cart,setCart]=useState(()=>readLocal(keys.cart,safeCart)),[saved,setSaved]=useState(()=>readLocal(keys.saved,safeSaved)),[orders,setOrders]=useState(()=>readLocal(keys.orders,safeOrders)),[panel,setPanel]=useState(initialPanel),[receipt,setReceipt]=useState(null);
 const visible=findProducts(category,query,sort), count=cart.reduce((total,l)=>total+l.qty,0);
 useEffect(()=>writeLocal(keys.cart,cart),[cart]);
 useEffect(()=>writeLocal(keys.saved,saved),[saved]);
 useEffect(()=>writeLocal(keys.orders,orders),[orders]);
 useEffect(()=>{
   const sync=()=>{const current=initialPanel();setPanel(prev=>current??(prev?.name==='product'?null:prev));};
   window.addEventListener('hashchange',sync);
   window.addEventListener('popstate',sync);
   return ()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync);};
 },[]);
 const removeProductHash=()=>{if(productFromHash(location.hash))history.replaceState(null,'','#collection');};
 const close=()=>{removeProductHash();setPanel(null);};
 const openProduct=id=>{
   if(!getProduct(id))return;
   if(productFromHash(location.hash))history.replaceState(null,'',productHash(id));
   else history.pushState(null,'',productHash(id));
   setPanel({name:'product',id});
 };
 const shop=(filter='All',search='')=>{
   setCategory(filter);setQuery(search);setSort('featured');close();
   requestAnimationFrame(()=>document.getElementById('collection')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
 };
 const adjust=(id,size,delta)=>setCart(items=>changeCart(items,id,size,delta));
 const toggleSaved=id=>setSaved(list=>list.includes(id)?list.filter(x=>x!==id):safeSaved([...list,id]));
 const complete=method=>{
   const id='DEMO-'+Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
   const order=makeDemoOrder(cart,method,id,Date.now());
   if(!order)return;
   setOrders(previous=>safeOrders([order,...previous]));
   setReceipt(order);setCart([]);setPanel({name:'receipt'});
 };
 return <>
 <a className="skip" href="#collection">Skip to collection</a>
 <div className="store-bar" id="top">Lusaka, Zambia <span aria-hidden="true">·</span> Private store preview</div>
 <header className="site-header"><div className="wrap header-grid">
 <button className="icon-btn mobile-menu" onClick={()=>setPanel({name:'menu'})} aria-label="Open menu"><Icon name="menu"/></button>
 <nav className="main-nav" aria-label="Shop categories">{categories.map(n=><button className="nav-link" key={n} onClick={()=>shop(n)}>{n}</button>)}</nav>
 <a href="#top" className="home-logo" aria-label="Kimberly Fashion home"><Logo/></a>
 <div className="header-actions"><button className="icon-btn" onClick={()=>setPanel({name:'search'})} aria-label="Search"><Icon name="search"/></button>
 <button className="icon-btn save-btn" onClick={()=>setPanel({name:'saved'})} aria-label={'Saved items, '+saved.length}><Icon name="heart" cls={'h-5 w-5 '+(saved.length?'heart-filled':'')}/></button>
 <button className="icon-btn bag-btn" onClick={()=>setPanel({name:'bag'})} aria-label={'Open shopping bag, '+count+' items'}><Icon name="bag"/><span>{count}</span></button></div>
 </div></header>
 <main>
 <section className="wrap hero"><div className="hero-copy">
 <span className="eyebrow kicker">The Lusaka Edit</span>
 <h1 className="display">Good style.<br/>Any day.</h1>
 <p>Polished clothing and shoes for workdays, weekends and wherever the evening takes you.</p>
 <div className="flex flex-wrap items-center gap-4 sm:gap-6"><button className="btn btn-solid" onClick={()=>shop()}>Shop the collection</button><button className="text-link" onClick={()=>shop('Shoes')}>Explore shoes</button></div>
 </div><div className="hero-media"><img src={media('hero.webp')} alt="Model wearing charcoal tailoring in a bright architectural courtyard" width="1440" height="960" fetchPriority="high"/><span>THE KIMBERLY EDIT</span></div></section>
 <div className="wrap intro-line"><span><Icon name="hanger"/> Clothing &amp; shoes, styled together</span><span><Icon name="pin"/> A Lusaka-first boutique</span></div>
 <section className="wrap collection" id="collection" tabIndex="-1">
 <div className="section-heading"><div><span className="eyebrow kicker">Shop the edit</span><h2 className="display">{category==='New In'?'New in':'The collection'}</h2></div><p>A first look at the pieces and pairings Kimberly Fashion could carry.</p></div>
 <div className="filters"><div className="flex flex-wrap gap-2" aria-label="Filter collection">{['All',...categories].map(c=><button key={c} className={'filter '+(category===c?'active':'')} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c==='All'?'Shop all':c}</button>)}</div><label className="sort-label"><span>Sort by</span><span className="select-wrap"><select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="price-up">Price: low to high</option><option value="price-down">Price: high to low</option></select><Icon name="chevron" cls="h-4 w-4"/></span></label></div>
 <div className="result-line" aria-live="polite">{visible.length} {visible.length===1?'item':'items'}{query&&<> for “{query}” <button className="text-link ml-2" onClick={()=>setQuery('')}>Clear search</button></>}<span className="ml-auto">Sample items and prices</span></div>
 {visible.length?<div className="product-grid">{visible.map(p=><article className="product" key={p.id}>
 <div className="product-photo-wrap"><a className="product-photo" aria-label={'View '+p.name} href={productHash(p.id)} onClick={e=>navigateItem(e,p.id,openProduct)}><ProductImage p={p}/><span className="quick" aria-hidden="true">View item <Icon name="plus" cls="h-4 w-4"/></span></a><button className="card-heart icon-btn" aria-pressed={saved.includes(p.id)} aria-label={(saved.includes(p.id)?'Unsave ':'Save ')+p.name} onClick={()=>toggleSaved(p.id)}><Icon name="heart" cls={'h-5 w-5 '+(saved.includes(p.id)?'heart-filled':'')}/></button></div>
 <div className="product-body"><div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1"><h3><a href={productHash(p.id)} onClick={e=>navigateItem(e,p.id,openProduct)}>{p.name}</a></h3><strong>{money(p.price)}</strong></div><p><span className="swatch" style={{background:p.swatch}}/>{p.colour}</p></div>
 </article>)}</div>:<div className="empty"><p>No items match those filters.</p><button className="btn btn-outline mt-4" onClick={()=>shop()}>See all items</button></div>}
 </section>
 <section className="wrap pair" id="style">
 <div className="pair-image"><img src={media('trousers.webp')} alt="Pearl grey tailored trousers" width="512" height="512" loading="lazy"/></div><div className="pair-copy"><span className="eyebrow kicker">The styling note</span><h2 className="display">One look.<br/>Two ways to wear it.</h2><p>Start with a clean trouser and a structured layer. Add slingbacks for dinner or switch to sneakers for a relaxed Saturday.</p><button className="btn btn-outline" onClick={()=>shop('Shoes')}>Find your finishing pair</button></div>
 </section>
 <section className="wrap brand" id="about"><span className="eyebrow kicker">About Kimberly</span><div><h2 className="display">Well dressed.<br/>Still yourself.</h2><p>Kimberly Fashion brings clothing and shoes together so it’s easier to find a whole look. We’re starting in Lusaka with pieces you can dress up, dress down and wear on repeat.</p><button className="text-link" onClick={()=>shop('New In')}>See what’s new</button></div></section>
 <CustomerCare icon={Icon} openGuide={()=>setPanel({name:'guide'})} openOrders={()=>setPanel({name:'orders'})}/>
 </main>
 <footer className="footer"><div className="wrap footer-inner"><div><Logo white/><p>Women’s clothing &amp; shoes. Lusaka, Zambia.</p></div><nav aria-label="Footer"><button onClick={()=>shop()}>Shop</button><button onClick={()=>shop('Clothing')}>Clothing</button><button onClick={()=>shop('Shoes')}>Shoes</button><a href="#about">About Kimberly</a><a href="#help">Customer care</a><button onClick={()=>setPanel({name:'orders'})}>Demo orders</button></nav></div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Kimberly Fashion</span><span>Private preview · No live orders</span></div></footer>
 {panel?.name==='product'&&<ProductDetail key={panel.id} p={getProduct(panel.id)} close={close} saved={saved.includes(panel.id)} toggleSaved={toggleSaved} openProduct={openProduct} add={(id,size)=>{adjust(id,size,1);removeProductHash();setPanel({name:'bag'});}}/>}
 {panel?.name==='bag'&&<Cart items={cart} onClose={close} onChange={adjust} onCheckout={()=>setPanel({name:'checkout'})}/>}
 {panel?.name==='checkout'&&<Checkout items={cart} onBack={()=>setPanel({name:'bag'})} onConfirm={complete} onClose={close}/>}
 {panel?.name==='receipt'&&<DemoReceipt order={receipt} close={close} shop={()=>shop()} openOrders={()=>setPanel({name:'orders'})}/>}
 {panel?.name==='orders'&&<OrderHistory orders={orders} close={close} shop={()=>shop()} clear={()=>setOrders([])}/>}
 {panel?.name==='saved'&&<Saved ids={saved} close={close} open={openProduct} toggle={toggleSaved} shop={()=>shop()}/>}
 {panel?.name==='guide'&&<Panel title="Size guide" onClose={close}><div className="panel-content"><SizeGuide/></div></Panel>}
 {panel?.name==='search'&&<Search close={close} initial={query} onFind={q=>shop('All',q)}/>}
 {panel?.name==='menu'&&<Panel title="Shop Kimberly" onClose={close}><nav className="panel-content menu-links">{categories.map(n=><button key={n} onClick={()=>shop(n)}>{n}</button>)}<a href="#about" onClick={close}>About Kimberly</a><a href="#help" onClick={close}>Customer care</a><button onClick={()=>setPanel({name:'orders'})}>Demo orders</button></nav></Panel>}
 </>;
}
createRoot(document.getElementById('root')).render(<App/>);
