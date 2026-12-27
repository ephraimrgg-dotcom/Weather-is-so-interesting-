// Robust dashboard: current endpoint is used only for documented current variables.
// Thermodynamics and pressure-level fields are hourly variables, not current variables.
const CORE=['cloud_cover','temperature_2m','relative_humidity_2m','dew_point_2m','wind_speed_10m','wind_direction_10m','wind_gusts_10m','pressure_msl','surface_pressure'];
const EXTRA=['cloud_cover_low','cloud_cover_mid','cloud_cover_high','cape','convective_inhibition','lifted_index','freezing_level_height','total_column_integrated_water_vapour','vertical_velocity_700hPa','precipitation','rain','showers','boundary_layer_height','wet_bulb_temperature_2m'];
const LEVELS=L2.flatMap(p=>['temperature','dew_point','wind_speed','wind_direction'].map(v=>`${v}_${p}hPa`));
const LABELS={
 cloud_cover:['Total cloud','%'],cloud_cover_low:['Low cloud','%'],cloud_cover_mid:['Mid cloud','%'],cloud_cover_high:['High cloud','%'],
 temperature_2m:['Temperature','°C'],dew_point_2m:['Dew point','°C'],relative_humidity_2m:['Relative humidity','%'],
 wind_speed_10m:['Wind speed','km/h'],wind_direction_10m:['Wind direction','°'],wind_gusts_10m:['Wind gusts','km/h'],
 pressure_msl:['Sea-level pressure','hPa'],surface_pressure:['Surface pressure','hPa'],
 cape:['CAPE','J/kg'],convective_inhibition:['CIN','J/kg'],lifted_index:['Lifted Index','°C'],
 freezing_level_height:['Freezing level','m ASL'],total_column_integrated_water_vapour:['Precipitable water','kg/m²'],
 vertical_velocity_700hPa:['Vertical velocity 700 hPa','Pa/s'],precipitation:['Precipitation','mm'],rain:['Rain','mm'],
 showers:['Showers','mm'],boundary_layer_height:['Boundary-layer height','m'],wet_bulb_temperature_2m:['Wet-bulb temperature','°C']
};
let req=0,shown='',stampTime='';
function put(k,v,unit,note=''){
 const e=document.querySelector(`[data-k="${k}"]`);if(!e)return;
 const card=e.closest('[data-card]');
 if(v==null||!Number.isFinite(Number(v))){if(card)card.hidden=true;return}
 if(card)card.hidden=false;
 e.textContent=`${Math.round(Number(v)*10)/10}${unit?' '+unit:''}`;
 let n=e.nextElementSibling;if(n&&n.tagName==='SMALL')n.textContent=note;
}
function weatherLabel(c){
 return ({0:'Clear sky',1:'Mainly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Rime fog',51:'Light drizzle',53:'Drizzle',55:'Dense drizzle',56:'Freezing drizzle',57:'Freezing drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',66:'Freezing rain',67:'Freezing rain',71:'Light snow',73:'Snow',75:'Heavy snow',77:'Snow grains',80:'Rain showers',81:'Rain showers',82:'Heavy showers',85:'Snow showers',86:'Snow showers',95:'Thunderstorm',96:'Thunderstorm with hail',99:'Thunderstorm with hail'})[c]||'Conditions unavailable';
}
function wxIcon(code){
 const sun='<circle cx="32" cy="29" r="11" fill="#FFC857"/><g stroke="#FFC857" stroke-width="3" stroke-linecap="round"><path d="M32 5v7M32 46v7M8 29h7M49 29h7M15 12l5 5M44 41l5 5M49 12l-5 5M20 41l-5 5"/></g>';
 const moon='<path d="M43 9a23 23 0 1 0 12 40A25 25 0 0 1 43 9Z" fill="#C7D7F5"/>';
 const cloud='<path d="M17 47h29a11 11 0 0 0 0-22 15 15 0 0 0-29-2 12 12 0 0 0 0 24Z" fill="#D8E7F5" stroke="#AFC8DF" stroke-width="2"/>';
 const rain='<g stroke="#66C7F2" stroke-width="3.5" stroke-linecap="round"><path d="m22 52-4 7M34 52l-4 7M46 52l-4 7"/></g>';
 let art;
 if(code===0)art=sun;
 else if(code===1)art=sun+cloud;
 else if(code===2)art=sun+cloud;
 else if(code===3||[45,48].includes(code))art=cloud;
 else if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))art=cloud+rain;
 else if([95,96,99].includes(code))art=cloud+rain+'<path d="m36 34-7 11h7l-4 9 12-14h-7l4-6" fill="#FFD166"/>';
 else art=cloud;
 return `<svg class="wx-icon" viewBox="0 0 64 64" aria-hidden="true">${art}</svg>`;
}
function renderForecast(d){
 const root=$('#forecast');if(!d?.time?.length){root.innerHTML='<p class="note">10-day forecast unavailable from the selected data source.</p>';return}
 const names=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 const fmt=x=>x?new Date(x).toLocaleTimeString('en-PK',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Karachi'}):'—';
 root.innerHTML=d.time.map((date,i)=>{
  const code=d.weather_code?.[i],day=new Date(date+'T12:00:00').getDay(),rain=d.precipitation_probability_max?.[i];
  return `<article class="forecast-card"><div class="fc-date">${i===0?'Today':names[day]}<small>${new Date(date+'T12:00:00').toLocaleDateString('en-PK',{day:'numeric',month:'short'})}</small></div>${wxIcon(code)}<div class="fc-desc">${weatherLabel(code)}</div><div class="fc-temp"><b>${d.temperature_2m_max?.[i]==null?'—':Math.round(d.temperature_2m_max[i])+'°'}</b><span>${d.temperature_2m_min?.[i]==null?'—':Math.round(d.temperature_2m_min[i])+'°'}</span></div><div class="fc-rain">${rain==null?'':`💧 ${Math.round(rain)}% rain chance`}</div><div class="fc-sun"><span>☀ ${fmt(d.sunrise?.[i])}</span><span>☾ ${fmt(d.sunset?.[i])}</span></div><div class="fc-wind">${d.wind_speed_10m_max?.[i]==null?'':`Wind ${Math.round(d.wind_speed_10m_max[i])} km/h`}</div></article>`;
 }).join('');
}
function nearestIndex(times,iso){
 if(!Array.isArray(times)||!times.length)return -1;
 const target=Date.parse(iso);let best=-1,delta=Infinity;
 times.forEach((t,i)=>{const d=Math.abs(Date.parse(t)-target);if(d<delta){delta=d;best=i}});
 return delta<=60*60*1000?best:-1;
}
function renderHourly(h,i){
 if(i<0)return;
 EXTRA.forEach(k=>put(k,h[k]?.[i],LABELS[k]?.[1]||'',h[k]?.[i]==null?'Not returned by selected model':''));
}
async function load(){
 const id=++req,city=$('#city').value,[lat,lon]=C[city],same=shown===city;
 $('#retry').hidden=true;$('#stamp').textContent=`${same?'Refreshing':'Loading'} ${city}…`;
 if(!same){shown='';Object.keys(LABELS).forEach(k=>put(k,null,''));if(typeof clearSounding==='function')clearSounding()}
 const base=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=Asia%2FKarachi`;
 const hourly=[...new Set([...CORE,...EXTRA,...LEVELS])].join(',');
 let current=null,hourlyData=null,dailyData=null,errors=[];
 const daily='weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,wind_speed_10m_max';
 const tasks=await Promise.allSettled([
   get(`${base}&current=${CORE.join(',')}`),
   get(`${base}&hourly=${hourly}&forecast_days=2`),
   get(`${base}&daily=${daily}&forecast_days=10`)
 ]);
 if(id!==req)return;
 if(tasks[0].status==='fulfilled')current=tasks[0].value.current;
 else errors.push('current: '+tasks[0].reason.message);
 if(tasks[1].status==='fulfilled')hourlyData=tasks[1].value.hourly;
 else errors.push('hourly: '+tasks[1].reason.message);
 if(tasks[2].status==='fulfilled')dailyData=tasks[2].value.daily;
 else errors.push('10-day forecast: '+tasks[2].reason.message);
 renderForecast(dailyData);
 if(!current?.time&&!hourlyData?.time){
   $('#stamp').textContent=`Weather data unavailable (${errors.join('; ')||'empty API response'}).`;
   $('#retry').hidden=false;return;
 }
 const validTime=current?.time||hourlyData.time[0],idx=nearestIndex(hourlyData?.time,validTime);
 CORE.forEach(k=>put(k,current?.[k],LABELS[k]?.[1]||'',current?.[k]==null?'Not returned':''));
 if(hourlyData&&idx>=0){
   renderHourly(hourlyData,idx);
   CORE.forEach(k=>{if(current?.[k]==null)put(k,hourlyData[k]?.[idx],LABELS[k]?.[1]||'','Hourly model fallback')});
 }
 else {EXTRA.forEach(k=>put(k,null,'','Hourly data unavailable'));errors.push('No matching hourly timestamp')}
 const c={...(current||{}),time:validTime};
 if(hourlyData&&idx>=0)LEVELS.forEach(k=>c[k]=hourlyData[k]?.[idx]??null);
 if(id!==req)return;
 shown=city;stampTime=validTime.replace('T',' ')+' PKT';
 $('#stamp').textContent=`${city}: Open-Meteo model output, valid ${stampTime}. Not a station observation.`+(errors.length?` Partial data: ${errors.join('; ')}.`:'');
 $('#retry').hidden=!errors.length;
 if(hourlyData&&idx>=0)profileFromData(c);else $('#snd').textContent='Model profile unavailable: hourly pressure-level data missing.';
}
function profileFromData(c){
 try{if(typeof sounding!=='function')throw Error('sounding module did not load');sounding(c);
 $('#snd').textContent+=` Profile valid ${c.time.replace('T',' ')} PKT.`}
 catch(e){$('#snd').textContent=`Profile unavailable (${e.message}).`}
}
$('#city').innerHTML=Object.keys(C).map(n=>`<option value="${n}">${n}</option>`).join('');
$('#city').onchange=()=>{load();if(typeof markCity==='function')markCity();if(typeof chart!=='undefined')chart?.destroy();$('#ctab').innerHTML='';$('#cst').textContent='Press Load year for this city.'};
$('#retry').onclick=load;
$('#reload').onclick=()=>{cache.clear();load()};
load();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Service worker registration failed',e));
