import React from 'react';

export function SizeGuide({type}) {
 const clothing=type!=='Shoes', shoes=type!=='Clothing';
 return <div className="care-copy">
 <p className="demo-note">Sizing guide for the preview. Actual measurements will be listed against each real item.</p>
 {clothing&&<><h3>Clothing · XS to XL</h3><p>Use a soft tape around the fullest part of your bust, your natural waist and the fullest part of your hips. For trousers, compare the inseam with a pair you already wear.</p></>}
 {shoes&&<><h3>Shoes · EU 36 to 41</h3><p>Stand on paper with your heel against a wall. Measure from the wall to your longest toe, then use the longer of your two feet to check the supplier’s chart.</p></>}
 <p className="muted">Letter and EU sizes can vary by brand. This demo does not recommend a size or guarantee fit.</p>
 </div>;
}

const faqs=[
 ['Where will Kimberly Fashion launch?', 'Lusaka comes first. Exact delivery areas, charges, hours and pickup arrangements will be published before real orders open.'],
 ['How do I choose a size?', 'The sample clothing uses letter sizes and the shoes use EU sizes. Check the size guide and fit note on each item. Each actual style will need its own measurements.'],
 ['What about returns and exchanges?', 'There are no transactions or returns in this demo. The store will publish how to request help with fit, exchanges and returns before taking orders.'],
 ['Can I contact the store or buy now?', 'Not from this private preview. The official customer contact will appear here once it is confirmed. No payment, personal details or order are sent.'],
];
export function CustomerCare({icon:Icon,openGuide,openOrders}) {
 return <section className="wrap help" id="help">
 <div><span className="eyebrow kicker">Customer care</span><h2 className="display">Good to know</h2>
 <div className="care-actions"><button className="text-link" onClick={openGuide}>Size guide</button><button className="text-link" onClick={openOrders}>Demo orders</button></div></div>
 <div>{faqs.map(([title,copy])=><details key={title}><summary>{title}<Icon name="plus"/></summary><p>{copy}</p></details>)}</div>
 </section>;
}
