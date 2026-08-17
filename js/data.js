// ============================================================
// LOKVYAPAR — Demo Data (Nagpur-focused)
// 10 Zones, 50 Vendors, 1000 Activity Records, 200 Reviews, 100 Complaints
// ============================================================

const ZONES = [
  { id: 'z01', name: 'Sitabuldi',        lat: 21.1459, lng: 79.0882, activity_score: 92, vendors: 9,  description: 'Central commercial hub', peak_hour: '18:00–20:00', trend: 'rising' },
  { id: 'z02', name: 'Itwari',           lat: 21.1531, lng: 79.0871, activity_score: 85, vendors: 7,  description: 'Old city market', peak_hour: '10:00–13:00', trend: 'stable' },
  { id: 'z03', name: 'Dharampeth',       lat: 21.1386, lng: 79.0680, activity_score: 74, vendors: 6,  description: 'Upscale residential & retail', peak_hour: '17:00–19:00', trend: 'rising' },
  { id: 'z04', name: 'Sadar',            lat: 21.1536, lng: 79.0656, activity_score: 68, vendors: 5,  description: 'Mixed commercial zone', peak_hour: '12:00–14:00', trend: 'stable' },
  { id: 'z05', name: 'Gandhibagh',       lat: 21.1497, lng: 79.0968, activity_score: 61, vendors: 4,  description: 'Heritage & wholesale market', peak_hour: '09:00–12:00', trend: 'declining' },
  { id: 'z06', name: 'Hingna Road',      lat: 21.1254, lng: 78.9963, activity_score: 55, vendors: 5,  description: 'Industrial corridor', peak_hour: '08:00–10:00', trend: 'stable' },
  { id: 'z07', name: 'Manish Nagar',     lat: 21.1186, lng: 79.0562, activity_score: 47, vendors: 4,  description: 'Suburban retail strip', peak_hour: '16:00–18:00', trend: 'rising' },
  { id: 'z08', name: 'Wardhaman Nagar',  lat: 21.1612, lng: 79.0948, activity_score: 40, vendors: 4,  description: 'Residential with local shops', peak_hour: '07:00–09:00', trend: 'stable' },
  { id: 'z09', name: 'Koradi Road',      lat: 21.2010, lng: 79.0700, activity_score: 33, vendors: 3,  description: 'Peri-urban market', peak_hour: '06:00–08:00', trend: 'declining' },
  { id: 'z10', name: 'Butibori',         lat: 21.0710, lng: 79.0022, activity_score: 25, vendors: 3,  description: 'MIDC industrial zone', peak_hour: '07:00–09:00', trend: 'stable' },
];

const CATEGORIES = ['Food & Beverage', 'Grocery', 'Electronics', 'Clothing & Apparel', 'Medical', 'Hardware', 'Street Food', 'Stationery', 'Jewellery', 'Home Decor'];
const CATEGORY_ICONS = {
  'Food & Beverage': '🍽️', 'Grocery': '🛒', 'Electronics': '📱', 'Clothing & Apparel': '👗',
  'Medical': '💊', 'Hardware': '🔧', 'Street Food': '🥘', 'Stationery': '📚', 'Jewellery': '💍', 'Home Decor': '🏠'
};

const VENDOR_NAMES = [
  'Shri Ram Kirana Store','Patel Electronics','Laxmi Sweet Mart','Krishna Medical','Om Namkeen','Bharat Hardware',
  'Maharashtra Dairy','Raju Paan Shop','Gajanan Fruits','Sai Baba Cloth House','Durga Jewellers','Ganesh Book Depot',
  'Vishnu Tea Stall','Shubham Mobile','Prakash Grocery','Ambe Vegetables','Santosh Restaurant','Nandini Bakery',
  'Chetan Stationery','Pallavi Boutique','Rajesh Electronics','Savita Sweet Shop','Hemant Hardware','Vijay Grocery',
  'Anita Medical Store','Pooja Cloth Centre','Deepak Namkeen','Suresh Auto Parts','Varsha Restaurant','Kishan Dairy',
  'Bhavna Jewellers','Rohit Mobile World','Sunita Kirana','Mahesh Fruits & Veg','Priya Bakery','Arun Book Store',
  'Kavita Hair Salon','Ramesh Tea Corner','Shyam Paan & Tobacco','Meena Home Furnishing','Vinod Electronics',
  'Lalita Sweet Home','Deepika Clothing','Harish Medical Centre','Ravi Street Food','Sheela Grocery','Ajay Dairy',
  'Neeta Jewels','Mohan Stationery','Uma Restaurant'
];

const STATUSES = ['open', 'open', 'open', 'busy', 'closed'];

// Generate 50 vendors
function generateVendors() {
  return VENDOR_NAMES.map((name, i) => {
    const zone = ZONES[i % ZONES.length];
    const cat  = CATEGORIES[i % CATEGORIES.length];
    const latOff = (Math.random() - 0.5) * 0.018;
    const lngOff = (Math.random() - 0.5) * 0.018;
    const score  = Math.floor(30 + Math.random() * 70);
    const rating = +(3.2 + Math.random() * 1.8).toFixed(1);
    const txns   = Math.floor(score * 1.2 + Math.random() * 40);
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    const trending = score > 70 && Math.random() > 0.5;
    const top      = rating > 4.3 && Math.random() > 0.4;
    return {
      id: `v${String(i+1).padStart(2,'0')}`,
      name, category: cat, icon: CATEGORY_ICONS[cat],
      zone_id: zone.id, zone_name: zone.name,
      lat: zone.lat + latOff, lng: zone.lng + lngOff,
      rating, activity_score: score, txns_today: txns,
      status, trending, top_rated: top,
      operating_hours: randomHours(),
      registered: randomDate(2022, 2024),
      complaints: Math.floor(Math.random() * 8),
      reviews_count: Math.floor(5 + Math.random() * 45),
      peak_hour: zone.peak_hour,
    };
  });
}

function randomHours() {
  const opens = ['06:00','07:00','08:00','09:00','10:00'];
  const closes = ['19:00','20:00','21:00','22:00'];
  return `${opens[Math.floor(Math.random()*opens.length)]} – ${closes[Math.floor(Math.random()*closes.length)]}`;
}
function randomDate(y1, y2) {
  const yr = y1 + Math.floor(Math.random()*(y2-y1+1));
  const mo = String(Math.floor(1+Math.random()*12)).padStart(2,'0');
  const dy = String(Math.floor(1+Math.random()*28)).padStart(2,'0');
  return `${yr}-${mo}-${dy}`;
}

// Generate 1000 activity records (hourly, last 30 days, for vendors)
function generateActivityRecords(vendors) {
  const records = [];
  const today = new Date();
  vendors.slice(0, 20).forEach(v => {
    for (let d = 0; d < 14; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() - d);
      const dateStr = date.toISOString().split('T')[0];
      for (let h = 6; h <= 22; h++) {
        const base = v.activity_score;
        const hourMult = getPeakMultiplier(h, v.zone_id);
        const txn = Math.max(0, Math.floor(base * hourMult * 0.5 + (Math.random()-0.4) * 15));
        if (txn > 0 || Math.random() > 0.7) {
          records.push({ vendor_id: v.id, zone_id: v.zone_id, date: dateStr, hour: h, transaction_count: txn });
        }
      }
    }
  });
  return records.slice(0, 1000);
}

function getPeakMultiplier(hour, zoneId) {
  const peakMap = {
    'z01': [18,19,20], 'z02': [10,11,12], 'z03': [17,18,19], 'z04': [12,13],
    'z05': [9,10,11],  'z06': [8,9],      'z07': [16,17,18], 'z08': [7,8],
    'z09': [6,7],      'z10': [7,8,9]
  };
  const peaks = peakMap[zoneId] || [10,11,12];
  if (peaks.includes(hour)) return 1.8 + Math.random() * 0.6;
  if (hour >= 6 && hour <= 22) return 0.4 + Math.random() * 0.6;
  return 0.1;
}

// 200 Reviews
const REVIEW_COMMENTS = [
  'Very good service, will visit again!', 'Shop is clean and products are fresh.',
  'Reasonable prices and friendly staff.', 'Waiting time is a bit long but quality is good.',
  'Excellent variety of products available.', 'The vendor is very helpful and honest.',
  'Good location, easy to find.', 'Products are of average quality.',
  'Fast service, no issues.', 'Slightly overpriced but good quality.',
  'The shop has been here for years and is very reliable.', 'Staff could be more polite.',
  'Great experience overall.', 'Not satisfied with service today.',
  'One of the best shops in this area!'
];
function generateReviews(vendors) {
  const reviews = [];
  for (let i = 0; i < 200; i++) {
    const v = vendors[Math.floor(Math.random() * vendors.length)];
    const r = 1 + Math.floor(Math.random() * 5);
    reviews.push({
      id: `r${i+1}`, vendor_id: v.id, vendor_name: v.name,
      rating: r,
      comment: REVIEW_COMMENTS[Math.floor(Math.random() * REVIEW_COMMENTS.length)],
      cleanliness: 1 + Math.floor(Math.random() * 5),
      service_quality: 1 + Math.floor(Math.random() * 5),
      created_at: randomDate(2024, 2025),
      reviewer: `User ***${String(Math.floor(1000+Math.random()*9000)).slice(1)}`,
    });
  }
  return reviews;
}

// 100 Complaints
const COMPLAINT_TYPES = ['Hygiene Issue','Price Gouging','Fake Product','Rude Behaviour','Illegal Activity','Wrong Measurement','No Receipt','Encroachment','Noise Disturbance','Other'];
const COMPLAINT_DESCS = [
  'The vendor was selling expired products without proper labelling.',
  'Prices charged were significantly above MRP.',
  'Vendor refused to issue a receipt after payment.',
  'The area around the shop is very unhygienic.',
  'Vendor was rude and used abusive language.',
  'Measurement weights appear to be tampered.',
  'Vendor is illegally blocking the footpath.',
  'Excessive noise from the shop disturbing residents.',
  'Suspected counterfeit products being sold.',
  'Vendor denied giving change and was aggressive.'
];
const COMPLAINT_STATUSES = ['open','open','pending','resolved'];

function generateComplaints(vendors) {
  const complaints = [];
  for (let i = 0; i < 100; i++) {
    const v = vendors[Math.floor(Math.random() * vendors.length)];
    complaints.push({
      id: `c${i+1}`, vendor_id: v.id, vendor_name: v.name, zone_name: v.zone_name,
      type: COMPLAINT_TYPES[Math.floor(Math.random() * COMPLAINT_TYPES.length)],
      description: COMPLAINT_DESCS[Math.floor(Math.random() * COMPLAINT_DESCS.length)],
      status: COMPLAINT_STATUSES[Math.floor(Math.random() * COMPLAINT_STATUSES.length)],
      created_at: randomDate(2024, 2025),
      complainant: `Citizen ***${String(Math.floor(1000+Math.random()*9000)).slice(1)}`,
    });
  }
  return complaints;
}

// Hourly zone aggregation for charts
function getHourlyZoneData(records, zoneId) {
  const hours = Array.from({length:24},(_,i)=>i);
  return hours.map(h => {
    const relevant = records.filter(r => r.zone_id === zoneId && r.hour === h);
    const avg = relevant.length ? Math.round(relevant.reduce((s,r)=>s+r.transaction_count,0)/relevant.length) : 0;
    return avg;
  });
}

function getDailyData(records, zoneId) {
  const byDate = {};
  records.filter(r=>r.zone_id===zoneId).forEach(r=>{
    byDate[r.date] = (byDate[r.date]||0) + r.transaction_count;
  });
  return Object.entries(byDate).sort(([a],[b])=>a.localeCompare(b)).slice(-14);
}

// ─── Singleton data store ────────────────────────────────────
const LokData = (() => {
  const vendors  = generateVendors();
  const records  = generateActivityRecords(vendors);
  const reviews  = generateReviews(vendors);
  const complaints = generateComplaints(vendors);

  return {
    zones: ZONES, vendors, records, reviews, complaints,
    getVendor: id => vendors.find(v=>v.id===id),
    getZone:   id => ZONES.find(z=>z.id===id),
    getVendorReviews: vid => reviews.filter(r=>r.vendor_id===vid),
    getVendorComplaints: vid => complaints.filter(c=>c.vendor_id===vid),
    getZoneVendors: zid => vendors.filter(v=>v.zone_id===zid),
    getHourlyZoneData: (zid) => getHourlyZoneData(records, zid),
    getDailyData: (zid) => getDailyData(records, zid),
    CATEGORY_ICONS,
    CATEGORIES,
    topVendors: () => [...vendors].sort((a,b)=>b.activity_score-a.activity_score).slice(0,12),
    stats: () => ({
      total_vendors: vendors.length,
      active_zones: ZONES.length,
      high_activity: ZONES.filter(z=>z.activity_score>70).length,
      today_txns: vendors.reduce((s,v)=>s+v.txns_today,0),
      predicted_peak: ZONES.filter(z=>z.activity_score>60).slice(0,3).map(z=>z.name).join(', '),
    }),
  };
})();
