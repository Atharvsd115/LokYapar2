// ============================================================
// LOKVYAPAR — Leaflet Map Module (Nagpur-centered)
// ============================================================

let mapInstance = null;
let heatLayer   = null;
let vendorLayer = L.featureGroup();
let zoneLayer   = L.featureGroup();
let showHeat    = true;
let showVendors = true;

function initMap(elementId, options = {}) {
  const opts = Object.assign({ lat: 21.1458, lng: 79.0882, zoom: 13 }, options);

  mapInstance = L.map(elementId, { zoomControl: false }).setView([opts.lat, opts.lng], opts.zoom);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(mapInstance);

  L.control.zoom({ position: 'bottomleft' }).addTo(mapInstance);

  return mapInstance;
}

// ─── Heatmap ─────────────────────────────────────────────────
function buildHeatData(vendors) {
  return vendors.map(v => [v.lat, v.lng, v.activity_score / 100]);
}

function addHeatmap(vendors) {
  if (!window.L || !L.heatLayer) return;
  const points = buildHeatData(vendors);
  heatLayer = L.heatLayer(points, {
    radius: 35, blur: 25, maxZoom: 17,
    gradient: { 0.2: '#22c55e', 0.5: '#eab308', 0.8: '#f97316', 1.0: '#ef4444' }
  }).addTo(mapInstance);
}

// ─── Vendor Markers ──────────────────────────────────────────
function activityClass(score) {
  if (score >= 75) return 'vhigh';
  if (score >= 55) return 'high';
  if (score >= 35) return 'medium';
  return 'low';
}
function activityColor(score) {
  if (score >= 75) return '#ef4444';
  if (score >= 55) return '#f97316';
  if (score >= 35) return '#eab308';
  return '#22c55e';
}

function addVendorMarkers(vendors, onClickCb) {
  vendorLayer.clearLayers();
  vendors.forEach(v => {
    const color = activityColor(v.activity_score);
    const icon  = L.divIcon({
      className: '',
      html: `<div style="
        background:${color};border:2px solid #fff;border-radius:50%;
        width:22px;height:22px;display:flex;align-items:center;justify-content:center;
        font-size:0.6rem;color:#fff;font-weight:700;cursor:pointer;
        box-shadow:0 2px 6px rgba(0,0,0,0.3);
        " title="${v.name}">${v.icon||'🏪'}</div>`,
      iconSize: [22, 22], iconAnchor: [11, 11],
    });
    const marker = L.marker([v.lat, v.lng], { icon }).addTo(vendorLayer);
    marker.on('click', () => {
      if (typeof onClickCb === 'function') onClickCb(v);
      else showVendorPopup(v, marker);
    });
    marker.bindTooltip(v.name, { permanent: false, direction: 'top', className: 'zone-label' });
  });
  vendorLayer.addTo(mapInstance);
}

function showVendorPopup(v, marker) {
  const aClass = activityClass(v.activity_score);
  const popup = L.popup({ maxWidth: 240, className: '' })
    .setLatLng([v.lat, v.lng])
    .setContent(`
      <div class="zone-popup-header">
        <h4>${v.icon} ${v.name}</h4>
        <span>${v.category} · ${v.zone_name}</span>
      </div>
      <div class="zone-popup-body">
        <div class="popup-stat"><span class="ps-label">Activity Score</span><span class="ps-value">${v.activity_score}/100</span></div>
        <div class="popup-stat"><span class="ps-label">Today's Txns</span><span class="ps-value">${v.txns_today}</span></div>
        <div class="popup-stat"><span class="ps-label">Rating</span><span class="ps-value">⭐ ${v.rating}</span></div>
        <div class="popup-stat"><span class="ps-label">Peak Hour</span><span class="ps-value">${v.peak_hour}</span></div>
        <div class="popup-activity-row">
          <div class="popup-activity-label">Activity Level</div>
          <div class="popup-activity-bar">
            <div class="popup-activity-fill" style="width:${v.activity_score}%;background:${activityColor(v.activity_score)}"></div>
          </div>
        </div>
        <a class="popup-btn" href="vendor-profile.html?id=${v.id}">View Full Profile →</a>
      </div>
    `)
    .openOn(mapInstance);
}

// ─── Zone Polygons ────────────────────────────────────────────
function addZoneMarkers(zones, onClickCb) {
  zoneLayer.clearLayers();
  zones.forEach(z => {
    const color = z.activity_score >= 70 ? '#ef4444' :
                  z.activity_score >= 45 ? '#f97316' : '#22c55e';
    const circle = L.circle([z.lat, z.lng], {
      radius: 700,
      color, fillColor: color, fillOpacity: 0.12,
      weight: 2, dashArray: '4,4',
    }).addTo(zoneLayer);

    const label = L.marker([z.lat, z.lng], {
      icon: L.divIcon({
        className: '',
        html: `<div class="zone-label">${z.name}</div>`,
        iconSize: null,
      })
    }).addTo(zoneLayer);

    circle.on('click', () => {
      if (typeof onClickCb === 'function') onClickCb(z);
      else showZonePopup(z, circle);
    });
    label.on('click', () => {
      if (typeof onClickCb === 'function') onClickCb(z);
      else showZonePopup(z, circle);
    });
  });
  zoneLayer.addTo(mapInstance);
}

function showZonePopup(z, shape) {
  const lvl = z.activity_score >= 70 ? 'High' : z.activity_score >= 45 ? 'Medium' : 'Low';
  const clr = z.activity_score >= 70 ? '#ef4444' : z.activity_score >= 45 ? '#f97316' : '#22c55e';
  L.popup({ maxWidth: 260 })
    .setLatLng([z.lat, z.lng])
    .setContent(`
      <div class="zone-popup-header">
        <h4>📍 ${z.name}</h4>
        <span>${z.description}</span>
      </div>
      <div class="zone-popup-body">
        <div class="popup-stat"><span class="ps-label">Activity Score</span><span class="ps-value">${z.activity_score}/100</span></div>
        <div class="popup-stat"><span class="ps-label">Total Vendors</span><span class="ps-value">${z.vendors}</span></div>
        <div class="popup-stat"><span class="ps-label">Peak Hour</span><span class="ps-value">${z.peak_hour}</span></div>
        <div class="popup-stat"><span class="ps-label">Trend</span><span class="ps-value" style="text-transform:capitalize">${z.trend}</span></div>
        <div class="popup-activity-row">
          <div class="popup-activity-label">Activity Level — ${lvl}</div>
          <div class="popup-activity-bar">
            <div class="popup-activity-fill" style="width:${z.activity_score}%;background:${clr}"></div>
          </div>
        </div>
      </div>
    `)
    .openOn(mapInstance);
}

// ─── Map Controls ─────────────────────────────────────────────
function toggleHeatmap() {
  if (!heatLayer) return;
  if (showHeat) { mapInstance.removeLayer(heatLayer); showHeat = false; }
  else          { heatLayer.addTo(mapInstance);       showHeat = true;  }
}

function toggleVendors() {
  if (showVendors) { mapInstance.removeLayer(vendorLayer); showVendors = false; }
  else             { vendorLayer.addTo(mapInstance);       showVendors = true;  }
}

function filterMapVendors(filtered) {
  addVendorMarkers(filtered);
}

// ─── Traffic Map ──────────────────────────────────────────────
function initTrafficMap(elementId) {
  const tmap = L.map(elementId, { zoomControl: true }).setView([21.1458, 79.0882], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors', maxZoom: 19,
  }).addTo(tmap);

  // Traffic density circles
  const trafficZones = [
    { lat: 21.1459, lng: 79.0882, intensity: 0.95, name: 'Sitabuldi', color: '#ef4444', label: 'Very High Congestion' },
    { lat: 21.1531, lng: 79.0871, intensity: 0.80, name: 'Itwari',    color: '#f97316', label: 'High Congestion' },
    { lat: 21.1386, lng: 79.0680, intensity: 0.65, name: 'Dharampeth',color: '#eab308', label: 'Moderate' },
    { lat: 21.1536, lng: 79.0656, intensity: 0.55, name: 'Sadar',     color: '#eab308', label: 'Moderate' },
    { lat: 21.1497, lng: 79.0968, intensity: 0.40, name: 'Gandhibagh',color: '#22c55e', label: 'Low' },
    { lat: 21.1254, lng: 78.9963, intensity: 0.30, name: 'Hingna Rd', color: '#22c55e', label: 'Low' },
    { lat: 21.1186, lng: 79.0562, intensity: 0.35, name: 'Manish Ngr',color: '#22c55e', label: 'Low' },
  ];

  trafficZones.forEach(tz => {
    L.circle([tz.lat, tz.lng], {
      radius: 600 + tz.intensity * 500,
      color: tz.color, fillColor: tz.color, fillOpacity: 0.22, weight: 2
    }).addTo(tmap).bindPopup(`<b>${tz.name}</b><br>${tz.label}`);

    L.marker([tz.lat, tz.lng], {
      icon: L.divIcon({
        className: '',
        html: `<div class="zone-label" style="background:${tz.color}90;">${tz.name}</div>`,
      })
    }).addTo(tmap);
  });

  return tmap;
}
