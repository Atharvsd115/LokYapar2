// ============================================================
// LOKVYAPAR — Supabase Config
// Replace SUPABASE_URL and SUPABASE_ANON_KEY with your project credentials
// ============================================================

const SUPABASE_URL  = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON = 'YOUR_SUPABASE_ANON_KEY';

// Supabase client (loaded via CDN in HTML)
let supabase = null;
try {
  if (typeof window !== 'undefined' && window.supabase) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
  }
} catch(e) {
  console.warn('Supabase not initialized — running in demo mode.');
}

// Flag: true = use in-memory demo data, false = call Supabase
const DEMO_MODE = (SUPABASE_URL === 'YOUR_SUPABASE_URL');

if (DEMO_MODE) {
  console.info('🟡 LokVyapar running in DEMO MODE (no Supabase). Set credentials in js/config.js to connect.');
}
