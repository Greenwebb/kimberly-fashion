import React from 'react';
import { carePages, collectionPath } from './routes.js';
import { Icon, media, PageTitle } from './ui.jsx';

export function SizeGuide(){
 return <div className="care-copy">
 <p className="demo-note">This guide explains how to measure. Real measurements will be listed against each item when stock is confirmed.</p>
 <h2>Clothing · XS to XL</h2>
 <p>Use a soft tape around the fullest part of your bust, your natural waist and the fullest part of your hips. For trousers, compare the inseam with a pair you already wear.</p>
 <h2>Shoes · EU 36 to 41</h2>
 <p>Stand on paper with your heel against a wall. Mark your longest toe, then measure both feet and use the longer of the two to check the supplier’s chart.</p>
 <p className="muted">Letter and EU sizes can vary by supplier. This preview cannot recommend a size or guarantee fit.</p>
 </div>;
}
export function Care({route}) {
 const body={
   '/size-guide/':<SizeGuide/>,
   '/delivery/':<div className="care-copy"><h2>Lusaka delivery</h2><p>The store is starting in Lusaka. Exact delivery areas, fees and timeframes will be confirmed before real orders open.</p><h2>Pickup in Lusaka</h2><p>The pickup point and collection hours have not been announced. You can try either option in the demo without entering an address.</p></div>,
   '/returns/':<div className="care-copy"><p>This preview does not take payments or accept returns. Before real orders open, this page will explain how to contact the store about an order, ask for an exchange or request help with a return.</p></div>,
   '/contact/':<div className="care-copy"><p>The official phone number and email will appear here once confirmed. This demo does not collect messages or send orders. For a quick answer about the preview, use the links below.</p></div>,
 };
 return <section className="wrap store-page"><PageTitle title={route.title} label="Customer care" description={route.description}/>
 {body[route.path]??<div className="care-copy">
 <details><summary>Can I place a real order?<Icon name="plus"/></summary><p>No. Products and prices are samples, and checkout is only a test.</p></details>
 <details><summary>Where are my saved items and orders?<Icon name="plus"/></summary><p>They stay in the browser where you tested the site. View <a href="/orders/" className="text-link">demo orders</a> for your receipts.</p></details>
 <details><summary>When will Lusaka delivery and pickup start?<Icon name="plus"/></summary><p>Exact areas, fees and pickup hours will be confirmed before real orders open.</p></details></div>}
 <nav className="care-cards" aria-label="Customer care pages">{Object.entries(carePages).filter(([url])=>url!==route.path).map(([url,info])=><a className="care-card" href={url} key={url}><strong>{info.title}</strong><span>{info.description}</span></a>)}</nav>
 </section>;
}
export function About(){
 return <section className="wrap store-page"><PageTitle title="About Kimberly" label="The Lusaka Edit"/>
 <div className="about-grid"><img src={media('hero.webp')} alt="Model in charcoal tailoring in a bright architectural courtyard" width="1440" height="960"/>
 <div><h2 className="display">Well dressed.<br/>Still yourself.</h2><p>Kimberly Fashion brings clothing and shoes together so it’s easier to find a whole look. We’re starting in Lusaka with pieces you can dress up, dress down and wear on repeat.</p><a className="btn btn-solid" href={collectionPath('new')}>See what’s new</a></div></div></section>;
}
