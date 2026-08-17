// ============================================================
// LOKVYAPAR — Chart.js Module
// ============================================================

const CHART_COLORS = {
  blue:   '#1149A3',
  orange: '#FF6B00',
  green:  '#2E7D32',
  red:    '#E53935',
  yellow: '#F9A825',
  gray:   '#9CA3AF',
};

const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: { font: { family: "'Noto Sans', sans-serif", size: 11 }, padding: 16 }
    },
    tooltip: {
      backgroundColor: '#1F2937',
      titleFont: { family: "'Noto Sans', sans-serif", size: 12, weight: 'bold' },
      bodyFont:  { family: "'Noto Sans', sans-serif", size: 11 },
      padding: 10, cornerRadius: 4,
    }
  },
  scales: {
    x: { grid: { color: '#F3F4F6' }, ticks: { font: { family: "'Noto Sans', sans-serif", size: 11 } } },
    y: { grid: { color: '#F3F4F6' }, ticks: { font: { family: "'Noto Sans', sans-serif", size: 11 } }, beginAtZero: true }
  }
};

// ─── Hourly Activity Line Chart ───────────────────────────────
function renderHourlyChart(canvasId, zoneId = 'z01') {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  const hours = Array.from({length:24},(_,i)=>`${String(i).padStart(2,'0')}:00`);
  const data  = LokData.getHourlyZoneData(zoneId);

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: hours,
      datasets: [{
        label: 'Avg Transactions/Hour',
        data, fill: true,
        borderColor: CHART_COLORS.blue,
        backgroundColor: 'rgba(17,73,163,0.08)',
        borderWidth: 2, pointRadius: 3, tension: 0.4,
      }]
    },
    options: {
      ...CHART_DEFAULTS,
      plugins: { ...CHART_DEFAULTS.plugins, tooltip: { ...CHART_DEFAULTS.plugins.tooltip,
        callbacks: { label: ctx => ` ${ctx.parsed.y} transactions` }
      }},
    }
  });
}

// ─── Daily Bar Chart ──────────────────────────────────────────
function renderDailyChart(canvasId, zoneId = 'z01') {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  const daily = LokData.getDailyData(zoneId);
  const labels = daily.map(([d]) => d.slice(5));
  const values = daily.map(([,v]) => v);

  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Daily Transactions',
        data: values,
        backgroundColor: CHART_COLORS.orange,
        borderRadius: 4,
        borderSkipped: false,
      }]
    },
    options: { ...CHART_DEFAULTS }
  });
}

// ─── Zone Comparison Bar Chart ────────────────────────────────
function renderZoneComparisonChart(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  const zones = LokData.zones;

  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: zones.map(z => z.name),
      datasets: [{
        label: 'Activity Score',
        data: zones.map(z => z.activity_score),
        backgroundColor: zones.map(z =>
          z.activity_score >= 70 ? 'rgba(229,57,53,0.8)' :
          z.activity_score >= 45 ? 'rgba(255,107,0,0.8)' : 'rgba(46,125,50,0.8)'
        ),
        borderRadius: 4,
      }]
    },
    options: {
      ...CHART_DEFAULTS,
      indexAxis: 'y',
      scales: {
        x: { ...CHART_DEFAULTS.scales.x, max: 100 },
        y: { grid: { display: false }, ticks: { font: { family:"'Noto Sans',sans-serif", size: 11 } } }
      }
    }
  });
}

// ─── Weekly Trend Doughnut ────────────────────────────────────
function renderActivityDonut(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  const high   = LokData.zones.filter(z=>z.activity_score>=70).length;
  const medium = LokData.zones.filter(z=>z.activity_score>=40&&z.activity_score<70).length;
  const low    = LokData.zones.filter(z=>z.activity_score<40).length;

  return new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['High Activity','Medium Activity','Low Activity'],
      datasets: [{ data: [high, medium, low],
        backgroundColor: ['#ef4444','#f97316','#22c55e'],
        borderWidth: 0, hoverOffset: 4
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { font: { family:"'Noto Sans',sans-serif", size: 11 }, padding: 12 } },
        tooltip: { backgroundColor: '#1F2937' },
      },
      cutout: '65%',
    }
  });
}

// ─── Weekly Trend Line (vendor profile) ───────────────────────
function renderWeeklyTrend(canvasId, vendorId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const vendor = LokData.getVendor(vendorId);
  const base   = vendor ? vendor.activity_score : 50;
  const data   = days.map(() => Math.max(10, Math.floor(base * (0.6 + Math.random() * 0.8))));

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [{
        label: 'Weekly Activity',
        data, fill: true,
        borderColor: CHART_COLORS.orange,
        backgroundColor: 'rgba(255,107,0,0.08)',
        borderWidth: 2, pointRadius: 4, tension: 0.3,
      }]
    },
    options: { ...CHART_DEFAULTS, plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } } }
  });
}

// ─── Activity Heatmap (hour × day) ───────────────────────────
function renderHeatmapTable(containerId, zoneId = 'z01') {
  const el = document.getElementById(containerId);
  if (!el) return;
  const hours = [6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22];
  const days  = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  let html = `<table class="heatmap-table"><thead><tr><th>Hour</th>${days.map(d=>`<th>${d}</th>`).join('')}</tr></thead><tbody>`;

  // Inline peak hour map (mirrors data.js logic without needing global access)
  const peakMap = {
    'z01':[18,19,20],'z02':[10,11,12],'z03':[17,18,19],'z04':[12,13],
    'z05':[9,10,11],'z06':[8,9],'z07':[16,17,18],'z08':[7,8],'z09':[6,7],'z10':[7,8,9]
  };
  const peakHours = peakMap[zoneId] || [10,11,12];

  hours.forEach(h => {
    html += `<tr><th>${String(h).padStart(2,'0')}:00</th>`;
    days.forEach((_,di) => {
      const isPeak = peakHours.includes(h);
      const mult   = isPeak ? 1.8 + Math.random() * 0.6 : 0.4 + Math.random() * 0.6;
      const val    = Math.min(10, Math.floor(mult * (3 + Math.random() * 4) + (di===5||di===6 ? 2:0)));
      html += `<td class="hm-cell hm-${val}" title="${val}/10">${val}</td>`;
    });
    html += `</tr>`;
  });
  html += `</tbody></table>`;
  el.innerHTML = html;
}

// ─── Monthly Activity Bar ─────────────────────────────────────
function renderMonthlyChart(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'];
  const values = [3200,3800,4100,4500,4300,5100,5600,4900];

  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [{
        label: 'Total Zone Transactions (000s)',
        data: values,
        backgroundColor: 'rgba(17,73,163,0.75)',
        borderRadius: 4,
      },{
        label: 'Predicted',
        data: [null,null,null,null,null,null,null,null,5400,5700,5500,6000],
        backgroundColor: 'rgba(255,107,0,0.5)',
        borderRadius: 4,
      }]
    },
    options: { ...CHART_DEFAULTS }
  });
}

// ─── Category Distribution Pie ────────────────────────────────
function renderCategoryPie(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  const catCount = {};
  LokData.vendors.forEach(v => { catCount[v.category] = (catCount[v.category]||0) + 1; });
  const labels = Object.keys(catCount);
  const values = Object.values(catCount);
  const colors = ['#1149A3','#FF6B00','#2E7D32','#E53935','#F9A825','#7C3AED','#0891B2','#BE185D','#15803D','#C2410C'];

  return new Chart(ctx, {
    type: 'pie',
    data: {
      labels,
      datasets: [{ data: values, backgroundColor: colors, borderWidth: 0, hoverOffset: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { font: { family:"'Noto Sans',sans-serif", size: 10 }, padding: 10 } },
        tooltip: { backgroundColor: '#1F2937' },
      }
    }
  });
}
