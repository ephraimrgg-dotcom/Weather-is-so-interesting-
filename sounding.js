// sounding
function clearSounding(){['#skew','#hodo'].forEach(s=>$(s).getContext('2d').clearRect(0,0,500,520));$('#snd').textContent='Profile not loaded.'}
function sounding(c){const P=L2.filter(p=>p<=c.surface_pressure).map(p=>({p,t:c[`temperature_${p}hPa`],d:c[`dew_point_${p}hPa`],s:c[`wind_speed_${p}hPa`]/3.6,a:c[`wind_direction_${p}hPa`]*Math.PI/180})).filter(l=>l.t!=null);
clearSounding();
if(c.surface_pressure==null){$('#snd').textContent='Surface pressure unavailable, so no profile.';return}
if(P.length<2){$('#snd').textContent='Not enough temperature levels.';return}const g=$('#skew').getContext('2d'),Y=p=>20+470*Math.log(p/200)/Math.log(5),X=(t,p)=>40+(t+40)*4.5+(490-Y(p))*.55;
const line=(pts,col,w=1)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
g.font='12px system-ui';g.fillStyle='#93adc4';L2.forEach(p=>{line([[35,Y(p)],[495,Y(p)]],'#284560');g.fillText(p,4,Y(p)+4)});
for(let t=-100;t<=40;t+=20)line([[X(t,1000),Y(1000)],[X(t,200),Y(200)]],'#1d3a55');
for(let th=260;th<=420;th+=20)line(L2.map(p=>[X(th*(p/1000)**.286-273.15,p),Y(p)]),'#56636e');
line(P.map(l=>[X(l.t,l.p),Y(l.p)]),'#ff6b6b',3);line(P.filter(l=>l.d!=null).map(l=>[X(l.d,l.p),Y(l.p)]),'#6ee7a0',3);
const lcl=c.temperature_2m==null||c.dew_point_2m==null?null:Math.round(Math.max(0,125*(c.temperature_2m-c.dew_point_2m)));
const W=P.filter((l,i)=>c[`wind_speed_${l.p}hPa`]!=null&&c[`wind_direction_${l.p}hPa`]!=null);if(W.length<2){$('#snd').textContent='Temperature profile drawn. Wind levels unavailable.';return}
const h=$('#hodo').getContext('2d'),V=W.map(l=>({p:l.p,u:-l.s*Math.sin(l.a),v:-l.s*Math.cos(l.a)})),m=Math.max(10,...W.map(l=>l.s)),k=230/m,xy=w=>[250+w.u*k,260-w.v*k];
h.strokeStyle='#284560';h.fillStyle='#93adc4';h.font='12px system-ui';[.25,.5,.75,1].forEach(f=>{h.beginPath();h.arc(250,260,230*f,0,7);h.stroke();h.fillText(Math.round(m*f)+' m/s',253,260-230*f+13)});
h.strokeStyle='#67d5ea';h.lineWidth=3;h.beginPath();V.forEach((w,i)=>i?h.lineTo(...xy(w)):h.moveTo(...xy(w)));h.stroke();V.forEach(w=>{h.fillStyle='#e7f1f8';h.fillText(w.p,...xy(w))});
const top=V.find(w=>w.p===500),shear=top?Math.hypot(top.u-V[0].u,top.v-V[0].v).toFixed(1)+' m/s':'unavailable';
$('#snd').textContent=`Estimated LCL: ${lcl==null?'unavailable':lcl+' m'} above ground. Shear from ${V[0].p} to 500 hPa: ${shear}. No single value guarantees thunderstorms.`}

