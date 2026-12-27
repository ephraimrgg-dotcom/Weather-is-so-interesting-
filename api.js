const $=s=>document.querySelector(s);
const C={Lahore:[31.55,74.34],Islamabad:[33.69,73.06],Karachi:[24.86,67.01],Peshawar:[34.01,71.58],Quetta:[30.18,66.98],Multan:[30.16,71.52],Faisalabad:[31.42,73.08],Murree:[33.91,73.39],Gilgit:[35.92,74.31],Skardu:[35.3,75.63],Muzaffarabad:[34.37,73.47]};
const L2=[1000,925,850,700,600,500,400,300,250,200];
const det=(a,open)=>a.map(([h,b])=>`<details ${open?'open':''}><summary>${h}</summary><p>${b}</p></details>`).join('');
const cache=new Map();
async function get(u){
 const h=cache.get(u);if(h&&Date.now()-h.t<5*60e3)return h.d;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{
  const r=await fetch(u,{signal:controller.signal,cache:'no-store'});
  if(!r.ok)throw Error('HTTP '+r.status);
  const d=await r.json();if(d.error)throw Error(d.reason||'API error');
  cache.set(u,{t:Date.now(),d});return d;
 }catch(e){if(e.name==='AbortError')throw Error('Request timed out');throw e}
 finally{clearTimeout(timer)}
}
