// encyclopedia: name, level, look and formation, weather, phase, satellite (VIS / IR)
const CL=[
['Cirrus','High','Fine fibrous streaks from ice falling in sheared upper air','Often fair; may precede a western disturbance','Ice','Thin in VIS; cold in IR, can read warm when very thin'],
['Cirrostratus','High','Milky veil with halos, from broad gentle ascent','Approaching system','Ice','Smooth faint sheet; cold in IR'],
['Cirrocumulus','High','Tiny grains from shallow high-level convection','Little precipitation','Ice and supercooled water','Often too fine to resolve'],
['Altostratus','Middle','Grey sheet, dim sun; widespread lifting','Light rain or snow possible','Mixed','Uniform; mid-cold IR'],
['Altocumulus','Middle','Patches and rolls from mid-level instability or waves','Virga possible','Mostly water, sometimes mixed','Clumped texture; mid IR'],
['Nimbostratus','Middle (extends low and high)','Thick dark layer from sustained ascent','Continuous rain or snow','Mixed','Very bright VIS; IR depends on top height'],
['Stratus','Low','Flat grey layer from cooling of moist stable air','Drizzle','Usually water','Smooth; warm IR, hard to see at night'],
['Stratocumulus','Low','Lumpy rolls under an inversion','Light drizzle','Usually water','Cellular; warm IR'],
['Cumulus','Low base','Heaped thermals with flat bases','Fair, or showers if deep','Water','Small bright dots'],
['Cumulonimbus','Low base, top to tropopause','Deep convection with strong updraughts','Heavy rain, hail, lightning, squalls','Water below, ice above','Very bright VIS; very cold IR tops'],
['Towering cumulus','Low base, deep','Cumulus congestus, growing tall','Heavy showers','Water, some supercooled','Bright, cooling in IR'],
['Fog and low stratus','Surface/low','Radiation cooling under light wind; common in Punjab winter','Poor visibility','Water','Smooth, terrain-bounded; night microphysics RGB helps'],
['Lenticular and wave clouds','Varies','Stable flow over mountains','Turbulence risk','Water or ice','Stationary bands parallel to ridges'],
['Orographic clouds','Varies','Forced lifting on slopes','Enhanced windward precipitation','Any','Tied to terrain'],
['Anvil','High','Cumulonimbus outflow spreading at the tropopause','Parent storm hazards','Ice','Broad cold shield'],
['Mammatus','Under anvils or layers','Sinking pouches','Often near strong storms','Ice or water','Not visible from above'],
['Shelf cloud','Low','Lifting along a thunderstorm gust front','Sudden wind shift and gusts','Water','Usually hidden under the storm'],
['Contrails','High','Aircraft exhaust condensing and freezing','None','Ice','Thin straight lines']];
const draw=()=>{const q=$('#q').value.toLowerCase();$('#clouds').innerHTML=det(CL.filter(c=>c.join(' ').toLowerCase().includes(q)).map(([n,l,f,w,p,s])=>[n+' ('+l+')',`${f}.<br>Weather: ${w}.<br>Phase: ${p}.<br>Satellite: ${s}.`]))||'<p>No match. Try “ice” or “rain”.</p>'};
$('#q').oninput=draw;draw();
$('#phys').innerHTML=det([
['Condensation and nuclei','Vapour condenses on aerosol (CCN) near saturation. More CCN usually means more, smaller droplets and a brighter cloud.'],
['Collision and coalescence','Larger droplets fall faster and collect smaller ones. Important in warm rain.'],
['Bergeron–Findeisen process','Saturation vapour pressure is lower over ice than water, so ice grows while nearby supercooled droplets evaporate.'],
['Ice, freezing and phase changes','Ice nucleating particles allow freezing above about −38 °C. Deposition and sublimation move directly between vapour and ice; melting occurs below the freezing level.'],
['Optical thickness, albedo, emissivity','Thicker clouds reflect more sunlight and emit more like a black body. Thin cirrus lets surface heat through, biasing IR temperature warm.'],
['CAPE, CIN, LCL, LFC, EL','CAPE is buoyant energy for updraughts; CIN is the barrier. LCL is cloud base for lifted air, LFC where free ascent starts, EL where buoyancy ends.'],
['Shear and lapse rates','Steeper lapse rates favour vertical growth. Deep shear helps organise storms. Moisture and a lifting trigger are also needed.'],
['Observations and retrievals','Satellites measure radiance. Cloud height, phase and particle size are retrieved with algorithms and assumptions; RGB pictures alone do not give them accurately.']]);
$('#seas').innerHTML=det([
['Winter','Western disturbances bring cirrus, then altostratus and nimbostratus, with mountain snow. Fog and low stratus often settle over the plains.'],
['Spring','Heating builds cumulus and pre-monsoon storms; dust can interact with cloud.'],
['Summer monsoon','Moisture from the Bay of Bengal and Arabian Sea feeds deep convection, anvils and mesoscale systems.'],
['Autumn','Convection declines, skies often clear, and fog conditions return late in the season.'],
['System evolution','Ahead of a trough, high cloud thickens and lowers. Near it, layered or convective rain cloud. Behind it, clearing with cumulus or fog. Orography and moisture convergence sharpen development.']],true);
$('#src').innerHTML='<table><tr><th>Provider</th><th>Data in this app and limitations</th></tr><tr><td>Open-Meteo Forecast API</td><td>Surface current fields plus hourly thermodynamics and pressure-level model fields. Model output, not a station observation or radiosonde.</td></tr><tr><td>Open-Meteo Historical Weather API (ERA5)</td><td>Hourly total, low, middle and high cloud-cover climatology. Reanalysis; ERA5 has a multi-day publication delay and is not a PMD station record.</td></tr><tr><td>NASA GIBS / WMTS</td><td>Validated MODIS Terra and VIIRS SNPP imagery products. Polar-orbiting snapshots; date coverage and acquisition time vary by layer. Not geostationary live imagery.</td></tr><tr><td>EUMETSAT EUMETView WMS</td><td>Meteosat Indian Ocean SEVIRI imagery. Available layers and time range are read from WMS GetCapabilities. A requested frame may still be unavailable or delayed.</td></tr><tr><td>Pakistan Meteorological Department</td><td>Not connected in this build. No PMD radar or station observation is represented as live data.</td></tr></table><p class="note">Provider documentation: <a href="https://open-meteo.com/en/docs" target="_blank" rel="noopener">Open-Meteo forecast docs</a> · <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noopener">Historical API</a> · <a href="https://nasa-gibs.github.io/gibs-api-docs/access-basics/" target="_blank" rel="noopener">NASA GIBS access</a> · <a href="https://view.eumetsat.int/productviewer/productDetails/msg_iodc%3Air108?v=default" target="_blank" rel="noopener">EUMETView Meteosat IODC product</a>.</p>';
