// Satellite viewer: dynamically validate products against provider capabilities.
const WMS='https://view.eumetsat.int/geoserver/wms';
const GIBS_WMTS='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/wmts.cgi';
const GIBS={
 'MODIS Terra true colour':['MODIS_Terra_CorrectedReflectance_TrueColor',9,'jpg'],
 'VIIRS SNPP true colour':['VIIRS_SNPP_CorrectedReflectance_TrueColor',9,'jpg'],
 'MODIS Terra bands 3-6-7':['MODIS_Terra_CorrectedReflectance_Bands367',9,'jpg'],
 'MODIS Terra infrared band 31':['MODIS_Terra_Brightness_Temp_Band31_Day',7,'png'],
 'MODIS Terra cloud-top temperature':['MODIS_Terra_Cloud_Top_Temp_Day',6,'png'],
 'MODIS Terra cloud-top height':['MODIS_Terra_Cloud_Top_Height_Day',6,'png'],
 'MODIS Terra cloud optical thickness':['MODIS_Terra_Cloud_Optical_Thickness',6,'png'],
 'MODIS Terra water vapour':['MODIS_Terra_Water_Vapor_5km_Day',6,'png']
};
let MET={},METTIME={},sat,timer,back=0,providerStatus={};
const iso=d=>d.toISOString().slice(0,10);
function fillProducts(){
 const old=$('#prod').value;
 $('#prod').innerHTML='';
 const a=document.createElement('optgroup');a.label='Meteosat Indian Ocean (EUMETSAT)';
 Object.entries(MET).forEach(([id,title])=>{const o=new Option(title,id);a.add(o)});if(a.children.length)$('#prod').add(a);
 const b=document.createElement('optgroup');b.label='NASA polar-orbiting imagery (daily)';
 Object.entries(GIBS).filter(([n,v])=>providerStatus.gibs?.has(v[0])).forEach(([n,v])=>b.add(new Option(n,n)));
 if(b.children.length)$('#prod').add(b);
 if(old&&[...$('#prod').options].some(o=>o.value===old))$('#prod').value=old;
 else if($('#prod').options.length)$('#prod').selectedIndex=0;
}
async function discover(){
 const jobs=[
  fetch(WMS+'?service=WMS&version=1.3.0&request=GetCapabilities').then(async r=>{if(!r.ok)throw Error('EUMETSAT HTTP '+r.status);const xml=new DOMParser().parseFromString(await r.text(),'text/xml');if(xml.querySelector('parsererror'))throw Error('Invalid EUMETSAT capabilities XML');const found={};xml.querySelectorAll('Layer Name').forEach(n=>{if(/^msg_iodc:/.test(n.textContent)){const layer=n.parentElement;found[n.textContent]=layer.querySelector('Title')?.textContent||n.textContent;
    const dim=[...layer.querySelectorAll('Dimension,Extent')].find(x=>(x.getAttribute('name')||'').toLowerCase()==='time');
    if(dim)METTIME[n.textContent]=dim.textContent.trim();}});if(!Object.keys(found).length)throw Error('No Meteosat IODC layers advertised');MET=found;providerStatus.eumetsat='Connected; layers read from live GetCapabilities'}),
  fetch(GIBS_WMTS+'?SERVICE=WMTS&REQUEST=GetCapabilities&VERSION=1.0.0').then(async r=>{if(!r.ok)throw Error('NASA GIBS HTTP '+r.status);const xml=new DOMParser().parseFromString(await r.text(),'text/xml');if(xml.querySelector('parsererror'))throw Error('Invalid NASA capabilities XML');const ids=new Set([...xml.querySelectorAll('Contents Layer Identifier, Layer Identifier')].map(n=>n.textContent));if(!ids.size)throw Error('No NASA GIBS layers advertised');providerStatus.gibs={has:ids,status:'Connected; product identifiers validated from live GetCapabilities'}})
 ];
 const res=await Promise.allSettled(jobs);
 if(res[0].status==='rejected')providerStatus.eumetsat='Unavailable: '+res[0].reason.message;
 if(res[1].status==='rejected')providerStatus.gibs={has:new Set(),status:'Unavailable: '+res[1].reason.message};
 fillProducts();
 if(!$('#prod').options.length){$('#sat').textContent='No imagery products could be validated. Check network access and reload.';return}
 layer();
}
function layer(){
 if(!map||!$('#prod').value)return;
 if(sat){map.removeLayer(sat);sat=null}
 const product=$('#prod').value,isMet=product.startsWith('msg_iodc:');
 $('#date').disabled=isMet;let label;
 if(isMet){
  const range=METTIME[product]||'',parts=range.split('/');
  let requested=new Date(Date.now()-30*60*1000-back*15*60*1000);
  if(parts.length>=2&&/^P/.test(parts[2]||'')){
   const start=new Date(parts[0]),end=new Date(parts[1]),step=parts[2].match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/);
   if(!isNaN(start)&&!isNaN(end)&&step){const ms=((+(step[1]||0)*1440)+(+(step[2]||0)*60)+ +(step[3]||0))*60000;if(ms>0){const capped=Math.min(requested.getTime(),end.getTime());requested=new Date(start.getTime()+Math.max(0,Math.floor((capped-start.getTime())/ms)-back)*ms)}}
  }else if(parts.length>1){const stamps=range.split(',').map(x=>new Date(x)).filter(x=>!isNaN(x)&&x<=requested).sort((a,b)=>b-a);if(stamps.length)requested=stamps[0]}
  const t=requested.toISOString().replace(/\.\d{3}Z$/,'Z');label=`Meteosat IODC · ${t} UTC (capabilities time range)`;
  sat=L.tileLayer.wms(WMS,{layers:product,format:'image/png',transparent:true,version:'1.3.0',time:t,attribution:'© EUMETSAT'});
 }else{
  const [id,z,fmt]=GIBS[product],d=$('#date').value;
  label=`NASA GIBS · ${product} · ${d} (daily polar-orbiting product)`;
  sat=L.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${id}/default/${d}/GoogleMapsCompatible_Level${z}/{z}/{y}/{x}.${fmt}`,{maxNativeZoom:z,attribution:'NASA GIBS'});
 }
 let ok=0,bad=0;
 const say=()=>{$('#sat').textContent=`${label}. Tiles loaded: ${ok}; unavailable: ${bad}. ${isMet?(providerStatus.eumetsat||''):providerStatus.gibs?.status||''}`};
 sat.setOpacity(Number($('#op').value)).on('tileload',()=>{ok++;say()}).on('tileerror',()=>{bad++;say()}).addTo(map);say();
}
function step(n){
 if(!$('#prod').value)return;
 if($('#prod').value.startsWith('msg_iodc:'))back=Math.max(0,back-n);
 else{const t=new Date($('#date').value+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);if(iso(t)>$('#date').max)return;$('#date').value=iso(t)}
 layer();
}
function stop(){clearInterval(timer);timer=0;$('#play').textContent='Play'}
$('#play').onclick=()=>{if(timer)return stop();let i=0;step(-7);$('#play').textContent='Stop';timer=setInterval(()=>{if(i<7){i++;step(1)}else{i=0;step(-7)}},2500)};
$('#prev').onclick=()=>{stop();step(-1)};$('#next').onclick=()=>{stop();step(1)};
$('#prod').onchange=$('#date').onchange=()=>{stop();back=0;layer()};
$('#op').oninput=()=>sat&&sat.setOpacity(Number($('#op').value));
$('#full').onclick=()=>$('#map').requestFullscreen?.();
$('#date').max=iso(new Date());$('#date').value=iso(new Date(Date.now()-864e5));
discover();
