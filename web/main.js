/*
  Progressive Zoom Aggregation Map
  - Low zoom: country/city averages from Firestore aggregates
  - Mid zoom: district/neighborhood aggregates
  - High zoom: individual user ratings

  Data model (Firestore):
  - Collection `ratings`: documents with { userId, lat, lng, emojiRating:number, createdAt }
  - Collection `tile_aggregates` (document id: `${z}_${x}_${y}`):
      {
        z: number, x: number, y: number,
        count: number,
        sum: number, // sum of emojiRating
        avg: number,
        bbox: { minLat, minLng, maxLat, maxLng },
        // optional denorm
        updatedAt
      }
*/

// Map zoom policy
const LOW_MAX_ZOOM = 8; // 0-8 country/city
const MID_MAX_ZOOM = 15; // 9-15 district/neighborhood
const HIGH_MIN_ZOOM = 16; // 16-20 individuals

let map;
let firebaseApp = null;
let firestore = null;
let currentMarkers = [];

function setStatus(text) {
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}

// Helpers: WebMercator tile conversion
function lngLatToTile(lng, lat, z) {
  const latRad = (lat * Math.PI) / 180;
  const n = Math.pow(2, z);
  const x = Math.floor(((lng + 180) / 360) * n);
  const y = Math.floor(
    (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n
  );
  return { x, y, z };
}

function tileToBBox(x, y, z) {
  const n = Math.pow(2, z);
  const lonDegMin = (x / n) * 360 - 180;
  const lonDegMax = ((x + 1) / n) * 360 - 180;
  const latRadMin = Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n)));
  const latRadMax = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + 1) / n)));
  const latDegMax = (latRadMin * 180) / Math.PI;
  const latDegMin = (latRadMax * 180) / Math.PI;
  return { minLat: latDegMin, minLng: lonDegMin, maxLat: latDegMax, maxLng: lonDegMax };
}

function getVisibleTilesForZoom(z) {
  const bounds = map.getBounds();
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();

  const t1 = lngLatToTile(sw.lng, sw.lat, z);
  const t2 = lngLatToTile(ne.lng, ne.lat, z);
  const xMin = Math.min(t1.x, t2.x);
  const xMax = Math.max(t1.x, t2.x);
  const yMin = Math.min(t1.y, t2.y);
  const yMax = Math.max(t1.y, t2.y);

  const tiles = [];
  for (let x = xMin; x <= xMax; x++) {
    for (let y = yMin; y <= yMax; y++) {
      tiles.push({ x, y, z });
    }
  }
  return tiles;
}

function clearMarkers() {
  for (const m of currentMarkers) {
    m.remove();
  }
  currentMarkers = [];
}

function colorClassForAvg(avg) {
  if (avg == null) return 'avg-mid';
  if (avg < 2.5) return 'avg-low';
  if (avg < 4) return 'avg-mid';
  return 'avg-high';
}

function createMarkerElement(text, classes = []) {
  const el = document.createElement('div');
  el.className = ['marker', ...classes].join(' ');
  el.textContent = text;
  return el;
}

function addMarker(lng, lat, el) {
  const marker = new mapboxgl.Marker({ element: el })
    .setLngLat([lng, lat])
    .addTo(map);
  currentMarkers.push(marker);
}

async function queryAggregatesForTiles(tiles) {
  if (!firestore) return [];
  const ids = tiles.map(t => `${t.z}_${t.x}_${t.y}`);
  // Firestore batched gets (by ids) require docRefs; split to chunks
  const chunks = [];
  const chunkSize = 10; // conservative to avoid limits
  for (let i = 0; i < ids.length; i += chunkSize) {
    chunks.push(ids.slice(i, i + chunkSize));
  }
  const results = [];
  for (const chunk of chunks) {
    const refs = chunk.map(id => firestore.doc('tile_aggregates/' + id));
    const snapshots = await Promise.all(refs.map(ref => ref.get()));
    for (const snap of snapshots) {
      if (snap.exists) results.push({ id: snap.id, ...snap.data() });
    }
  }
  return results;
}

async function queryRatingsWithinBounds(bounds, limit = 500) {
  if (!firestore) return [];
  // Simple bounding box query using >= <= on lat/lng with composite index
  // In production, prefer geohash libraries (geofire/geofirestore) to handle wrap-around
  const _southWest = bounds.getSouthWest();
  const _northEast = bounds.getNorthEast();
  const col = firestore.collection('ratings');
  const q = col
    .where('lat', '>=', _southWest.lat)
    .where('lat', '<=', _northEast.lat)
    .orderBy('lat')
    .limit(limit);
  const snap = await q.get();
  const rows = [];
  snap.forEach(doc => {
    const d = doc.data();
    if (d.lng >= _southWest.lng && d.lng <= _northEast.lng) {
      rows.push({ id: doc.id, ...d });
    }
  });
  return rows;
}

async function refreshMarkers() {
  if (!map) return;
  const zoom = Math.round(map.getZoom());
  clearMarkers();
  if (zoom <= LOW_MAX_ZOOM) {
    // low zoom: show aggregates at LOW_MAX_ZOOM
    const tiles = getVisibleTilesForZoom(LOW_MAX_ZOOM);
    const aggs = await queryAggregatesForTiles(tiles);
    for (const a of aggs) {
      const { x, y, z, avg, count } = a;
      const bbox = a.bbox || tileToBBox(x, y, z);
      const centerLng = (bbox.minLng + bbox.maxLng) / 2;
      const centerLat = (bbox.minLat + bbox.maxLat) / 2;
      const el = createMarkerElement(`${avg?.toFixed(2) ?? '—'} (${count ?? 0})`, ['cluster', colorClassForAvg(avg)]);
      addMarker(centerLng, centerLat, el);
    }
    setStatus(`Zoom ${zoom}: showing country/city aggregates (${aggs.length})`);
    return;
  }
  if (zoom <= MID_MAX_ZOOM) {
    // mid zoom: show aggregates at MID_MAX_ZOOM
    const tiles = getVisibleTilesForZoom(MID_MAX_ZOOM);
    const aggs = await queryAggregatesForTiles(tiles);
    for (const a of aggs) {
      const { x, y, z, avg, count } = a;
      const bbox = a.bbox || tileToBBox(x, y, z);
      const centerLng = (bbox.minLng + bbox.maxLng) / 2;
      const centerLat = (bbox.minLat + bbox.maxLat) / 2;
      const el = createMarkerElement(`${avg?.toFixed(2) ?? '—'} (${count ?? 0})`, [colorClassForAvg(avg)]);
      addMarker(centerLng, centerLat, el);
    }
    setStatus(`Zoom ${zoom}: showing district/neighborhood aggregates (${aggs.length})`);
    return;
  }

  // high zoom: show individual ratings within bounds
  const rows = await queryRatingsWithinBounds(map.getBounds(), 1000);
  for (const r of rows) {
    const avg = r.emojiRating;
    const el = createMarkerElement(`${avg}`, [colorClassForAvg(avg)]);
    addMarker(r.lng, r.lat, el);
  }
  setStatus(`Zoom ${zoom}: showing individual ratings (${rows.length})`);
}

function initializeMap(token) {
  mapboxgl.accessToken = token;
  map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/streets-v12',
    center: [51.3890, 35.6892], // Tehran default center
    zoom: 10
  });
  map.addControl(new mapboxgl.NavigationControl(), 'top-right');

  map.on('load', async () => {
    await refreshMarkers();
  });
  map.on('moveend', async () => {
    await refreshMarkers();
  });
  map.on('zoomend', async () => {
    await refreshMarkers();
  });
}

function initializeFirebase(configObj) {
  firebaseApp = firebase.initializeApp(configObj);
  firestore = firebase.firestore();
}

// Wire controls
document.getElementById('applyToken').addEventListener('click', () => {
  const token = document.getElementById('mapboxToken').value.trim();
  if (!token) {
    setStatus('Provide Mapbox token');
    return;
  }
  if (!map) initializeMap(token);
});

document.getElementById('applyFirebase').addEventListener('click', () => {
  const raw = document.getElementById('firebaseConfig').value.trim();
  try {
    const cfg = JSON.parse(raw);
    initializeFirebase(cfg);
    setStatus('Firebase initialized');
  } catch (e) {
    setStatus('Invalid Firebase config JSON');
  }
});

