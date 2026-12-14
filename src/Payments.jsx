import React,{useEffect,useRef,useState} from 'react';
import {cartSubtotal,money} from './catalog.js';
import {deliveryOptions} from './store.js';
import {Empty,PageTitle} from './ui.jsx';

const networks=[['Airtel','Airtel Money'],['MTN','MTN MoMo'],['Zamtel','Zamtel Money']];
const displayStatus={
 pending:{title:'Awaiting payment',body:'Approve the request on your mobile-money phone, then check the status again.'},
 paid:{title:'Sandbox payment verified',body:'Flutterwave confirmed this test payment. No goods will be dispatched.'},
 failed:{title:'Sandbox payment not completed',body:'Flutterwave did not confirm a successful payment for this test order.'},
 review:{title:'Payment needs review',body:'The returned amount, currency, method or reference did not match. Do not pay again using this reference.'},
};

export function usePaymentMode(){
 const [mode,setMode]=useState('loading');
 useEffect(()=>{
  const abort=new AbortController();
  fetch('/api/payment-mode',{signal:abort.signal,cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
   if(!abort.signal.aborted)setMode(data?.mode==='sandbox'?'sandbox':'demo');
  }).catch(()=>{if(!abort.signal.aborted)setMode('demo');});
  return ()=>abort.abort();
 },[]);
 return mode;
}
async function send(path,payload){
 const r=await fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
 const data=await r.json().catch(()=>null);
 if(!r.ok||!data)throw new Error(data?.error??'The payment service is unavailable. Try again later.');
 return data;
}

export function PayMobileMoney({cart,query}){
 const mode=usePaymentMode(), firstAttempt=useRef(null), lock=useRef(false);
 const [pending,setPending]=useState(false),[error,setError]=useState('');
 const method=query.get('method')==='pickup'?'pickup':'delivery';
 async function pay(event){
  event.preventDefault();
  if(mode!=='sandbox'||!cart.length||lock.current)return;
  lock.current=true;setPending(true);setError('');
  const form=new FormData(event.currentTarget);
  if(!firstAttempt.current)firstAttempt.current=crypto.randomUUID();
  try{
   const order=await send('/api/mobile-money',{
    cart,method,attempt:firstAttempt.current,network:form.get('network'),email:form.get('email'),phone:form.get('phone'),
   });
   location.assign('/track-order/#ref='+encodeURIComponent(order.reference));
  }catch(err){setError(err.message);lock.current=false;setPending(false);}
 }
 return <section className="wrap store-page"><PageTitle title="Pay with mobile money" label="Checkout · Mobile money"/>
 {!cart.length?<Empty href="/bag/" action="Go to your bag">There are no items to check out.</Empty>:
 mode==='loading'?<p role="status">Checking whether the payment sandbox is available…</p>:
 mode!=='sandbox'?<Empty href={'/checkout/review/?method='+method} action="Return to demo checkout">The payment sandbox isn’t configured. No money will be charged.</Empty>:
 <div className="order-layout"><div><p className="demo-note">Flutterwave test mode only. Use the provider’s test information. No real money is charged and no order is dispatched.</p>
 <form className="payment-form" onSubmit={pay}>
 <label>Network<select name="network" defaultValue="" required><option value="" disabled>Select your network</option>{networks.map(([code,label])=><option key={code} value={code}>{label}</option>)}</select></label>
 <label>Mobile-money number<input name="phone" type="tel" autoComplete="off" inputMode="tel" placeholder="09X XXX XXXX" maxLength={22} required/></label>
 <label>Email for the payment provider<input name="email" type="email" autoComplete="off" maxLength={160} required/></label>
 <p className="muted text-sm">The phone number and email go to Flutterwave for this test. This store only saves the order reference and payment status. Don’t enter your PIN here.</p>
 {error&&<p role="alert">{error}</p>}
 <button className="btn btn-solid" type="submit" disabled={pending}>{pending?'Sending sandbox request…':'Send test mobile-money request'}</button></form></div>
 <aside className="order-box"><h2>Sandbox order</h2><p>{deliveryOptions[method].label}</p><div className="checkout-summary mt-4"><span>Test amount</span><strong>{money(cartSubtotal(cart))}</strong></div><p className="muted mt-2">Mobile money only. No cards.</p></aside></div>}
 </section>;
}

export function TrackOrder({orders}){
 const initial=new URLSearchParams(location.hash.slice(1)).get('ref')??'';
 const [reference,setReference]=useState(initial),[status,setStatus]=useState(null),[working,setWorking]=useState(false),[error,setError]=useState('');
 const lock=useRef(false);
 async function lookup(input){
  const ref=input.trim().toUpperCase();
  if(lock.current||!ref)return;
  lock.current=true;setStatus(null);setError('');setWorking(true);
  try{
   if(/^DEMO-[A-Z0-9]{8}$/.test(ref)){
    const demo=orders.find(o=>o.id===ref);
    if(!demo){setError('That demo reference isn’t stored in this browser.');return;}
    setStatus({demo:true,reference:demo.id,amount:demo.subtotal,method:demo.method});return;
   }
   if(!/^KF-[0-9A-F]{32}$/.test(ref)){setError('Enter the full Kimberly Fashion order reference.');return;}
   const next=await send('/api/order-status',{reference:ref});
   setStatus(next);
  }catch(err){setError(err.message);}
  finally{lock.current=false;setWorking(false);}
 }
 useEffect(()=>{if(initial)void lookup(initial);},[]);
 const current=status&&!status.demo?(displayStatus[status.status]??displayStatus.pending):null;
 return <section className="wrap store-page"><PageTitle title="Track order" label="Customer care" description="Enter the reference shown at checkout. No account is required."/>
 <form className="tracking-form" onSubmit={e=>{e.preventDefault();void lookup(reference);}}><label htmlFor="track-reference">Order reference</label><div className="tracking-fields"><input id="track-reference" maxLength={35} autoComplete="off" value={reference} onChange={e=>setReference(e.target.value)} placeholder="KF-… or DEMO-…" required/><button type="submit" className="btn btn-solid" disabled={working}>{working?'Checking…':'Check order'}</button></div></form>
 {error&&<p role="alert" className="demo-note">{error}</p>}
 {status&&<div className="order-box receipt-box" aria-live="polite">
 <h2>{status.demo?'Demo order complete':current.title}</h2><p>{status.demo?'No order or payment was sent. This receipt stays in this browser.':current.body}</p>
 <div className="checkout-summary mt-4"><span className="tracking-reference">{status.reference}</span><strong>{money(status.amount)}</strong></div>
 <p className="muted mt-2">{deliveryOptions[status.method]?.label??'Lusaka fulfilment'}</p>
 {status.demo?<a className="text-link mt-4 inline-block" href={'/order-confirmation/?order='+status.reference}>View demo receipt</a>:
 status.status==='pending'&&status.authorizationUrl&&<a className="btn btn-outline mt-4" href={status.authorizationUrl} target="_blank" rel="noopener noreferrer">Continue with Flutterwave</a>}
 </div>}
 <a className="text-link mt-5 inline-block" href="/orders/">View this browser’s demo orders</a>
 </section>;
}
