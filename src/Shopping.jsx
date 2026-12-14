import React, {useState} from 'react';
import {cartSubtotal, findProducts, getProduct, money} from './catalog.js';
import {relatedProducts, deliveryOptions} from './store.js';
import {usePaymentMode} from './Payments.jsx';
import {productPath, collectionLinks, collectionPath, storePath} from './routes.js';
import {Empty, Icon, media, PageTitle, ProductImage} from './ui.jsx';

export function ProductGrid({items,saved,toggleSaved}) {
 return <div className="product-grid">{items.map(p=><article className="product" key={p.id}>
  <div className="product-photo-wrap"><a className="product-photo" aria-label={'View '+p.name} href={productPath(p.id)}><ProductImage product={p}/><span className="quick" aria-hidden="true">View item <Icon name="plus" cls="h-4 w-4"/></span></a>
  <button className="card-heart icon-btn" type="button" aria-pressed={saved.includes(p.id)} aria-label={(saved.includes(p.id)?'Unsave ':'Save ')+p.name} onClick={()=>toggleSaved(p.id)}><Icon name="heart" cls={'h-5 w-5 '+(saved.includes(p.id)?'heart-filled':'')}/></button></div>
  <div className="product-body"><div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1"><h3><a href={productPath(p.id)}>{p.name}</a></h3><strong>{money(p.price)}</strong></div><p><span className="swatch" style={{background:p.swatch}}/>{p.colour}</p></div>
 </article>)}</div>;
}

export function Home({saved,toggleSaved}) {
 return <>
  <section className="wrap hero"><div className="hero-copy"><span className="eyebrow kicker">The Lusaka Edit</span>
  <h1 className="display">Good style.<br/>Any day.</h1><p>Polished clothing and shoes for workdays, weekends and wherever the evening takes you.</p>
  <div className="flex flex-wrap items-center gap-4 sm:gap-6"><a className="btn btn-solid" href={storePath}>Shop the collection</a><a className="text-link" href={collectionPath('shoes')}>Explore shoes</a></div></div>
  <div className="hero-media"><img src={media('hero.webp')} alt="Model wearing charcoal tailoring in a bright architectural courtyard" width="1440" height="960" fetchPriority="high"/><span>THE KIMBERLY EDIT</span></div></section>
  <div className="wrap intro-line"><span><Icon name="hanger"/> Clothing &amp; shoes, styled together</span><span><Icon name="pin"/> A Lusaka-first boutique</span></div>
  <section className="wrap collection"><div className="section-heading"><div><span className="eyebrow kicker">Featured edit</span><h2 className="display">New in</h2></div><a className="text-link" href={collectionPath('new')}>View all new arrivals</a></div>
  <div className="featured-grid"><ProductGrid items={findProducts('New In')} saved={saved} toggleSaved={toggleSaved}/></div></section>
  <section className="wrap pair"><div className="pair-image"><img src={media('trousers.webp')} alt="Pearl grey tailored trousers" width="512" height="512" loading="lazy"/></div><div className="pair-copy"><span className="eyebrow kicker">The styling note</span><h2 className="display">One look.<br/>Two ways to wear it.</h2><p>Start with a clean trouser and a structured layer. Add slingbacks for dinner or switch to sneakers for a relaxed Saturday.</p><a className="btn btn-outline" href={collectionPath('shoes')}>Find your finishing pair</a></div></section>
  <section className="wrap brand"><span className="eyebrow kicker">About Kimberly</span><div><h2 className="display">Well dressed.<br/>Still yourself.</h2><p>A Lusaka-first women’s boutique for looks you can dress up, dress down and wear on repeat.</p><a className="text-link" href="/about/">Meet Kimberly Fashion</a></div></section>
 </>;
}

export function Collection({route,query,saved,toggleSaved}) {
 const search=route.path==='/search/';
 const term=search?(query.get('q')??'').trim().slice(0,100):'';
 const order=query.get('sort');
 const sort=['price-up','price-down'].includes(order)?order:'featured';
 const items=(search&&!term)?[]:findProducts(route.category??'All',term,sort);
 const collection=route.collection??'all';
 return <section className="wrap store-page">
 <PageTitle title={route.title} label={search?'Find a style':'Shop Kimberly'} description={route.description}/>
 {search&&<form method="get" action="/search/" className="search-page-form"><label htmlFor="search-page">What are you looking for?</label><div><div className="search-field"><Icon name="search"/><input id="search-page" name="q" type="search" placeholder="Try blazer or slingback" defaultValue={term} maxLength={100} required/></div><button className="btn btn-solid" type="submit">Search</button></div></form>}
 <div className="filters">
 <nav className="collection-links" aria-label="Collections">{collectionLinks.map(item=><a key={item.id} className={'filter '+(!search&&collection===item.id?'active':'')} href={item.href} aria-current={!search&&collection===item.id?'page':undefined}>{item.id==='all'?'Shop all':item.title}</a>)}</nav>
 {(!search||term)&&<form className="sort-form" method="get" action={search?route.path:storePath}>
 {!search&&collection!=='all'&&<input type="hidden" name="collection" value={collection}/>}
 {search&&<input type="hidden" name="q" value={term}/>}
 <label className="sort-label"><span>Sort by</span><span className="select-wrap"><select defaultValue={sort} name="sort" aria-label="Sort products"><option value="featured">Featured</option><option value="price-up">Price: low to high</option><option value="price-down">Price: high to low</option></select><Icon name="chevron" cls="h-4 w-4"/></span></label><button type="submit" className="filter">Apply</button></form>}
 </div>
 <div className="result-line">{(!search||term)?<>{items.length} {items.length===1?'item':'items'}{term&&' for “'+term+'”'}</>:<>Try a product name, a colour or a style.</>}<span>Sample items and prices</span></div>
 {items.length?<ProductGrid items={items} saved={saved} toggleSaved={toggleSaved}/>:(!search||term)&&<Empty>No items match those filters.</Empty>}
 </section>;
}

export function Product({p,saved,toggleSaved,adjust}) {
 const [size,setSize]=useState(''),[error,setError]=useState(false);
 const related=relatedProducts(p.id);
 return <div className="wrap store-page"><nav className="crumb" aria-label="Breadcrumb"><a href={storePath}>Shop</a><span>/</span><a href={collectionPath(p.type==='Shoes'?'shoes':'clothing')}>{p.type}</a><span>/</span><span>{p.name}</span></nav>
 <div className="product-page"><ProductImage product={p} lazy={false}/><section className="product-copy"><PageTitle title={p.name} label={p.style}/><p className="item-price">{money(p.price)}</p><p className="muted">{p.description}</p>
 <p className="mt-5 flex items-center gap-2"><span className="swatch" style={{background:p.swatch}}/>{p.colour}</p>{p.fitNote&&<p className="mt-4 muted">{p.fitNote}</p>}
 <div className="mt-6 flex flex-wrap items-start justify-between gap-3"><fieldset><legend className="font-bold">{p.type==='Shoes'?'Size (EU)':'Size'}</legend><div className="size-grid">{p.sizes.map(s=><button type="button" key={s} className={'size '+(size===s?'selected':'')} aria-pressed={s===size} onClick={()=>{setSize(s);setError(false);}}>{s}</button>)}</div></fieldset><a className="text-link" href="/size-guide/">Size guide</a></div>
 {error&&<p className="mt-3 font-bold" role="alert">Choose a size first.</p>}
 <button className="btn btn-solid mt-5 w-full" onClick={()=>{if(!size){setError(true);return;}adjust(p.id,size,1);location.assign('/bag/');}}>Add to bag</button>
 <button className="btn btn-outline mt-2 w-full gap-2" aria-pressed={saved.includes(p.id)} onClick={()=>toggleSaved(p.id)}><Icon name="heart" cls={'h-5 w-5 '+(saved.includes(p.id)?'heart-filled':'')}/>{saved.includes(p.id)?'Saved to your list':'Save for later'}</button>
 <p className="mt-4 text-sm muted">Sample item. No real stock or payment.</p></section></div>
 {related.length>0&&<section className="product-pairings"><div className="section-heading"><div><span className="eyebrow kicker">Complete the look</span><h2 className="display">Wear it with</h2></div></div><ProductGrid items={related} saved={saved} toggleSaved={toggleSaved}/></section>}</div>;
}

export function Saved({saved,toggleSaved}) {
 return <section className="wrap store-page"><PageTitle title="Saved items" label="Your edit" description="This list stays in this browser. No account is required."/>
 {saved.length?<ProductGrid items={saved.map(getProduct)} saved={saved} toggleSaved={toggleSaved}/>:<Empty>Your list is empty. Use a heart on any item to keep it here.</Empty>}</section>;
}

export function Bag({cart,adjust}) {
 return <section className="wrap store-page"><PageTitle title="Your bag" label="Your selection"/>
 {!cart.length?<Empty>Your bag is empty.</Empty>:<div className="order-layout"><div className="bag-lines">
 {cart.map(l=>{const p=getProduct(l.id);const label=p.name+', size '+l.size;return <article className="cart-line" key={l.id+'-'+l.size}><a href={productPath(p.id)}><ProductImage product={p}/></a><div className="min-w-0"><h2 className="font-bold"><a href={productPath(p.id)}>{p.name}</a></h2><p className="text-sm muted">{p.colour} · Size {l.size}</p>
 <div className="qty"><button aria-label={'Decrease quantity of '+label} onClick={()=>adjust(l.id,l.size,-1)}><Icon name="minus" cls="h-4 w-4"/></button><span>{l.qty}</span><button disabled={l.qty>=9} aria-label={'Increase quantity of '+label} onClick={()=>adjust(l.id,l.size,1)}><Icon name="plus" cls="h-4 w-4"/></button></div></div><div><strong>{money(p.price*l.qty)}</strong><button className="remove" aria-label={'Remove '+label} onClick={()=>adjust(l.id,l.size,-l.qty)}>Remove</button></div></article>;})}</div>
 <aside className="order-box"><h2>Order summary</h2><div className="checkout-summary"><span>Subtotal</span><strong>{money(cartSubtotal(cart))}</strong></div><p className="mt-2 muted">Illustrative prices only. No delivery fee is applied in this demo.</p><a className="btn btn-solid mt-5 w-full" href="/checkout/">Preview checkout</a><a className="text-link mt-4 inline-block" href={storePath}>Continue shopping</a></aside></div>}
 </section>;
}

export function OrderLines({items}) {
 return <ul className="order-lines">{items.map(l=><li key={l.id+'-'+l.size}><span>{getProduct(l.id).name} · {l.size} × {l.qty}</span><strong>{money(getProduct(l.id).price*l.qty)}</strong></li>)}</ul>;
}
export function Checkout({route,query,cart,complete}) {
 const review=route.path==='/checkout/review/';
 const candidate=query.get('method');
 const method=Object.hasOwn(deliveryOptions,candidate)?candidate:'delivery';
 const [choice,setChoice]=useState(method);
 const paymentMode=usePaymentMode();
 const sandbox=paymentMode==='sandbox';
 return <section className="wrap store-page"><PageTitle title={route.title} label={review?'Checkout · Step 2 of 2':'Checkout · Step 1 of 2'}/>
 {!cart.length?<Empty href="/bag/" action="Go to your bag">There are no items to check out.</Empty>:<div className="order-layout">
 <div><p className="demo-note">{sandbox?'This is a Flutterwave sandbox test. No real money is charged.':'This is a demo. No order, payment or personal information is sent.'}</p>
 {review?<div className="checkout-block"><h2>{deliveryOptions[method].label}</h2><p className="muted">{deliveryOptions[method].note}</p><a className="text-link inline-block mt-4" href={'/checkout/?method='+method}>Change fulfilment</a></div>:
 <form action="/checkout/review/" method="get" id="fulfilment" className="checkout-block"><fieldset><legend className="font-bold">How would you receive it?</legend>
 {Object.entries(deliveryOptions).map(([key,value])=><label className="choice" key={key}><input type="radio" name="method" value={key} checked={choice===key} onChange={()=>setChoice(key)}/>{value.label}</label>)}</fieldset><p className="mt-3 muted">{deliveryOptions[choice].note}</p></form>}
 </div><aside className="order-box"><h2>Order summary</h2><OrderLines items={cart}/><div className="checkout-summary"><span>Sample total</span><strong>{money(cartSubtotal(cart))}</strong></div><p className="mt-2 muted">Mobile money only. No card payments. {!sandbox&&'Amount due now: K0.'}</p>
 {review?(sandbox?<a className="btn btn-solid mt-5 w-full" href={'/checkout/payment/?method='+method}>Continue to mobile money</a>:<button type="button" className="btn btn-solid mt-5 w-full" onClick={()=>complete(method)} disabled={paymentMode==='loading'}>{paymentMode==='loading'?'Checking payment options…':'Complete demo order'}</button>):<button form="fulfilment" type="submit" className="btn btn-solid mt-5 w-full">Review demo order</button>}
 <a href="/bag/" className="text-link mt-4 inline-block">Back to bag</a></aside></div>}
 </section>;
}
export function Confirmation({query,orders}) {
 const order=orders.find(o=>o.id===query.get('order'));
 return <section className="wrap store-page"><PageTitle title={order?'Demo order complete':'Demo order confirmation'} label="Test checkout"/>
 {!order?<Empty href="/orders/" action="View demo orders">This receipt isn’t available in this browser.</Empty>:<div className="order-box receipt-box"><div className="receipt-icon"><Icon name="check" cls="h-7 w-7"/></div><p>Nothing was sent or charged. This receipt is saved only in this browser.</p><div className="checkout-summary mt-4"><span>{order.id}</span><strong>{deliveryOptions[order.method].label}</strong></div><OrderLines items={order.lines}/><div className="checkout-summary"><span>Sample total</span><strong>{money(order.subtotal)}</strong></div><div className="receipt-actions"><a className="btn btn-solid" href={storePath}>Back to shopping</a><a className="text-link" href="/orders/">View demo orders</a></div></div>}
 </section>;
}
export function Orders({orders,clear}) {
 return <section className="wrap store-page"><PageTitle title="Demo orders" label="Test checkout" description="Only the five latest tests are stored in this browser."/>
 {orders.length?<><ul className="history-list">{orders.map(o=><li key={o.id}><a className="history-link" href={'/order-confirmation/?order='+o.id}><span>{o.id}<small>{new Intl.DateTimeFormat('en-ZM',{dateStyle:'medium',timeZone:'Africa/Lusaka'}).format(o.time)} · {deliveryOptions[o.method].label}</small></span><strong>{money(o.subtotal)}</strong></a></li>)}</ul><button className="text-link mt-4" onClick={clear}>Clear demo history</button></>:<Empty>No test orders yet.</Empty>}
 </section>;
}
