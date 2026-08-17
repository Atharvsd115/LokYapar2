// ============================================================
// LOKVYAPAR — OTP Simulation Module
// Client-side demo OTP (no real SMS)
// ============================================================

const OTPManager = (() => {
  const _store = {};  // { mobile: { code, expires } }
  const OTP_TTL = 5 * 60 * 1000; // 5 minutes

  function generateOTP() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function sendOTP(mobile) {
    if (!/^\d{10}$/.test(mobile)) {
      return { success: false, message: 'Enter a valid 10-digit mobile number.' };
    }
    const code = generateOTP();
    _store[mobile] = { code, expires: Date.now() + OTP_TTL };

    // In demo mode — show OTP in a dismissible notice
    showDemoOTPNotice(mobile, code);

    return { success: true, message: `OTP sent to ******${mobile.slice(-4)} (Demo Mode)` };
  }

  function verifyOTP(mobile, enteredCode) {
    const record = _store[mobile];
    if (!record) return { success: false, message: 'No OTP found. Please request again.' };
    if (Date.now() > record.expires) {
      delete _store[mobile];
      return { success: false, message: 'OTP has expired. Please request a new one.' };
    }
    if (record.code !== enteredCode.trim()) {
      return { success: false, message: 'Incorrect OTP. Please try again.' };
    }
    delete _store[mobile];
    return { success: true, message: 'OTP verified successfully.' };
  }

  function showDemoOTPNotice(mobile, code) {
    // Remove any existing notice
    document.querySelectorAll('.otp-demo-notice').forEach(el => el.remove());

    const notice = document.createElement('div');
    notice.className = 'otp-demo-notice';
    notice.style.cssText = `
      position:fixed;top:80px;right:20px;z-index:9999;
      background:#1F2937;color:#fff;padding:16px 20px;border-radius:8px;
      box-shadow:0 4px 20px rgba(0,0,0,0.4);max-width:280px;
      border-left:4px solid #FF6B00;font-family:'Noto Sans',sans-serif;
    `;
    notice.innerHTML = `
      <div style="font-size:0.72rem;color:#9CA3AF;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">
        🟡 DEMO MODE — OTP
      </div>
      <div style="font-size:0.82rem;color:#D1D5DB;margin-bottom:8px;">
        Mobile: ******${mobile.slice(-4)}
      </div>
      <div style="font-size:1.8rem;font-weight:700;letter-spacing:8px;color:#FF6B00;margin:8px 0;">
        ${code}
      </div>
      <div style="font-size:0.72rem;color:#6B7280;">Valid for 5 minutes</div>
      <button onclick="this.parentElement.remove()" style="
        position:absolute;top:8px;right:8px;background:none;border:none;
        color:#6B7280;font-size:1rem;cursor:pointer;padding:2px;
      ">✕</button>
    `;
    document.body.appendChild(notice);

    // Auto remove after 30s
    setTimeout(() => notice.remove(), 30000);
  }

  // Build OTP form HTML
  function buildOTPForm(purpose = 'review', vendorId = '') {
    return `
      <div class="otp-form" data-purpose="${purpose}" data-vendor="${vendorId}">
        <div class="alert alert-info">
          <span>🟡</span>
          <div>
            <strong>Demo OTP Mode</strong><br>
            <span style="font-size:0.78rem">Your OTP will appear in a notification on screen. No real SMS is sent.</span>
          </div>
        </div>
        <div class="form-group" id="otp-step-1">
          <label class="form-label">Mobile Number *</label>
          <div style="display:flex;gap:8px;">
            <input type="tel" class="form-control" id="otp-mobile" maxlength="10" placeholder="10-digit mobile number" style="flex:1">
            <button class="btn btn-blue" onclick="OTPManager.handleSendOTP()">Send OTP</button>
          </div>
          <div class="form-hint">Enter your 10-digit mobile number to receive OTP</div>
          <div id="otp-send-msg" style="margin-top:6px"></div>
        </div>
        <div class="form-group" id="otp-step-2" style="display:none">
          <label class="form-label">Enter OTP *</label>
          <div style="display:flex;gap:8px;">
            <input type="text" class="form-control" id="otp-code" maxlength="6" placeholder="6-digit OTP" style="flex:1;letter-spacing:6px;font-size:1.1rem;font-weight:700">
            <button class="btn btn-success" onclick="OTPManager.handleVerifyOTP()">Verify</button>
          </div>
          <div class="form-hint"><a href="#" onclick="OTPManager.handleSendOTP();return false" style="color:var(--blue-600)">Resend OTP</a></div>
          <div id="otp-verify-msg" style="margin-top:6px"></div>
        </div>
      </div>`;
  }

  let _currentMobile = '';
  let _onVerified = null;

  function handleSendOTP() {
    const mobInput = document.getElementById('otp-mobile');
    if (!mobInput) return;
    const mob = mobInput.value.trim();
    const result = sendOTP(mob);
    const msgEl = document.getElementById('otp-send-msg');
    if (msgEl) {
      msgEl.innerHTML = `<div class="alert alert-${result.success?'success':'danger'}" style="margin:0;padding:8px 12px;">
        ${result.message}</div>`;
    }
    if (result.success) {
      _currentMobile = mob;
      const step2 = document.getElementById('otp-step-2');
      if (step2) step2.style.display = 'block';
    }
  }

  function handleVerifyOTP() {
    const code = document.getElementById('otp-code')?.value?.trim();
    const result = verifyOTP(_currentMobile, code);
    const msgEl = document.getElementById('otp-verify-msg');
    if (msgEl) {
      msgEl.innerHTML = `<div class="alert alert-${result.success?'success':'danger'}" style="margin:0;padding:8px 12px;">
        ${result.message}</div>`;
    }
    if (result.success && typeof _onVerified === 'function') {
      setTimeout(() => _onVerified(_currentMobile), 600);
    }
  }

  function onVerified(cb) { _onVerified = cb; }

  return { sendOTP, verifyOTP, buildOTPForm, handleSendOTP, handleVerifyOTP, onVerified };
})();
