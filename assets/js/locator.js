// Módulo "¿Dónde estamos?": busca tiendas cercanas al usuario y las muestra en un mapa y en una lista.
// Datos de tiendas: OpenStreetMap (Overpass API) — gratis, sin API key.
// Geocodificación de distritos: Nominatim (OpenStreetMap).
// Mapa: Leaflet + OpenStreetMap; pestaña adicional con Google Maps (embed sin API key).
// Cada resultado abre la ruta en Google Maps.

const LEAFLET_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
const LEAFLET_JS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
const OVERPASS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter'
];
const LIMA = { lat: -12.1211, lon: -77.0297, label: 'Miraflores, Lima', area: 'Miraflores, Lima' };

// Categorías del filtro "Tipo de tienda"
export const CATEGORIES = {
  super: { label: 'Supermercado', color: '#1D47B8', gmaps: 'supermercado' },
  conv: { label: 'Tienda de conveniencia', color: '#B4214B', gmaps: 'tienda de conveniencia' },
  mini: { label: 'Minimarket / bodega', color: '#0B7470', gmaps: 'minimarket' },
  fuel: { label: 'Grifo', color: '#B0141C', gmaps: 'grifo' }
};

// Cadenas destacadas (filtro por nombre o marca). Cada una tiene su logo en assets/img/marcas/<id>.webp
const LOGO = (id) => `assets/img/marcas/${id}.webp`;
const ME_ICON = 'assets/img/marcas/mi-ubicacion.png';
export const BRANDS = [
  { id: 'tambo', label: 'Tambo', re: /tambo/i },
  { id: 'oxxo', label: 'Oxxo', re: /oxxo/i },
  { id: 'mass', label: 'Mass', re: /\bmass\b/i },
  { id: 'plazavea', label: 'Plaza Vea', re: /plaza\s*vea/i },
  { id: 'tottus', label: 'Tottus', re: /tottus/i },
  { id: 'metro', label: 'Metro', re: /\bmetro\b/i, sq: true },
  { id: 'wong', label: 'Wong', re: /\bwong\b/i },
  { id: 'listo', label: 'Listo!', re: /\blisto\b/i },
  { id: 'repsol', label: 'Repsol', re: /repsol|repshop/i },
  { id: 'primax', label: 'Primax', re: /primax/i }
];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function haversine(a, b) {
  const R = 6371000, toRad = (d) => d * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const fmtDist = (m) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`);

function categorize(tags) {
  if (tags.amenity === 'fuel') return 'fuel';
  if (tags.shop === 'supermarket') return 'super';
  const name = `${tags.name || ''} ${tags.brand || ''}`;
  if (tags.shop === 'convenience' && /tambo|oxxo|listo|repshop|viva|mimarket|kiosko/i.test(name)) return 'conv';
  if (/\bmass\b/i.test(name)) return 'mini';
  if (tags.shop === 'convenience') return 'conv';
  return 'mini'; // general, kiosk, grocery, variety_store
}

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = LEAFLET_CSS; document.head.appendChild(l);
  }
  return new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = LEAFLET_JS; s.async = true;
    s.onload = () => resolve(window.L); s.onerror = () => reject(new Error('No se pudo cargar el mapa'));
    document.head.appendChild(s);
  });
}

// Alias comunes de distritos de Lima
const ALIASES = { surco: 'Santiago de Surco', 'san juan de lurigancho': 'San Juan de Lurigancho', sjl: 'San Juan de Lurigancho', sjm: 'San Juan de Miraflores', smp: 'San Martín de Porres', ves: 'Villa El Salvador', breña: 'Breña', 'cercado': 'Cercado de Lima' };
const LIMA_BOX = '-77.25,-11.70,-76.60,-12.55'; // Lima Metropolitana y Callao

async function nominatim(q, bounded) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&countrycodes=pe&accept-language=es${bounded ? `&viewbox=${LIMA_BOX}&bounded=1` : ''}&q=${encodeURIComponent(q)}`;
  const r = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('geocode');
  const [hit] = await r.json();
  if (!hit) return null;
  const a = hit.address || {};
  const street = a.road ? [a.road, a.house_number].filter(Boolean).join(' ') : '';
  const district = a.suburb || a.city || a.town || a.village || '';
  const label = street ? `${street}${district ? ', ' + district : ''}` : (district || hit.display_name.split(',')[0]);
  return { lat: +hit.lat, lon: +hit.lon, label, area: areaOf(a) };
}

// Distrito o ciudad de una dirección de Nominatim (para la búsqueda en Google Maps)
function areaOf(a = {}) {
  const district = a.suburb || a.city || a.town || a.village || '';
  const region = a.state || a.region || '';
  return district ? (region && region !== district ? `${district}, ${region}` : district) : '';
}

async function reverseArea(lat, lon) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=16&addressdetails=1&accept-language=es&lat=${lat}&lon=${lon}`);
    const j = await r.json();
    return areaOf(j.address);
  } catch { return ''; }
}

async function geocode(text) {
  const clean = text.replace(/,?\s*(lima|per[uú])\s*$/i, '').trim();
  const alias = ALIASES[clean.toLowerCase()] || clean;
  // 1) Primero dentro de Lima Metropolitana y Callao; 2) si no hay, en todo el Perú
  return (await nominatim(alias, true)) || (await nominatim(text, false));
}

// Directorio local de tiendas de Lima y Callao (OpenStreetMap, pre-descargado): búsqueda instantánea
const LOCAL_DATA = 'assets/data/tiendas-lima.json';
const CAT_CODE = { s: 'super', c: 'conv', m: 'mini', f: 'fuel' };
let localCache = null;
const inLima = (c) => c.lat <= -11.70 && c.lat >= -12.55 && c.lon >= -77.25 && c.lon <= -76.60;

async function localStores() {
  if (!localCache) {
    localCache = fetch(LOCAL_DATA).then((r) => { if (!r.ok) throw new Error('local'); return r.json(); })
      .then((j) => j.s.map(([lat, lon, name, brand, cc, address], i) => ({ id: 'l' + i, lat, lon, name, brand, cat: CAT_CODE[cc] || 'mini', address })));
    localCache.catch(() => { localCache = null; });
  }
  return localCache;
}

async function fetchStores(center, radius) {
  if (inLima(center)) {
    try {
      const all = await localStores();
      return all.filter((st) => haversine(center, st) <= radius);
    } catch { /* si falla el archivo local, consulta en vivo */ }
  }
  return fetchLive(center, radius);
}

async function fetchLive(center, radius) {
  const q = `[out:json][timeout:25];(
    nwr["shop"~"^(supermarket|convenience|general|kiosk|variety_store|grocery)$"](around:${radius},${center.lat},${center.lon});
    nwr["amenity"="fuel"](around:${radius},${center.lat},${center.lon});
  );out center tags 400;`;
  // Consulta todos los servidores en paralelo y usa la primera respuesta válida
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  const ask = (ep) => fetch(`${ep}?data=${encodeURIComponent(q)}`, { signal: ctrl.signal })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  try {
    const json = await Promise.any(OVERPASS.map(ask));
    ctrl.abort();
    return json.elements.map((el) => {
      const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
      const t = el.tags || {};
      const name = t.name || t.brand || (t.amenity === 'fuel' ? 'Grifo' : 'Bodega');
      const street = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' ');
      return { id: `${el.type}/${el.id}`, lat, lon, name, brand: t.brand || '', cat: categorize(t), address: street || t['addr:full'] || '' };
    }).filter((s) => s.lat && s.lon);
  } finally {
    clearTimeout(timer);
  }
}

export function initLocator() {
  const root = document.getElementById('locator');
  const form = document.getElementById('ff');
  if (!root || !form) return;

  const $ = (id) => document.getElementById(id);
  const state = { center: null, stores: [], brand: 'all', map: null, layer: null, me: null, view: 'map' };

  // Chips de cadenas
  const chips = $('brands');
  chips.innerHTML = [{ id: 'all', label: 'Todas las cadenas' }, ...BRANDS]
    .map((b) => b.id === 'all'
      ? `<button type="button" class="chip" data-b="all" aria-pressed="true">${b.label}</button>`
      : `<button type="button" class="chip logo" data-b="${b.id}" aria-pressed="false" aria-label="${b.label}" title="${b.label}"><img src="${LOGO(b.id)}" alt=""${b.sq ? ' class="sq"' : ''}></button>`).join('');
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    state.brand = b.dataset.b;
    chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    render();
  });

  // Leyenda
  $('legend').innerHTML = `<span><img src="${ME_ICON}" alt="" class="me">Tu ubicación</span><span><b class="lg">LOGO</b>Cadena</span>` + Object.values(CATEGORIES)
    .map((c) => `<span><i style="background:${c.color}"></i>${c.label}</span>`).join('');

  const brandOf = (s) => BRANDS.find((b) => b.re.test(`${s.name} ${s.brand}`));

  // Pestañas Mapa / Google Maps
  root.querySelectorAll('[data-view]').forEach((t) => t.addEventListener('click', () => {
    state.view = t.dataset.view;
    root.querySelectorAll('[data-view]').forEach((x) => x.setAttribute('aria-selected', x === t));
    $('map').hidden = state.view !== 'map';
    $('gmap').hidden = state.view !== 'gmap';
    if (state.view === 'gmap') updateGoogle();
    else state.map?.invalidateSize();
  }));

  const status = (msg) => { $('res').innerHTML = msg; };

  async function ensureMap() {
    if (state.map) return state.map;
    const L = await loadLeaflet();
    state.map = L.map('map', { scrollWheelZoom: false }).setView([LIMA.lat, LIMA.lon], 13);
    // Mosaicos del mapa: mapa base de Esri (World Street Map), que funciona tanto en la web como
    // dentro de vistas embebidas (Figma). tile.openstreetmap.org y CARTO bloquean estas peticiones
    // ("Access blocked" / "API KEY REQUIRED"). Si Esri fallara varias veces, se pasa a OSM.
    const OSM = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
    const PROVIDERS = [
      ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19, attribution: 'Mapa base © <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a> · ' + OSM }],
      ['https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: OSM }]
    ];
    const useTiles = (i) => {
      const [url, opts] = PROVIDERS[i];
      const layer = L.tileLayer(url, { ...opts, referrerPolicy: 'strict-origin-when-cross-origin' }).addTo(state.map);
      let errors = 0;
      layer.on('tileerror', () => {
        if (++errors !== 6 || i + 1 >= PROVIDERS.length) return;
        state.map.removeLayer(layer);
        useTiles(i + 1);
      });
    };
    useTiles(0);
    state.layer = L.layerGroup().addTo(state.map);
    return state.map;
  }

  // Carga el mapa cuando la sección se acerca a la pantalla
  const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { ensureMap().catch(() => {}); io.disconnect(); } }, { rootMargin: '300px' });
  io.observe(root);

  function filtered() {
    const cat = $('canal').value;
    const brand = BRANDS.find((b) => b.id === state.brand);
    return state.stores
      .filter((s) => cat === 'all' || s.cat === cat)
      .filter((s) => !brand || brand.re.test(`${s.name} ${s.brand}`))
      .sort((a, b) => a.dist - b.dist);
  }

  function gmapsDir(s) { return `https://www.google.com/maps/dir/?api=1&origin=${state.center.lat},${state.center.lon}&destination=${s.lat},${s.lon}&travelmode=walking`; }

  function updateGoogle() {
    if (!state.center) return;
    const brand = BRANDS.find((b) => b.id === state.brand);
    const cat = $('canal').value;
    const term = brand ? brand.label : (CATEGORIES[cat]?.gmaps || 'minimarket');
    const q = state.center.area ? `${term} en ${state.center.area}` : term;
    $('gmap').innerHTML = `<iframe title="Google Maps: ${esc(q)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(q)}&ll=${state.center.lat},${state.center.lon}&z=14&output=embed"></iframe>`;
  }

  function render() {
    if (!state.center) return;
    const list = filtered();
    const top = list.slice(0, 60);
    const L = window.L;
    if (state.map && L) {
      state.layer.clearLayers();
      top.forEach((s, i) => {
        const c = CATEGORIES[s.cat];
        const b = brandOf(s);
        const popup = `<b>${esc(s.name)}</b><br>${c.label} · ${fmtDist(s.dist)}<br><a href="${gmapsDir(s)}" target="_blank" rel="noopener">Cómo llegar →</a>`;
        if (b) {
          // Cadena conocida: marcador con su logo (los 3 más cercanos, más grandes)
          const icon = L.divIcon({
            className: 'bmk',
            html: `<div class="bpin${i < 3 ? ' near' : ''}" style="--c:${c.color}"><img src="${LOGO(b.id)}" alt="${b.label}"${b.sq ? ' class="sq"' : ''}></div>`,
            iconSize: [0, 0], iconAnchor: [0, 0], popupAnchor: [0, -44]
          });
          L.marker([s.lat, s.lon], { icon, zIndexOffset: 500 - i, title: `${b.label} · ${fmtDist(s.dist)}` }).bindPopup(popup).addTo(state.layer);
        } else {
          L.circleMarker([s.lat, s.lon], { radius: i < 5 ? 8 : 6, color: '#fff', weight: 2, fillColor: c.color, fillOpacity: 0.9 })
            .bindPopup(popup).addTo(state.layer);
        }
      });
      if (state.me) state.me.remove();
      // Punto de referencia del usuario: pin propio + halo animado
      state.me = L.layerGroup([
        L.marker([state.center.lat, state.center.lon], { icon: L.divIcon({ className: 'mehalo', html: '<span></span>', iconSize: [0, 0] }), interactive: false, zIndexOffset: 900 }),
        L.marker([state.center.lat, state.center.lon], {
          icon: L.icon({ iconUrl: ME_ICON, iconSize: [48, 48], iconAnchor: [24, 46], tooltipAnchor: [0, -46] }),
          zIndexOffset: 1000, title: 'Tu punto de referencia'
        }).bindTooltip('Estás aquí', { permanent: true, direction: 'top', className: 'metip' })
      ]).addTo(state.map);
      const pts = [[state.center.lat, state.center.lon], ...top.slice(0, 12).map((s) => [s.lat, s.lon])];
      state.map.fitBounds(pts, { padding: [30, 30], maxZoom: 16 });
    }
    if (state.view === 'gmap') updateGoogle();

    const ul = $('stores');
    if (!list.length) {
      ul.innerHTML = '<li class="empty">No encontramos tiendas con ese filtro. Prueba otra cadena, otro tipo de tienda o amplía el radio.</li>';
    } else {
      ul.innerHTML = top.slice(0, 25).map((s, i) => {
        const c = CATEGORIES[s.cat];
        return `<li><button type="button" class="st" data-i="${i}">
          ${brandOf(s) ? `<img class="blogo" src="${LOGO(brandOf(s).id)}" alt="">` : `<span class="dot" style="background:${c.color}"></span>`}
          <span class="info"><b>${esc(s.name)}</b><small>${c.label}${s.address ? ' · ' + esc(s.address) : ''}</small></span>
          <span class="km">${fmtDist(s.dist)}</span></button>
          <a class="go" href="${gmapsDir(s)}" target="_blank" rel="noopener">Cómo llegar</a></li>`;
      }).join('');
      ul.querySelectorAll('.st').forEach((b) => b.addEventListener('click', () => {
        const s = top[+b.dataset.i];
        if (state.view !== 'map') root.querySelector('[data-view="map"]').click();
        state.map?.setView([s.lat, s.lon], 17);
        state.layer?.eachLayer((m) => { const p = m.getLatLng?.(); if (p && p.lat === s.lat && p.lng === s.lon) m.openPopup(); });
      }));
    }
    $('count').textContent = `${list.length} tienda${list.length === 1 ? '' : 's'} cerca de ${state.center.label}`;
  }

  async function search(center) {
    state.center = center;
    const radius = +$('radio').value;
    status(`Buscando tiendas a ${radius / 1000} km de <b>${esc(center.label)}</b>…`);
    root.classList.add('loading');
    try {
      await ensureMap();
      const stores = await fetchStores(center, radius);
      stores.forEach((s) => { s.dist = haversine(center, s); });
      state.stores = stores;
      status(`Listo: mostramos las tiendas más cercanas a <b>${esc(center.label)}</b>.`);
      render();
    } catch (e) {
      status('No pudimos cargar el directorio de tiendas ahora. Te mostramos las tiendas cercanas en Google Maps.');
      state.stores = [];
      root.querySelector('[data-view="gmap"]').click();
    } finally {
      root.classList.remove('loading');
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('dist').value.trim();
    if (!text) { status('Escribe tu distrito o dirección, o usa tu ubicación actual.'); return; }
    status('Ubicando…');
    try {
      const c = await geocode(text);
      if (!c) { status(`No encontramos “${esc(text)}”. Prueba con distrito y ciudad, por ejemplo “Surco, Lima”.`); return; }
      search(c);
    } catch { status('No pudimos ubicar esa dirección. Intenta de nuevo.'); }
  });

  $('geo').addEventListener('click', () => {
    if (!navigator.geolocation) { status('Tu navegador no permite compartir ubicación. Escribe tu distrito.'); return; }
    status('Pidiendo tu ubicación…');
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const c = { lat: p.coords.latitude, lon: p.coords.longitude, label: 'tu ubicación' };
        c.area = await reverseArea(c.lat, c.lon);
        search(c);
      },
      (err) => {
        const embedded = window.self !== window.top;
        if (err && err.code === 1 && embedded) {
          // Dentro de una vista embebida (por ejemplo, la vista previa de Figma) el navegador
          // bloquea la ubicación. Se ofrece abrir la web en una pestaña propia.
          status('Esta vista previa no permite compartir tu ubicación. <a href="' + location.href.split('#')[0] + '#donde" target="_blank" rel="noopener">Abre la web en una pestaña nueva</a> o escribe tu distrito y presiona Buscar.');
        } else if (err && err.code === 1) {
          status('Tu navegador bloqueó la ubicación. Actívala en el candado de la barra de direcciones → Ubicación → Permitir, o escribe tu distrito y presiona Buscar.');
        } else {
          status('No pudimos obtener tu ubicación. Escribe tu distrito y presiona Buscar.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  $('canal').addEventListener('change', () => render());
  $('radio').addEventListener('change', () => { if (state.center) search(state.center); });
}
