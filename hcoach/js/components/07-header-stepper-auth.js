/* =========================================================================
 * 7. HEADER, STEPPER & AUTH MODAL
 * ========================================================================= */
function renderHeader() {
  const isHome = state.screen === 'home';
  // Pha animation theo thời gian thực -> hiệu ứng nút Deals không bị khởi động lại mỗi lần render().
  const fxPhase = (-(performance.now() / 1000)).toFixed(3) + 's';
  return `
    <header class="header ${isHome ? 'header-navy' : 'header-white'}">
      <div class="container header-inner">
        <button type="button" class="brand-btn" onclick="navigate('home')">
          <span class="brand-badge">H</span>
          <span class="brand-text">Coach</span>
        </button>

        <nav class="nav-links">
          <button type="button" class="nav-link nav-fx nav-fx--book" style="--fx-t:${fxPhase};" onclick="executeSearch()">
            <span class="nav-fx-icon">${icon('bus', 16)}</span> Book Tickets
          </button>
          <button type="button" class="nav-link nav-fx nav-fx--routes" style="--fx-t:${fxPhase};" onclick="scrollToEl('popular-routes')">
            <span class="nav-fx-icon">${icon('mapPin', 16)}</span> Routes
          </button>
          <button type="button" class="nav-link nav-deals" style="--fx-t:${fxPhase};" onclick="scrollToEl('deals-section')">
            <span class="nav-deals-icon">${icon('tag', 16)}</span> Deals
            <span class="nav-deals-hot">HOT</span>
          </button>
          <button type="button" class="nav-link nav-fx nav-fx--help" style="--fx-t:${fxPhase};" onclick="navigatePage('help')">
            <span class="nav-fx-icon">${icon('headphones', 16)}<span class="nav-fx-live" aria-hidden="true"></span></span> Help
          </button>
        </nav>

        <div class="nav-actions">
          <button type="button" class="nav-link" onclick="navigate('trips')">
            ${icon('ticket', 16)} My Trips
          </button>
          ${state.authUser ? `
            ${isStaff() ? `
              <button type="button" class="nav-link" onclick="navigate('manage')" title="Management">
                ${icon('sliders', 16)} <span class="hdr-lbl">Manage</span>
              </button>
            ` : ''}
            <button type="button" class="btn btn-sm ${isHome ? 'btn-primary' : 'btn-outline'}" onclick="navigate('account')" title="My account">
              ${icon('user', 16)} <span class="hdr-name" data-no-i18n>${escapeHtml(state.authUser.name)}</span>
            </button>
            <button type="button" class="nav-link hdr-logout" onclick="logoutUser()" title="Log out" aria-label="Log out">
              ${icon('logout', 16)} <span class="hdr-lbl">Log out</span>
            </button>
          ` : `
            <button type="button" class="btn btn-sm ${isHome ? 'btn-primary' : 'btn-navy'}" onclick="openAuthModal()">
              ${icon('user', 16)} Log in / Sign up
            </button>
          `}
          ${renderLangButton()}
        </div>

        ${renderLangButton('lang-btn--mobile')}
        <button type="button" class="mobile-menu-btn" aria-label="Menu" onclick="state.mobileMenuOpen=!state.mobileMenuOpen; render();">
          ${icon(state.mobileMenuOpen ? 'x' : 'menu', 22)}
        </button>
      </div>

      ${state.mobileMenuOpen ? `
        <div class="mobile-drawer">
          <button type="button" class="mobile-drawer-link" onclick="state.mobileMenuOpen=false; executeSearch();">${icon('bus', 16)} Book Tickets</button>
          <button type="button" class="mobile-drawer-link" onclick="state.mobileMenuOpen=false; scrollToEl('popular-routes');">${icon('mapPin', 16)} Routes</button>
          <button type="button" class="mobile-drawer-link" onclick="state.mobileMenuOpen=false; scrollToEl('deals-section');">${icon('tag', 16)} Deals <span class="nav-deals-hot nav-deals-hot--inline">HOT</span></button>
          <button type="button" class="mobile-drawer-link" onclick="state.mobileMenuOpen=false; navigatePage('help');">${icon('headphones', 16)} Help</button>
          <button type="button" class="mobile-drawer-link" onclick="state.mobileMenuOpen=false; navigate('trips');">${icon('ticket', 16)} My Trips</button>
          <button type="button" class="mobile-drawer-link" onclick="openLangModal(event)">${icon('globe', 16)} Language <span class="drawer-lang" data-no-i18n>${state.lang === 'vi' ? 'Tiếng Việt' : 'English'}</span></button>
          <div class="mt-2">
            ${state.authUser ? `
              ${isStaff() ? `<button type="button" class="mobile-drawer-link" onclick="navigate('manage');">${icon('sliders', 16)} Manage</button>` : ''}
              <button type="button" class="mobile-drawer-link" onclick="navigate('account');">${icon('user', 16)} My account <span class="drawer-lang" data-no-i18n>${escapeHtml(state.authUser.name)}</span></button>
              <button type="button" class="btn btn-outline btn-full mt-2" onclick="state.mobileMenuOpen=false; logoutUser();">${icon('logout', 16)} Log out</button>
            ` : `
              <button type="button" class="btn btn-primary btn-full" onclick="state.mobileMenuOpen=false; openAuthModal();">${icon('user', 16)} Log in / Sign up</button>
            `}
          </div>
        </div>
      ` : ''}
    </header>
  `;
}

function renderStepper(activeStep) {
  const steps = ['Seats', 'Details', 'Payment', 'Done'];
  return `
    <div class="stepper">
      ${steps.map((lbl, idx) => `
        <div class="step-item ${idx < steps.length - 1 ? 'grow' : ''}">
          <div class="step-circle ${idx < activeStep ? 'done' : idx === activeStep ? 'active' : ''}">
            ${idx < activeStep ? icon('check', 14) : idx + 1}
          </div>
          <span class="step-label ${idx < activeStep ? 'done' : idx === activeStep ? 'active' : ''}">${lbl}</span>
          ${idx < steps.length - 1 ? `<div class="step-line ${idx < activeStep ? 'done' : ''}"></div>` : ''}
        </div>
      `).join('')}
    </div>
  `;
}

function renderAuthModal() {
  if (!state.authModalOpen) return '';
  const isSignup = state.authTab === 'signup';
  const busy = state.authBusy;
  const resendBtn = `<button type="button" class="btn btn-outline btn-full" onclick="resendVerification()">Resend verification link</button>`;

  const sent = `
    <div class="flex flex-col gap-3">
      <p>We sent a verification link to <b data-no-i18n>${escapeHtml(state.authSentTo)}</b>. Open it to activate your account.</p>
      ${resendBtn}
      <button type="button" class="btn btn-primary btn-lg btn-full" onclick="switchAuthTab('login')">Back to log in</button>
    </div>
  `;

  const field = (key, type, iconName, placeholder, attrs) => `
    <div class="input-wrap">
      <span class="input-icon">${icon(iconName, 15)}</span>
      <input class="input input-with-icon" type="${type}" ${attrs} placeholder="${placeholder}" value="${escapeHtml(state.authForm[key])}" oninput="state.authForm.${key}=this.value"/>
    </div>
  `;

  // Ô mật khẩu kèm nút con mắt để hiện / ẩn
  const passwordField = (key, placeholder, autocomplete) => `
    <div class="input-wrap">
      <span class="input-icon">${icon('lock', 15)}</span>
      <input class="input input-with-icon auth-password" style="padding-right:44px;" type="${state.authShowPassword ? 'text' : 'password'}" required autocomplete="${autocomplete}" placeholder="${placeholder}" value="${escapeHtml(state.authForm[key])}" oninput="state.authForm.${key}=this.value"/>
      <button type="button" class="auth-eye" onclick="togglePassword()" aria-pressed="${state.authShowPassword}" aria-label="${state.authShowPassword ? 'Hide password' : 'Show password'}" style="position:absolute;right:6px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;color:var(--muted);">${icon(state.authShowPassword ? 'eyeOff' : 'eye', 17)}</button>
    </div>
  `;

  const form = `
    <form onsubmit="submitAuth(event)" class="flex flex-col gap-3">
      ${isSignup ? field('name', 'text', 'user', 'Full name (e.g. Minh Anh Nguyen)', 'required maxlength="100" autocomplete="name"') : ''}
      ${field('email', 'email', 'mail', 'Email address', 'required maxlength="150" autocomplete="email"')}
      ${isSignup ? field('phone', 'tel', 'phone', 'Phone number (optional)', 'autocomplete="tel"') : ''}
      ${passwordField('password', 'Password', isSignup ? 'new-password' : 'current-password')}
      ${isSignup ? passwordField('confirm', 'Confirm password', 'new-password') : ''}
      ${isSignup ? '<p style="font-size:0.8rem;color:var(--muted);">At least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol.</p>' : ''}
      ${state.authError ? `<p role="alert" style="font-size:0.85rem;font-weight:600;color:#c0262d;">${escapeHtml(state.authError)}</p>` : ''}
      ${state.authNeedsVerify ? resendBtn : ''}
      <button type="submit" class="btn btn-primary btn-lg btn-full mt-2" ${busy ? 'disabled' : ''}>
        ${busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
      </button>
    </form>
  `;

  return `
    <div class="modal-backdrop" onclick="closeAuthModal()">
      <div class="modal-box" onclick="event.stopPropagation()">
        <div class="flex items-center justify-between mb-4">
          <h2 style="font-size:1.2rem;font-weight:800;">${state.authSentTo ? 'Check your email' : isSignup ? 'Create account' : 'Welcome back'}</h2>
          <button type="button" aria-label="Close" onclick="closeAuthModal()" style="width:32px;height:32px;border-radius:50%;background:var(--bg);color:var(--muted);display:flex;align-items:center;justify-content:center;">${icon('x', 16)}</button>
        </div>

        ${state.authSentTo ? sent : `
          <div class="deck-tabs mb-4" style="display:flex;width:100%;">
            <button type="button" class="deck-tab ${!isSignup ? 'active' : ''}" style="flex:1;" onclick="switchAuthTab('login')">Log in</button>
            <button type="button" class="deck-tab ${isSignup ? 'active' : ''}" style="flex:1;" onclick="switchAuthTab('signup')">Sign up</button>
          </div>
          ${form}
        `}
      </div>
    </div>
  `;
}
