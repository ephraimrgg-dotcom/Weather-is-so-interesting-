// climatology
let chart;const y0=new Date().getFullYear()-1;
$('#year').innerHTML=Array.from({length:y0-1949},(_,i)=>`<option>${y0-i}</option>`).join('');
$('#load').onclick=async()=>{const n=$('#city').value,[a,o]=C[n],y=$('#year').value,V=['cloud_cover','cloud_cover_low','cloud_cover_mid','cloud_cover_high'];$('#cst').textContent='Loading…';
try{const d=await get(`https://archive-api.open-meteo.com/v1/archive?latitude=${a}&longitude=${o}&start_date=${y}-01-01&end_date=${y}-12-31&hourly=${V}&models=era5&timezone=Asia%2FKarachi`);
if($('#city').value!==n)return;if(!d.hourly?.time)throw Error('No hourly data');
const M=V.map(v=>{const s=Array(12).fill(0),c=Array(12).fill(0);d.hourly.time.forEach((t,i)=>{const x=d.hourly[v]?.[i],m=+t.slice(5,7)-1;if(x!=null){s[m]+=x;c[m]++}});return s.map((x,i)=>c[i]?+(x/c[i]).toFixed(1):null)});
const mo='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),names=['Total','Low','Middle','High'],col=['#e7f1f8','#6ee7a0','#67d5ea','#b79cff'];
chart?.destroy();
if(window.Chart)chart=new Chart($('#chart'),{type:'line',data:{labels:mo,datasets:M.map((x,i)=>({label:names[i]+' (%)',data:x,borderColor:col[i],spanGaps:true}))},options:{responsive:true,maintainAspectRatio:false,scales:{y:{min:0,max:100,title:{display:true,text:'Cloud cover (%)'}}}}});
else $('#cst').textContent+=' Chart library unavailable; monthly values are shown in the table below.';
$('#ctab').innerHTML='<table><tr><th>Month<th>Total %<th>Oktas<th>Low<th>Mid<th>High</tr>'+mo.map((m,i)=>`<tr><td>${m}<td>${M[0][i]??'–'}<td>${M[0][i]==null?'–':(M[0][i]*.08).toFixed(1)}<td>${M[1][i]??'–'}<td>${M[2][i]??'–'}<td>${M[3][i]??'–'}</tr>`).join('')+'</table>';
$('#cst').textContent=`${n}, ${y}: ERA5 reanalysis via Open-Meteo. Not PMD station observations.`}catch(e){chart?.destroy();$('#ctab').innerHTML='';$('#cst').textContent=`Archive unavailable (${e.message}). Try again.`}};

