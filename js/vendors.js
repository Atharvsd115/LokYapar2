// ============================================================
// LOKVYAPAR — Vendors UI Module
// ============================================================

let _allVendors = [];
let _filters = { zone: '', category: '', activity: '', date: 'today', search: '' };

function initVendors(containerId) {
  _allVendors = LokData.vendors;
  renderVendors(containerId, _allVendors);
}

function renderVendors(containerId, vendors) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (vendors.length === 0) {
    container.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--gray-400)">
      <div style="font-size:2rem;margin-bottom:8px">🔍</div>
      <p>No vendors match the current filters.</p>
    </div>`;
    return;
  }

  container.innerHTML = vendors.map(v => vendorCardHTML(v)).join('');

  // Animate in
  container.querySelectorAll('.vendor-card').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(12px)';
    setTimeout(() => {
      el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, i * 40);
  });
}

function vendorCardHTML(v) {
  const stars = '★'.repeat(Math.round(v.rating)) + '☆'.repeat(5 - Math.round(v.rating));
  const actClass = v.activity_score >= 75 ? 'vhigh' : v.activity_score >= 55 ? 'high' :
                   v.activity_score >= 35 ? 'medium' : '';
  const badge = v.trending ? `<span class="vendor-badge badge-trending">🔥 Trending</span>` :
                v.top_rated ? `<span class="vendor-badge badge-top">⭐ Top Rated</span>` : '';

  return `
    <div class="vendor-card" onclick="openVendorProfile('${v.id}')" role="button" tabindex="0">
      <div class="vendor-card-header">
        <div class="vendor-avatar">${v.icon}</div>
        <div class="vendor-card-title">
          <h4>${v.name}</h4>
          <span>${v.category}</span>
        </div>
        ${badge}
      </div>
      <div class="vendor-card-body">
        <div class="vendor-meta">
          <div class="vendor-meta-item">
            <label>Zone</label>
            <span>${v.zone_name}</span>
          </div>
          <div class="vendor-meta-item">
            <label>Rating</label>
            <span class="stars" title="${v.rating}/5">${stars}</span>
          </div>
          <div class="vendor-meta-item">
            <label>Today's Txns</label>
            <span>${v.txns_today}</span>
          </div>
          <div class="vendor-meta-item">
            <label>Activity</label>
            <span style="color:${actColor(v.activity_score)};font-weight:700">${v.activity_score}/100</span>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <span class="text-xs text-muted">Activity Index</span>
            <span class="text-xs font-bold" style="color:${actColor(v.activity_score)}">${actLabel(v.activity_score)}</span>
          </div>
          <div class="activity-bar">
            <div class="activity-fill ${actClass}" style="width:${v.activity_score}%"></div>
          </div>
        </div>
      </div>
      <div class="vendor-card-footer">
        <span class="status-dot ${v.status}">${v.status.charAt(0).toUpperCase()+v.status.slice(1)}</span>
        <span class="text-xs text-muted">Peak: ${v.peak_hour}</span>
      </div>
    </div>`;
}

function actColor(score) {
  if (score >= 75) return '#ef4444';
  if (score >= 55) return '#f97316';
  if (score >= 35) return '#eab308';
  return '#22c55e';
}
function actLabel(score) {
  if (score >= 75) return 'Very High';
  if (score >= 55) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}

// ─── Filter Logic ─────────────────────────────────────────────
function applyFilters(containerId) {
  let filtered = [..._allVendors];

  if (_filters.zone)     filtered = filtered.filter(v => v.zone_id === _filters.zone);
  if (_filters.category) filtered = filtered.filter(v => v.category === _filters.category);
  if (_filters.search)   filtered = filtered.filter(v =>
    v.name.toLowerCase().includes(_filters.search.toLowerCase()) ||
    v.zone_name.toLowerCase().includes(_filters.search.toLowerCase())
  );

  switch(_filters.activity) {
    case 'trending': filtered = filtered.filter(v => v.trending); break;
    case 'top':      filtered = filtered.filter(v => v.top_rated); break;
    case 'high':     filtered = filtered.filter(v => v.activity_score >= 70); break;
    case 'medium':   filtered = filtered.filter(v => v.activity_score >= 40 && v.activity_score < 70); break;
    case 'low':      filtered = filtered.filter(v => v.activity_score < 40); break;
  }

  // Sort
  filtered.sort((a,b) => b.activity_score - a.activity_score);

  renderVendors(containerId, filtered);

  // Update map if available
  if (typeof filterMapVendors === 'function') filterMapVendors(filtered);

  return filtered;
}

function setFilter(key, value, containerId) {
  _filters[key] = value;
  return applyFilters(containerId);
}

function openVendorProfile(vendorId) {
  window.location.href = `vendor-profile.html?id=${vendorId}`;
}

// ─── Top Vendors Ranking ──────────────────────────────────────
function renderTopVendors(containerId, limit = 8) {
  const top = LokData.topVendors().slice(0, limit);
  renderVendors(containerId, top);
}

// ─── Populate filter dropdowns ────────────────────────────────
function populateZoneFilter(selectId) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML = `<option value="">All Zones</option>` +
    LokData.zones.map(z => `<option value="${z.id}">${z.name}</option>`).join('');
}

function populateCategoryFilter(selectId) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML = `<option value="">All Categories</option>` +
    LokData.CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('');
}
