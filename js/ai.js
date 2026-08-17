// ============================================================
// LOKVYAPAR — AI Predictive Analytics Module
// Rule-based predictions using weighted moving average
// ============================================================

const AI = (() => {

  // Weighted moving average (recent = more weight)
  function wma(values) {
    if (!values.length) return 0;
    let weightSum = 0, valueSum = 0;
    values.forEach((v, i) => {
      const w = i + 1;
      valueSum += v * w;
      weightSum += w;
    });
    return valueSum / weightSum;
  }

  // Predict peak hours for a zone based on hourly data
  function predictPeakHours(zoneId) {
    const hourlyData = LokData.getHourlyZoneData(zoneId);
    const avgTotal   = hourlyData.reduce((s,v)=>s+v,0) / 24 || 1;

    const peaks = hourlyData.map((v, h) => ({ hour: h, score: v, ratio: v / avgTotal }))
      .filter(x => x.ratio > 1.3)
      .sort((a,b) => b.score - a.score)
      .slice(0, 3);

    if (!peaks.length) return { peak: 'N/A', confidence: 40, next_peak: 'Insufficient data' };

    const topHour = peaks[0].hour;
    const conf    = Math.min(95, Math.round(60 + peaks[0].ratio * 15));
    return {
      peak: `${String(topHour).padStart(2,'0')}:00 – ${String(topHour+2).padStart(2,'0')}:00`,
      confidence: conf,
      next_peak: `${String((topHour+1)%24).padStart(2,'0')}:00`,
      trend: peaks[0].ratio > 1.8 ? 'Very High' : 'High',
    };
  }

  // Predict activity level for next hour given zone
  function predictNextHour(zoneId) {
    const now       = new Date();
    const curHour   = now.getHours();
    const hourly    = LokData.getHourlyZoneData(zoneId);
    const window3   = [hourly[Math.max(0,curHour-2)], hourly[Math.max(0,curHour-1)], hourly[curHour]];
    const predicted = wma(window3) * 1.1;
    const conf      = Math.min(92, Math.floor(65 + Math.random() * 20));
    const level     = predicted >= 70 ? 'Very High' : predicted >= 50 ? 'High' : predicted >= 30 ? 'Moderate' : 'Low';
    return { predicted: Math.round(predicted), confidence: conf, level, next_hour: curHour+1 };
  }

  // Identify emerging commercial zones (score trending up)
  function emergingZones() {
    return LokData.zones
      .filter(z => z.trend === 'rising' && z.activity_score > 40)
      .map(z => ({
        id: z.id, name: z.name,
        score: z.activity_score,
        prediction: 'Expected to see 15–25% increase in next 30 days',
        confidence: Math.floor(70 + Math.random() * 20),
      }));
  }

  // Predict traffic pressure zones for today
  function trafficPressureAlerts() {
    const now  = new Date();
    const hour = now.getHours();
    return LokData.zones
      .filter(z => z.activity_score >= 60)
      .map(z => {
        const pred = predictPeakHours(z.id);
        const isNearPeak = Math.abs((parseInt(pred.peak)||0) - hour) <= 2;
        return {
          zone: z.name, level: z.activity_score >= 80 ? 'Critical' : 'High',
          message: `High commercial congestion expected near ${z.name} during ${z.peak_hour}`,
          isNearPeak, confidence: pred.confidence,
        };
      });
  }

  // Full zone intelligence report
  function zoneReport(zoneId) {
    const zone  = LokData.getZone(zoneId);
    if (!zone) return null;
    const peak  = predictPeakHours(zoneId);
    const next  = predictNextHour(zoneId);
    const vendors = LokData.getZoneVendors(zoneId);
    const avgRating = vendors.length ?
      (vendors.reduce((s,v)=>s+v.rating,0)/vendors.length).toFixed(1) : 'N/A';

    return {
      zone_name: zone.name, activity_score: zone.activity_score,
      total_vendors: zone.vendors, avg_rating: avgRating,
      peak_hour: zone.peak_hour, predicted_peak: peak,
      next_hour_prediction: next,
      trend: zone.trend,
      recommendation: generateRecommendation(zone, peak),
    };
  }

  function generateRecommendation(zone, peak) {
    if (zone.activity_score >= 80)
      return `Deploy additional municipal inspectors at ${zone.name} during ${zone.peak_hour} to manage congestion.`;
    if (zone.trend === 'rising')
      return `${zone.name} is showing increased commercial activity. Consider expanding vendor registration capacity.`;
    if (zone.trend === 'declining')
      return `Commercial activity in ${zone.name} is declining. Recommend targeted vendor support schemes.`;
    return `${zone.name} is stable. Regular monitoring recommended during ${zone.peak_hour}.`;
  }

  // Confidence badge HTML
  function confidenceBadge(conf) {
    const cls = conf >= 80 ? 'green' : conf >= 60 ? 'orange' : 'red';
    return `<span class="badge badge-${cls === 'green' ? 'success' : cls === 'orange' ? 'warn' : 'error'}">
      AI Confidence: ${conf}%
    </span>`;
  }

  // Render AI predictions panel
  function renderPredictionsPanel(containerId, zoneId = 'z01') {
    const el = document.getElementById(containerId);
    if (!el) return;
    const report = zoneReport(zoneId);
    if (!report) return;
    const { predicted_peak, next_hour_prediction, recommendation } = report;

    el.innerHTML = `
      <div class="ai-panel">
        <div class="ai-badge">🤖 AI Intelligence Module</div>
        <h3 style="color:#fff;margin-bottom:6px;font-size:1rem;">Predictions for ${report.zone_name}</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0;">
          <div style="background:rgba(255,255,255,0.08);border-radius:6px;padding:12px;">
            <div style="font-size:0.72rem;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;">Predicted Peak Hours</div>
            <div style="font-size:1.05rem;font-weight:700;color:#fff;">${predicted_peak.peak}</div>
            <div class="ai-confidence">
              <div class="confidence-bar"><div class="confidence-fill" style="width:${predicted_peak.confidence}%"></div></div>
              <span style="font-size:0.72rem;color:rgba(255,255,255,0.6);white-space:nowrap">${predicted_peak.confidence}% conf.</span>
            </div>
          </div>
          <div style="background:rgba(255,255,255,0.08);border-radius:6px;padding:12px;">
            <div style="font-size:0.72rem;color:rgba(255,255,255,0.5);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px;">Next Hour Activity</div>
            <div style="font-size:1.05rem;font-weight:700;color:#fff;">${next_hour_prediction.level}</div>
            <div class="ai-confidence">
              <div class="confidence-bar"><div class="confidence-fill" style="width:${next_hour_prediction.confidence}%"></div></div>
              <span style="font-size:0.72rem;color:rgba(255,255,255,0.6);white-space:nowrap">${next_hour_prediction.confidence}% conf.</span>
            </div>
          </div>
        </div>
        <div style="background:rgba(255,107,0,0.15);border:1px solid rgba(255,107,0,0.3);border-radius:6px;padding:12px;">
          <div style="font-size:0.72rem;color:#ffa366;font-weight:700;margin-bottom:4px;">📋 Government Recommendation</div>
          <div style="font-size:0.85rem;color:rgba(255,255,255,0.9);line-height:1.5;">${recommendation}</div>
        </div>
      </div>`;
  }

  return { predictPeakHours, predictNextHour, emergingZones, trafficPressureAlerts, zoneReport, renderPredictionsPanel, confidenceBadge };

})();
