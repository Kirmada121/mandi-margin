import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {crops,markets,farmers,money,used,share,compare as calc} from '../shared/domain.js';
import {api,runtimeLabel} from './transport.js';
import './style.css';

const paths={
 layers:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16v-4m5 4V8m5 8v-6"/></>,
 truck:<><path d="M2 5h12v12H2zM14 9h4l4 4v4h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></>,
 pin:<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
 star:<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>,
 info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></>,
 check:<path d="m5 13 4 4 10-10"/>,
 plus:<path d="M12 5v14M5 12h14"/>,
 chevron:<path d="m6 9 6 6 6-6"/>
};
function Icon({name,size=20}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>}

function Landscape(){return <svg className="landscape" aria-hidden="true" viewBox="0 0 690 321" preserveAspectRatio="xMidYMid slice">
 <defs><pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".6" fill="#f7eac2" opacity=".24"/><circle cx="6" cy="6" r=".5" fill="#0f332a" opacity=".35"/></pattern></defs>
 <path fill="#275546" d="M0 198 120 102l105 80 118-120 80 77 85-64 182 142v104H0z"/>
 <path fill="#366451" d="m0 221 135-72 79 68 116-94 91 64 112-41 157 67v108H0z"/>
 <circle cx="527" cy="85" r="47" fill="#d7b868"/><path d="M0 235Q180 156 330 244T690 207v114H0Z" fill="#7c8b55"/>
 <path d="M690 205Q538 165 351 219T0 282v39h690Z" fill="#617c55"/>
 <path d="M0 278Q173 199 352 260T690 239v82H0Z" fill="#9ca16a"/>
 <path d="M0 300Q240 238 414 286t276-33v68H0Z" fill="#405f45"/>
 <g fill="none" stroke="#e2c480" strokeWidth="1.5" opacity=".56"><path d="M324 321q110-78 366-74M400 321q111-60 290-62M492 321q76-37 198-47M570 321q51-24 120-33M420 265q95-54 270-52M479 267q100-42 211-41M502 269q104-37 188-36"/></g>
 <g fill="#193d33"><path d="M588 238v-30h57v26z"/><path d="m581 210 35-28 35 23v6z"/><path d="M611 234v-16h13v16" fill="#d9bd75"/></g>
 <path fill="url(#grain)" d="M0 0h690v321H0z"/>
</svg>}

const defaults={crop:'tomato',kg:'100',fee:'0',farmer:'hari',mode:'solo'};
function App(){
 const [settings,set]=useState(defaults);
 const [trips,setTrips]=useState([]);
 const [loaded,setLoaded]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [showForm,setForm]=useState(false);
 const [showMath,setMath]=useState({});
 const [actor,setActor]=useState('meera');
 const [load,setLoad]=useState('100');
 const [newTruck,setNew]=useState({market:'rishikesh',capacity:'300',truck:'650'});
 const [rows,setRows]=useState([]);
 const [ready,setReady]=useState(false);

 function field(k,v){set(a=>({...a,[k]:v}));}
 async function refresh(){const data=await api('/trips');setTrips(data);setLoaded(true);}
 useEffect(()=>{refresh().catch(e=>setError(e.message));},[]);
 useEffect(()=>{
  if(!loaded)return;
  let ignore=false;
  const payload={...settings,kg:Number(settings.kg),fee:Number(settings.fee)};
  try{calc(payload,trips);}catch{setRows([]);setReady(true);return;}
  api('/compare',{method:'POST',body:payload}).then(r=>{if(!ignore){setRows(r);setReady(true);}}).catch(e=>{if(!ignore){setRows([]);setReady(true);setError(e.message);}});
  return ()=>{ignore=true;};
 },[settings,trips,loaded]);

 async function run(action,success,{activate=false}={}){
  setBusy(true);setError('');setNotice('');
  try{await action();await refresh();if(activate)field('mode','share');setNotice(success);}
  catch(e){setError(e.message);}finally{setBusy(false);}
 }
 const leader=rows[0];
 const max=Math.max(1,...rows.map(r=>r.net));
 const initial=trips.find(t=>t.id==='rishikesh-demo');
 const exampleDone=initial?.bookings.some(b=>b.farmer==='meera');
 function flipDemo(){
  if(!initial||exampleDone)return;
  void run(async()=>{
   if(!initial.bookings.some(b=>b.farmer==='hari'))throw new Error('Add Hari’s 100 kg booking to the sample truck first.');
   await api('/trips/'+initial.id+'/bookings',{method:'POST',body:{farmer:'meera',kg:100}});
   set({...defaults,mode:'share'});
  },'Meera joined the sample truck. Rishikesh now leads the sample comparison with ₹2,675.',{activate:true});
 }
 return <>
 <header className="top"><div className="wrap top-inner">
  <a className="brand" href="#top"><img src="/mark.svg" alt="" width="36" height="36"/><span>Mandi<span className="accent">Margin</span></span></a>
  <nav aria-label="Main navigation"><a href="#compare"><Icon name="layers" size={17}/> Compare</a><a href="#trucks"><Icon name="truck" size={18}/> Shared trucks</a></nav>
  <span className="demo-badge">Sample data</span>
 </div></header>
 <main className="wrap" id="top">
  <section className="hero" aria-labelledby="hero-title">
   <Landscape/><div className="hero-fade"/><div className="hero-copy">
    <p className="eyebrow">UTTARAKHAND · FARMER DEMO</p>
    <h1 id="hero-title">Know what you<br/> <em>take home.</em></h1>
    <p>A better mandi price doesn’t always mean a better deal. Compare what’s left after the truck and market fees.</p>
    <a className="hero-link" href="#compare">Compare mandis</a>
   </div>
  </section>
  <section id="compare" aria-labelledby="compare-title">
   <div className="section-head"><div><p className="eyebrow">MANDI COMPARISON</p><h2 id="compare-title">Plan your sale</h2></div><p>Three sample markets around Dehradun</p></div>
   <div className="compare-grid">
    <aside className="panel controls">
     <h3>Your harvest</h3><p className="muted">Change the inputs to see the ranking update.</p>
     <label>Crop<select value={settings.crop} onChange={e=>field('crop',e.target.value)}>{Object.entries(crops).map(([id,c])=><option key={id} value={id}>{c.emoji} {c.label}</option>)}</select></label>
     <div className="split">
      <label>Harvest weight<div className="unit"><input type="number" inputMode="numeric" min="1" max="2000" value={settings.kg} onChange={e=>field('kg',e.target.value)}/><span>kg</span></div></label>
      <label>Market fee<div className="unit"><input type="number" inputMode="decimal" min="0" max="20" step=".1" value={settings.fee} onChange={e=>field('fee',e.target.value)}/><span>%</span></div></label>
     </div>
     <label>Compare as<select value={settings.farmer} onChange={e=>field('farmer',e.target.value)}>{Object.entries(farmers).map(([id,n])=><option key={id} value={id}>{n} · demo farmer</option>)}</select></label>
     <fieldset><legend>Transport</legend><div className="segmented">{[['solo','Drive solo'],['share','Share a truck']].map(([id,label])=><button type="button" key={id} aria-pressed={settings.mode===id} onClick={()=>field('mode',id)}>{label}</button>)}</div></fieldset>
     <p className="hint"><Icon name="info" size={17}/><span>Shared quotes split the truck cost by weight. The final share changes when others join or leave.</span></p>
    </aside>
    <div className="result-col">
     {leader&&<div className="best" aria-live="polite">
      <div className="best-copy"><p className="eyebrow"><Icon name="star" size={15}/> BEST TAKE-HOME</p><h3>{leader.name}</h3><p>{settings.mode==='share'&&leader.offer?(leader.offer.booked?'Includes your shared truck booking':'Includes an estimated shared truck quote'):'After truck cost and market fee'}</p></div>
      <strong>{money(leader.net)}</strong>
     </div>}
     {!rows.length&&<div className="panel empty">{!ready?'Loading the sample markets…':'Enter a harvest weight from 1–2,000 kg and fee from 0–20% to compare markets.'}</div>}
     {rows.map((r,i)=><article className="panel market" key={r.id}>
      <div className="market-row"><div className="ranking">{i+1}</div><div className="market-name"><h3>{r.name}</h3><p><Icon name="pin" size={13}/> {r.km} km <span>·</span> {money(r.price)}/kg {r.offer&&<span className="shared-label">· Shared</span>}</p></div><div className="market-net"><strong>{money(r.net)}</strong><span>take-home</span></div></div>
      <div className="meter" aria-hidden="true"><span style={{width:Math.max(0,Math.min(100,r.net/max*100))+'%'}}/></div>
      <button type="button" className="math-toggle" aria-expanded={!!showMath[r.id]} onClick={()=>setMath(p=>({...p,[r.id]:!p[r.id]}))}> {showMath[r.id]?'Hide breakdown':'See breakdown'} <Icon name="chevron" size={15}/></button>
      {showMath[r.id]&&<dl className="math"><div><dt>Sale value</dt><dd>{money(r.gross)}</dd></div><div><dt>{r.offer?'Your truck share':'Solo truck'}</dt><dd>−{money(r.transport)}</dd></div><div><dt>Market fee</dt><dd>−{money(r.fees)}</dd></div><div><dt>Take-home</dt><dd>{money(r.net)}</dd></div></dl>}
     </article>)}
    </div>
   </div>
  </section>
  <section id="trucks" aria-labelledby="trucks-title">
   <div className="section-head"><div><p className="eyebrow">SHARED TRANSPORT</p><h2 id="trucks-title">Split the truck</h2></div><button type="button" className="button secondary" onClick={()=>setForm(s=>!s)} aria-expanded={showForm}><Icon name="plus" size={17}/>{showForm?'Close form':'Create a truck'}</button></div>
   <div className="demo-callout"><div className="truck-icon"><Icon name="truck" size={25}/></div><div><h3>Can sharing change the best mandi?</h3><p>Try adding Meera’s 100 kg to Hari’s truck. It cuts Hari’s ₹650 ride to ₹325.</p></div><button type="button" className="button" onClick={flipDemo} disabled={busy||!initial||exampleDone}>{exampleDone?'Meera has joined':'Try the ₹325 split'}</button></div>
   <div aria-live="polite">{notice&&<p className="alert success"><Icon name="check" size={18}/>{notice}</p>}</div>
   {error&&<div role="alert" className="alert negative"><Icon name="info" size={18}/>{error}{!loaded&&<button className="math-toggle" onClick={()=>{setError('');refresh().catch(e=>setError(e.message));}}>Retry</button>}</div>}
   {showForm&&<form className="panel create-form" onSubmit={e=>{e.preventDefault();void run(async()=>{await api('/trips',{method:'POST',body:{...newTruck,capacity:Number(newTruck.capacity),truck:Number(newTruck.truck)}});setForm(false);},'New truck added. It’s ready for demo bookings.');}}>
     <label>Destination<select value={newTruck.market} onChange={e=>setNew({...newTruck,market:e.target.value})}>{markets.map(m=><option value={m.id} key={m.id}>{m.name}</option>)}</select></label>
     <label>Capacity (kg)<input type="number" min="1" max="2000" required value={newTruck.capacity} onChange={e=>setNew({...newTruck,capacity:e.target.value})}/></label>
     <label>Total cost (₹)<input type="number" min="1" max="10000" required value={newTruck.truck} onChange={e=>setNew({...newTruck,truck:e.target.value})}/></label>
     <button className="button" disabled={busy}>Save truck</button>
   </form>}
   <div className="trips">
    {trips.map(t=>{const m=markets.find(m=>m.id===t.market), total=used(t);return <article className="panel trip" key={t.id}>
     <div className="trip-top"><div><p className="eyebrow">{t.id==='rishikesh-demo'?'SAMPLE TRIP':'DEMO TRIP'}</p><h3>{m.name}</h3></div><strong>{money(t.truck)}<small> total</small></strong></div>
     <p className="capacity"><span>{total} / {t.capacity} kg booked</span><strong>{t.capacity-total} kg left</strong></p>
     <progress max={t.capacity} value={total} aria-label="Truck capacity used"/>
     <ul className="bookings">{t.bookings.map(b=><li key={b.farmer}><span>{farmers[b.farmer]} · {b.kg} kg</span><strong>{money(share(t.truck,b.kg,total))}</strong><button type="button" className="quiet" disabled={busy} aria-label={'Remove '+farmers[b.farmer]+' from '+m.name+' truck'} onClick={()=>run(()=>api('/trips/'+t.id+'/bookings/'+b.farmer,{method:'DELETE'}),farmers[b.farmer]+' left the truck.')}>Remove</button></li>)}{!t.bookings.length&&<li>No bookings yet.</li>}</ul>
     <form className="join-form" onSubmit={e=>{e.preventDefault();void run(()=>api('/trips/'+t.id+'/bookings',{method:'POST',body:{farmer:actor,kg:Number(load)}}),farmers[actor]+' joined the truck.',{activate:true});}}>
      <label>Book for<select value={actor} onChange={e=>setActor(e.target.value)}>{Object.entries(farmers).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      <label>Load (kg)<input type="number" min="1" max="2000" required value={load} onChange={e=>setLoad(e.target.value)}/></label>
      <button className="button" disabled={busy||total===t.capacity}>Join truck</button>
     </form>
    </article>;})}
   </div>
  </section>
  <details className="explain panel"><summary>How are the numbers calculated?</summary><p><strong>Take-home = (price per kg × your harvest) − market fee − your transport cost.</strong> On a shared truck, you pay the same fraction of the total trip cost as your fraction of the booked weight. Take-home here doesn’t subtract the cost of growing or packaging the crop.</p><p>Prices, distances and fees are illustrative. Bookings are a demo, not real transport reservations.</p></details>
 </main>
 <footer className="wrap footer"><a className="brand" href="#top"><img src="/mark.svg" alt="" width="29" height="29"/>MandiMargin</a><span>{runtimeLabel} · No payments or real bookings</span></footer>
 </>;
}
createRoot(document.getElementById('root')).render(<App/>);
