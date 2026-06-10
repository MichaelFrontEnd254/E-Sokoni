/* ── TAB SWITCHING ───────────────────── */
let activeTab = 'signin';

function switchTab(tab) {
  if (tab === activeTab) return;
  activeTab = tab;

  const signinPanel = document.getElementById('panelSignin');
  const signupPanel = document.getElementById('panelSignup');
  const tabBg       = document.getElementById('tabBg');
  const tabSignin   = document.getElementById('tabSignin');
  const tabSignup   = document.getElementById('tabSignup');

  if (tab === 'signup') {
    // Hide signin, show signup
    signinPanel.classList.add('hidden');
    signinPanel.classList.remove('left');
    signupPanel.classList.remove('hidden');
    signupPanel.classList.remove('left');
    tabBg.classList.add('right');
    tabSignin.classList.remove('active');
    tabSignup.classList.add('active');
  } else {
    // Hide signup, show signin
    signupPanel.classList.add('hidden');
    signupPanel.classList.add('left');
    signinPanel.classList.remove('hidden');
    signinPanel.classList.remove('left');
    tabBg.classList.remove('right');
    tabSignup.classList.remove('active');
    tabSignin.classList.add('active');
  }
}

/* ── PASSWORD TOGGLE ─────────────────── */
function togglePw(id, btn) {
  const input = document.getElementById(id);
  if (input.type === 'password') {
    input.type = 'text';
    btn.textContent = '🙈';
  } else {
    input.type = 'password';
    btn.textContent = '👁';
  }
}

/* ── PASSWORD STRENGTH ───────────────── */
function checkStrength(input) {
  const val = input.value;
  const strength = document.getElementById('pwStrength');
  const label    = document.getElementById('strengthLabel');
  const bars     = [document.getElementById('sb1'), document.getElementById('sb2'), document.getElementById('sb3'), document.getElementById('sb4')];

  if (!val) { strength.classList.remove('show'); return; }
  strength.classList.add('show');

  let score = 0;
  if (val.length >= 8)         score++;
  if (/[A-Z]/.test(val))       score++;
  if (/[0-9]/.test(val))       score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;

  bars.forEach((b, i) => {
    b.className = 'strength-bar';
    if (i < score) {
      if (score === 1) b.classList.add('weak');
      else if (score === 2) b.classList.add('fair');
      else if (score === 3) b.classList.add('good');
      else b.classList.add('strong');
    }
  });

  const levels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  label.textContent = levels[score] || '';
  label.className = 'strength-label ' + (score === 1 ? 'weak' : score === 2 ? 'fair' : score === 3 ? 'good' : 'strong');
}

/* ── ERROR HANDLING ──────────────────── */
function setError(inputId, errId) {
  document.getElementById(inputId).classList.add('error');
  document.getElementById(errId).classList.add('show');
}

function clearError(input) {
  input.classList.remove('error');
  const errEl = document.getElementById(input.id + '-err');
  if (errEl) errEl.classList.remove('show');
}

/* ── SIGN IN ─────────────────────────── */
function handleSignin() {
  const email = document.getElementById('si-email').value.trim();
  const pw    = document.getElementById('si-password').value;
  const rememberMe = document.getElementById('si-remember').checked;
  let valid   = true;

  if (!email || !/\S+@\S+\.\S+/.test(email)) { setError('si-email', 'si-email-err'); valid = false; }
  if (pw.length < 6) { setError('si-password', 'si-pw-err'); valid = false; }
  if (!valid) return;

  // Check if user exists in localStorage
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u => u.email === email && u.password === pw);

  if (!user) {
    setError('si-email', 'si-email-err');
    setError('si-password', 'si-pw-err');
    showToast('❌', 'Invalid email or password');
    return;
  }

  // Save credentials if remember me is checked
  if (rememberMe) {
    localStorage.setItem('rememberMe', JSON.stringify({ email, password: pw }));
  } else {
    localStorage.removeItem('rememberMe');
  }

  // Successful login
  localStorage.setItem('currentUser', JSON.stringify(user));
  window.location.replace('index.html');

  const btn = document.querySelector('#panelSignin .submit-btn');
  btn.classList.add('loading');
  setTimeout(() => {
    btn.classList.remove('loading');
    showToast('✅', 'Welcome back! Redirecting…');
  }, 1600);
}

/* ── SIGN UP ─────────────────────────── */
function handleSignup() {
  const fname = document.getElementById('su-fname').value.trim();
  const lname = document.getElementById('su-lname').value.trim();
  const email = document.getElementById('su-email').value.trim();
  const phone = document.getElementById('su-phone').value.trim();
  const pw    = document.getElementById('su-password').value;
  let valid   = true;

  if (!fname) { setError('su-fname', 'su-fname-err'); valid = false; }
  if (!lname) { setError('su-lname', 'su-lname-err'); valid = false; }
  if (!email || !/\S+@\S+\.\S+/.test(email)) { setError('su-email', 'su-email-err'); valid = false; }
  if (!phone || !/^0[17]\d{8}$/.test(phone.replace(/\s/g,''))) { setError('su-phone', 'su-phone-err'); valid = false; }
  if (pw.length < 8) { setError('su-password', 'su-pw-err'); valid = false; }
  if (!valid) return;

  // Check if user already exists
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    setError('su-email', 'su-email-err');
    showToast('❌', 'Email already registered');
    return;
  }

  // Create new user
  const newUser = { fname, lname, email, phone, password: pw };
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));

  // Set as current user
  localStorage.setItem('currentUser', JSON.stringify(newUser));

  window.location.replace('index.html');
  alert(`Account created for ${fname} ${lname} (${email}). Welcome to E-Sokoni!`);

  const btn = document.querySelector('#panelSignup .submit-btn');
  btn.classList.add('loading');
  setTimeout(() => {
    btn.classList.remove('loading');
    showToast('🧺', `Welcome to E-Sokoni, ${fname}!`);
  }, 1800);
}

/* ── SOCIAL AUTH ─────────────────────── */
function handleSocial(provider) {
  showToast('🔗', `Connecting to ${provider}…`);
}

/* ── TOAST ───────────────────────────── */
function showToast(icon, msg) {
  const t = document.getElementById('toast');
  document.getElementById('toastIcon').textContent = icon;
  document.getElementById('toastMsg').textContent  = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

/* ── AUTOFILL SAVED CREDENTIALS ──────── */
function autofillSigninForm() {
  const rememberMe = localStorage.getItem('rememberMe');
  if (rememberMe) {
    try {
      const { email, password } = JSON.parse(rememberMe);
      document.getElementById('si-email').value = email;
      document.getElementById('si-password').value = password;
      document.getElementById('si-remember').checked = true;
    } catch (e) {
      console.error('Error parsing remembered credentials:', e);
    }
  }
}

/* ── CHECKBOX ANIM ───────────────────── */
document.querySelectorAll('.checkbox-label').forEach(label => {
  label.addEventListener('click', () => {
    const cb = label.querySelector('input[type="checkbox"]');
    const box = label.querySelector('.checkbox-box');
    // tiny bounce
    box.style.transform = 'scale(.85)';
    setTimeout(() => box.style.transform = '', 120);
  });
});

/* ── SOCIAL AUTH INITIALIZATION ──────── */
function initSocialAuth() {
  // Google
  if (typeof google !== 'undefined') {
    google.accounts.id.initialize({
      client_id: 'YOUR_GOOGLE_CLIENT_ID', // Replace with actual client ID from Google Console
      callback: handleGoogleResponse
    });
    google.accounts.id.renderButton(
      document.getElementById('googleBtnSignin'),
      { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular' }
    );
    google.accounts.id.renderButton(
      document.getElementById('googleBtnSignup'),
      { theme: 'outline', size: 'large', text: 'signup_with', shape: 'rectangular' }
    );
  } else {
    // Fallback click handlers
    document.getElementById('googleBtnSignin').addEventListener('click', () => {
      showToast('❌', 'Google login requires serving from a server with valid client ID.');
    });
    document.getElementById('googleBtnSignup').addEventListener('click', () => {
      showToast('❌', 'Google login requires serving from a server with valid client ID.');
    });
  }

  // Apple
  if (typeof AppleID !== 'undefined') {
    AppleID.auth.init({
      clientId: 'YOUR_APPLE_CLIENT_ID', // Replace with actual client ID from Apple Developer
      scope: 'name email',
      redirectURI: window.location.origin + window.location.pathname,
      state: 'state',
      nonce: 'nonce',
      usePopup: true,
      callback: {
        success: handleAppleResponse,
        error: (error) => console.error('Apple sign-in error:', error)
      }
    });
    AppleID.auth.renderButton(
      document.getElementById('appleBtnSignin'),
      { mode: 'center-align', type: 'sign-in', width: '200', height: '40' }
    );
    AppleID.auth.renderButton(
      document.getElementById('appleBtnSignup'),
      { mode: 'center-align', type: 'sign-in', width: '200', height: '40' }
    );
  } else {
    // Fallback click handlers
    document.getElementById('appleBtnSignin').addEventListener('click', () => {
      showToast('❌', 'Apple login requires serving from a server with valid client ID.');
    });
    document.getElementById('appleBtnSignup').addEventListener('click', () => {
      showToast('❌', 'Apple login requires serving from a server with valid client ID.');
    });
  }
}

function handleGoogleResponse(response) {
  // Handle the JWT token
  console.log('Google response:', response);
  showToast('✅', 'Logged in with Google! Redirecting…');
  setTimeout(() => window.location.replace('index.html'), 2000);
}

function handleAppleResponse(response) {
  // Handle the response
  console.log('Apple response:', response);
  showToast('✅', 'Logged in with Apple! Redirecting…');
  setTimeout(() => window.location.replace('index.html'), 2000);
}

// Initialize when page loads
window.addEventListener('load', () => {
  initSocialAuth();
  autofillSigninForm();
});