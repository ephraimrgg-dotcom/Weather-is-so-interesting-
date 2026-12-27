// Leaflet map and city markers
let map;const dots={};
function markCity(){Object.entries(dots).forEach(([n,m])=>m.setStyle({color:n===$('#city').value?'#ffb454':'#67d5ea'}))}
function initMap(){if(!window.L){$('#sat').textContent='Map library failed to load.';return}
if(map){setTimeout(()=>map.invalidateSize(),0);return}
map=L.map('map').setView([30.3,69.5],5);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);
Object.entries(C).forEach(([n,ll])=>(dots[n]=L.circleMarker(ll,{radius:5,color:'#67d5ea',pane:'markerPane'})).bindTooltip(n).on('click',()=>{$('#city').value=n;$('#city').onchange()}).addTo(map));markCity();layer()}
