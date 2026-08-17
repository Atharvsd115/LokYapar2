// ============================================================
// LOKVYAPAR — Vendor Dashboard Module
// ============================================================

const VendorDash = (() => {

  let _vendor = null;

  function init() {
    if (!Auth.requireRole('vendor', 'vendor-login.html')) return;
    const user = Auth.currentUser();

    // For demo: pick a vendor from data that matches
    _vendor = LokData.vendors[0];

    document.getElementById('vendor-user-name').textContent = user.name || user.email;
    document.getElementById('vendor-shop-name').textContent = _vendor.name;

    loadProfile();
    loadAnalytics();
    loadReviews();
    loadComplaints();
    initSidebar();
  }

  // ─── Profile ──────────────────────────────────────────────
  function loadProfile() {
    const v = _vendor;
    if (!v) return;
    setField('vd-name',     v.name);
    setField('vd-category', v.category);
    setField('vd-zone',     v.zone_name);
    setField('vd-hours',    v.operating_hours);
    setField('vd-rating',   `⭐ ${v.rating}`);
    setField('vd-status',   v.status);
    setField('vd-peak',     v.peak_hour);
    setField('vd-since',    v.registered);
    setField('vd-activity', `${v.activity_score}/100`);
    setField('vd-txns',     v.txns_today);

    // KPI cards
    setKPI('vkpi-score',    v.activity_score);
    setKPI('vkpi-txns',     v.txns_today);
    setKPI('vkpi-reviews',  v.reviews_count);
    setKPI('vkpi-complaints', v.complaints);
  }

  function setField(id, val) {
    const el = document.getElementById(id);
    if (el) {
      if (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') el.value = val;
      else el.textContent = val;
    }
  }
  function setKPI(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  // ─── Analytics ────────────────────────────────────────────
  function loadAnalytics() {
    if (!_vendor) return;
    if (typeof renderWeeklyTrend    === 'function') renderWeeklyTrend('vd-weekly-chart',  _vendor.id);
    if (typeof renderHourlyChart    === 'function') renderHourlyChart('vd-hourly-chart',   _vendor.zone_id);
    if (typeof renderDailyChart     === 'function') renderDailyChart('vd-daily-chart',     _vendor.zone_id);
    if (typeof AI !== 'undefined' && AI.renderPredictionsPanel)
      AI.renderPredictionsPanel('vd-ai-panel', _vendor.zone_id);
  }

  // ─── Reviews ──────────────────────────────────────────────
  function loadReviews() {
    const container = document.getElementById('vd-reviews-list');
    if (!container || !_vendor) return;
    const reviews = LokData.getVendorReviews(_vendor.id);
    if (!reviews.length) {
      container.innerHTML = '<div style="padding:24px;text-align:center;color:var(--gray-400)">No reviews yet.</div>';
      return;
    }
    const avgRating = (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1);
    document.getElementById('vd-avg-rating') && (document.getElementById('vd-avg-rating').textContent = avgRating);

    container.innerHTML = reviews.slice(0, 15).map(r => {
      const stars = '★'.repeat(r.rating) + '☆'.repeat(5-r.rating);
      return `<div class="review-item">
        <div class="review-header">
          <div>
            <span class="reviewer-name">${r.reviewer}</span>
            <span class="stars" style="margin-left:8px">${stars}</span>
          </div>
          <span class="review-date">${r.created_at}</span>
        </div>
        <div class="review-text">${r.comment}</div>
        <div class="review-meta">
          <span class="review-meta-item">🧹 Cleanliness: ${r.cleanliness}/5</span>
          <span class="review-meta-item">⚡ Service: ${r.service_quality}/5</span>
        </div>
      </div>`;
    }).join('');
  }

  // ─── Complaints ────────────────────────────────────────────
  function loadComplaints() {
    const container = document.getElementById('vd-complaints-list');
    if (!container || !_vendor) return;
    const complaints = LokData.getVendorComplaints(_vendor.id);
    if (!complaints.length) {
      container.innerHTML = '<div style="padding:24px;text-align:center;color:var(--gray-400)">No complaints registered.</div>';
      return;
    }
    container.innerHTML = complaints.map(c => `
      <div class="list-item">
        <div class="list-item-icon" style="background:var(--red-100);color:var(--red-600)">⚠️</div>
        <div class="list-item-content">
          <div class="list-item-title">${c.type}</div>
          <div class="list-item-sub">${c.description.slice(0,100)}…</div>
          <div class="list-item-meta">
            <span class="status-chip ${c.status}">${c.status}</span>
            <span class="text-xs text-muted">${c.created_at}</span>
          </div>
        </div>
      </div>`).join('');
  }

  // ─── Profile Update ────────────────────────────────────────
  function saveProfile(e) {
    e.preventDefault();
    // In demo mode just show success
    showToast('Profile updated successfully (Demo Mode).', 'success');
  }

  // ─── Sidebar ───────────────────────────────────────────────
  function initSidebar() {
    document.querySelectorAll('.sidebar-link[data-tab]').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        const tab = link.dataset.tab;
        document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        document.querySelectorAll('.dash-tab').forEach(t => t.style.display = 'none');
        const target = document.getElementById(`tab-${tab}`);
        if (target) target.style.display = 'block';
      });
    });
  }

  function showToast(msg, type = 'info') {
    const colors = { success: '#2E7D32', danger: '#E53935', info: '#0A2558' };
    const t = document.createElement('div');
    t.style.cssText = `position:fixed;bottom:24px;right:24px;z-index:9999;
      background:${colors[type]||colors.info};color:#fff;padding:12px 20px;
      border-radius:6px;font-size:0.88rem;font-weight:600;
      box-shadow:0 4px 16px rgba(0,0,0,0.3);`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }

  return { init, saveProfile, loadReviews, loadComplaints };
})();
