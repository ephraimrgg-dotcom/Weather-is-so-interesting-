PAKISTAN CLOUD INTELLIGENCE — repaired build

Open index.html through a local web server or publish the complete folder to a static HTTPS host.
Do not open index.html directly as file:// if you expect the service worker/PWA features to work.

Repair highlights
- Current conditions now request only fields documented for the Open-Meteo current= parameter.
- CAPE, CIN, lifted index, freezing level, precipitable water, vertical velocity and pressure-level profile fields are requested from hourly=.
- The sounding uses the closest matching hourly model time and labels itself as model output.
- Satellite products are populated only after provider GetCapabilities checks.
- EUMETSAT time requests are aligned to the advertised layer time dimension when available.
- NASA GIBS product IDs are checked against its WMTS capabilities before display.
- Service-worker cache version was incremented to force a clean asset refresh.
- The ERA5 chart remains usable as a table if the chart CDN is unavailable.

Data interpretation
- Open-Meteo forecast values are model estimates, not PMD station observations.
- ERA5 is reanalysis, not a local station climatology.
- MODIS/VIIRS are polar-orbiting imagery, not continuous geostationary imagery.
- PMD radar/station feeds are not integrated in this build.
- Satellite-derived cloud-top products are not inferred from RGB imagery.

Primary provider documentation
Open-Meteo forecast: https://open-meteo.com/en/docs
Open-Meteo historical: https://open-meteo.com/en/docs/historical-weather-api
NASA GIBS: https://nasa-gibs.github.io/gibs-api-docs/access-basics/
EUMETView Meteosat IODC: https://view.eumetsat.int/productviewer/productDetails/msg_iodc%3Air108?v=default
\nUpdate: dashboard now hides fields when the API does not return a valid value, and includes a 10-day daily forecast with weather-condition icons, max/min temperature, precipitation chance, sunrise/sunset and max wind. Forecast data uses Open-Meteo daily variables.\n