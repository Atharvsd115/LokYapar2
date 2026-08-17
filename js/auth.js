// ============================================================
// LOKVYAPAR — Supabase Auth Module
// ============================================================

const Auth = (() => {

  // ─── Login ─────────────────────────────────────────────────
  async function loginGov(email, password) {
    if (DEMO_MODE) return demoLogin(email, password, 'government_admin');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { success: true, user: data.user, session: data.session };
    } catch (e) {
      return { success: false, message: e.message };
    }
  }

  async function loginVendor(email, password) {
    if (DEMO_MODE) return demoLogin(email, password, 'vendor');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { success: true, user: data.user, session: data.session };
    } catch (e) {
      return { success: false, message: e.message };
    }
  }

  // Demo login — accepts any credentials
  function demoLogin(email, password, role) {
    if (!email || !password) return { success: false, message: 'Enter email and password.' };
    if (password.length < 4)   return { success: false, message: 'Password too short.' };
    const user = {
      id: 'demo-user-001', email,
      role, name: email.split('@')[0],
      demo: true,
    };
    sessionStorage.setItem('lv_user', JSON.stringify(user));
    sessionStorage.setItem('lv_role', role);
    return { success: true, user };
  }

  // ─── Logout ────────────────────────────────────────────────
  async function logout() {
    sessionStorage.removeItem('lv_user');
    sessionStorage.removeItem('lv_role');
    if (!DEMO_MODE && supabase) await supabase.auth.signOut();
    window.location.href = 'index.html';
  }

  // ─── Session check ─────────────────────────────────────────
  function currentUser() {
    try {
      const raw = sessionStorage.getItem('lv_user');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function currentRole() {
    return sessionStorage.getItem('lv_role') || null;
  }

  function requireRole(expectedRole, redirectTo = 'index.html') {
    const role = currentRole();
    const user = currentUser();
    if (!user || role !== expectedRole) {
      window.location.href = redirectTo;
      return false;
    }
    return true;
  }

  function isLoggedIn() { return !!currentUser(); }

  // ─── Registration (vendor) ─────────────────────────────────
  async function registerVendor(email, password, vendorData) {
    if (DEMO_MODE) {
      // Simulate registration
      const user = { id: `demo-v-${Date.now()}`, email, role: 'vendor', ...vendorData, demo: true };
      sessionStorage.setItem('lv_user', JSON.stringify(user));
      sessionStorage.setItem('lv_role', 'vendor');
      return { success: true, user, message: 'Registration successful (Demo).' };
    }
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      // Insert vendor record
      const { error: ve } = await supabase.from('vendors').insert([{ ...vendorData, user_id: data.user.id }]);
      if (ve) throw ve;
      return { success: true, user: data.user };
    } catch(e) {
      return { success: false, message: e.message };
    }
  }

  return { loginGov, loginVendor, logout, currentUser, currentRole, requireRole, isLoggedIn, registerVendor };
})();
