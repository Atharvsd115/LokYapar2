// ============================================================
// LOKVYAPAR — Government Dashboard Module
// ============================================================

const GovDash = (() => {

  function init() {
    if (!Auth.requireRole('government_admin', 'government-login.html')) return;
    const user = Auth.currentUser();
    document.getElementById('gov-user-name').textContent = user.name || user.email;

    loadStats();
    loadComplaints();
    loadVendorApplications();
    loadZoneAnalytics();
    initSidebar();
  }

  // ─── Stats ────────────────────────────────────────────────
  function loadStats() {
    const stats = LokData.stats();
    const complaints = LokData.complaints;
    const pending = complaints.filter(c => c.status === 'open' || c.status === 'pending').length;

    setKPI('kpi-total-vendors', stats.total_vendors);
    setKPI('kpi-active-zones',  stats.active_zones);
    setKPI('kpi-complaints',    pending, 'badge badge-error');
    setKPI('kpi-txns',          stats.today_txns.toLocaleString());

    // Charts
    if (typeof renderZoneComparisonChart === 'function') renderZoneComparisonChart('gov-zone-chart');
    if (typeof renderActivityDonut === 'function')       renderActivityDonut('gov-activity-donut');
    if (typeof renderMonthlyChart === 'function')        renderMonthlyChart('gov-monthly-chart');
    if (typeof renderCategoryPie === 'function')         renderCategoryPie('gov-category-pie');
    if (typeof renderHeatmapTable === 'function')        renderHeatmapTable('gov-heatmap-table');
  }

  function setKPI(id, val, cls = '') {
    const el = document.getElementById(id);
    if (el) el.innerHTML = cls ? `<span class="${cls}">${val}</span>` : val;
  }

  // ─── Complaints ────────────────────────────────────────────
  function loadComplaints(filter = 'all') {
    const container = document.getElementById('complaints-list');
    if (!container) return;

    let data = [...LokData.complaints];
    if (filter !== 'all') data = data.filter(c => c.status === filter);
    data.sort((a,b) => b.created_at.localeCompare(a.created_at));
    data = data.slice(0, 25);

    container.innerHTML = data.map(c => {
      const typeColor = { open: 'red', pending: 'orange', resolved: 'blue' }[c.status] || 'gray';
      return `
        <div class="list-item">
          <div class="list-item-icon" style="background:var(--red-100);color:var(--red-600)">⚠️</div>
          <div class="list-item-content">
            <div class="list-item-title">${c.type} — ${c.vendor_name}</div>
            <div class="list-item-sub">${c.description.slice(0,90)}…</div>
            <div class="list-item-meta">
              <span class="status-chip ${c.status}">${c.status}</span>
              <span class="badge badge-info">${c.zone_name}</span>
              <span class="text-xs text-muted">${c.created_at}</span>
            </div>
          </div>
          <div class="list-item-actions">
            ${c.status === 'open' ? `
              <button class="btn btn-sm btn-success" onclick="GovDash.resolveComplaint('${c.id}')">Resolve</button>
            ` : ''}
          </div>
        </div>`;
    }).join('') || '<div style="padding:24px;text-align:center;color:var(--gray-400)">No complaints found.</div>';
  }

  function resolveComplaint(id) {
    const c = LokData.complaints.find(x => x.id === id);
    if (c) {
      c.status = 'resolved';
      loadComplaints();
      loadStats();
      showToast('Complaint marked as resolved.', 'success');
    }
  }

  // ─── Vendor Applications ───────────────────────────────────
  function loadVendorApplications() {
    const container = document.getElementById('vendor-applications');
    if (!container) return;

    // Simulate pending applications from vendors
    const pendingVendors = LokData.vendors
      .filter(v => Math.random() > 0.7)
      .slice(0, 8);

    container.innerHTML = pendingVendors.map(v => `
      <div class="list-item">
        <div class="list-item-icon" style="background:var(--blue-50);color:var(--blue-800);font-size:1.2rem">${v.icon}</div>
        <div class="list-item-content">
          <div class="list-item-title">${v.name}</div>
          <div class="list-item-sub">${v.category} · ${v.zone_name} · Registered: ${v.registered}</div>
          <div class="list-item-meta">
            <span class="status-chip pending">Pending Review</span>
          </div>
        </div>
        <div class="list-item-actions">
          <button class="btn btn-sm btn-success" onclick="GovDash.approveVendor('${v.id}')">Approve</button>
          <button class="btn btn-sm btn-danger"  onclick="GovDash.rejectVendor('${v.id}')">Reject</button>
        </div>
      </div>`).join('') || '<div style="padding:24px;text-align:center;color:var(--gray-400)">No pending applications.</div>';
  }

  function approveVendor(id) {
    const v = LokData.vendors.find(x=>x.id===id);
    if (v) { showToast(`${v.name} approved.`, 'success'); loadVendorApplications(); }
  }
  function rejectVendor(id) {
    const v = LokData.vendors.find(x=>x.id===id);
    if (v) { showToast(`${v.name} application rejected.`, 'danger'); loadVendorApplications(); }
  }

  // ─── Zone Analytics ────────────────────────────────────────
  function loadZoneAnalytics() {
    const container = document.getElementById('zone-analytics-table');
    if (!container) return;
    container.innerHTML = `<table class="data-table">
      <thead><tr>
        <th>Zone</th><th>Activity Score</th><th>Vendors</th><th>Peak Hour</th><th>Trend</th><th>AI Prediction</th>
      </tr></thead>
      <tbody>
        ${LokData.zones.map(z => {
          const pred = AI.predictPeakHours(z.id);
          const trendBadge = z.trend === 'rising'   ? '<span class="badge badge-success">↑ Rising</span>' :
                             z.trend === 'declining' ? '<span class="badge badge-error">↓ Declining</span>' :
                                                      '<span class="badge badge-info">→ Stable</span>';
          return `<tr>
            <td><strong>${z.name}</strong></td>
            <td>
              <div style="display:flex;align-items:center;gap:8px;">
                <div style="flex:1;height:6px;background:var(--gray-100);border-radius:3px;overflow:hidden">
                  <div style="height:100%;width:${z.activity_score}%;background:${z.activity_score>=70?'#ef4444':z.activity_score>=45?'#f97316':'#22c55e'};border-radius:3px"></div>
                </div>
                <span style="font-weight:700;color:var(--gray-900)">${z.activity_score}</span>
              </div>
            </td>
            <td>${z.vendors}</td>
            <td>${z.peak_hour}</td>
            <td>${trendBadge}</td>
            <td><span class="text-xs">${pred.peak}</span> <span class="badge badge-info">${pred.confidence}%</span></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>`;
  }

  // ─── Sidebar Navigation ────────────────────────────────────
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
      box-shadow:0 4px 16px rgba(0,0,0,0.3);max-width:280px;`;
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }

  return { init, loadComplaints, approveVendor, rejectVendor, resolveComplaint };
})();
