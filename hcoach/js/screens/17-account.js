/* =========================================================================
 * 17. TÀI KHOẢN CỦA TÔI
 * Sửa họ tên, số điện thoại (PATCH /users/me) và đổi mật khẩu
 * (PUT /users/me/password — đổi xong phải đăng nhập lại).
 * ========================================================================= */
function newAccountForm() {
  return {
    loading: true, loadError: '',
    email: '', role: '', fullName: '', phone: '',
    current: '', next: '', confirm: '',
    profileError: '', passwordError: '',
    savingProfile: false, savingPassword: false
  };
}

const ROLE_LABELS = { CUSTOMER: 'Customer', DRIVER: 'Driver', MANAGER: 'Manager', ADMIN: 'Admin' };

async function loadAccount() {
  const form = state.account;
  if (!readSession()) return;
  try {
    const user = await authRequest('/users/me');
    Object.assign(form, { email: user.email, role: user.role, fullName: user.fullName, phone: user.phone || '' });
    updateSessionUser(user);
  } catch (e) {
    form.loadError = e.message;
  }
  form.loading = false;
  if (state.screen === 'account' && state.account === form) render();
}

async function saveProfile(event) {
  event.preventDefault();
  const form = state.account;
  if (form.savingProfile) return;
  form.profileError = '';
  if (!form.fullName.trim()) {
    form.profileError = 'Please enter your full name.';
    render();
    return;
  }
  form.savingProfile = true;
  render();
  try {
    const user = await authRequest('/users/me', {
      method: 'PATCH',
      body: { fullName: form.fullName.trim(), phone: form.phone.trim() }
    });
    Object.assign(form, { fullName: user.fullName, phone: user.phone || '' });
    updateSessionUser(user);
    // để bước "thông tin hành khách" lấy lại tên và số điện thoại mới
    state.passenger = { name: '', email: '', phone: '+84 ', promo: '' };
    showToast('Profile saved.', 'success');
  } catch (e) {
    form.profileError = errorText(e);
  }
  form.savingProfile = false;
  render();
}

async function changePassword(event) {
  event.preventDefault();
  const form = state.account;
  if (form.savingPassword) return;
  form.passwordError = '';
  if (form.next !== form.confirm) {
    form.passwordError = 'Passwords do not match.';
    render();
    return;
  }
  form.savingPassword = true;
  render();
  try {
    await authRequest('/users/me/password', {
      method: 'PUT',
      body: { currentPassword: form.current, newPassword: form.next }
    });
    // Backend đăng xuất mọi thiết bị sau khi đổi mật khẩu.
    const email = form.email;
    clearSession();
    clearPasswords();
    state.account = newAccountForm();
    navigate('home');
    state.authForm.email = email;
    state.authTab = 'login';
    openAuthModal();
    showToast('Password changed. Please log in with your new password.', 'success');
    return;
  } catch (e) {
    form.passwordError = errorText(e);
  }
  form.savingPassword = false;
  render();
}

// Khi chưa đăng nhập (hoặc phiên đã hết hạn)
function renderSignInPrompt(title) {
  return `
    <div class="container-md acct-wrap">
      <div class="panel acct-empty">
        <h1>${title}</h1>
        <p>Please log in to continue.</p>
        <button type="button" class="btn btn-primary" onclick="openAuthModal()">${icon('user', 16)} Log in</button>
      </div>
    </div>
  `;
}

function renderAccountScreen() {
  if (!state.authUser) return renderSignInPrompt('My account');
  const form = state.account || newAccountForm();

  if (form.loading || form.loadError) {
    return `
      <div class="container-md acct-wrap">
        <div class="panel acct-empty">
          <h1>My account</h1>
          <p>${form.loadError ? escapeHtml(form.loadError) : 'Loading…'}</p>
        </div>
      </div>
    `;
  }

  const password = (key, label, autocomplete) => `
    <label class="field">
      <span>${label}</span>
      <input class="input auth-password" type="${state.authShowPassword ? 'text' : 'password'}" required autocomplete="${autocomplete}"
             value="${escapeHtml(form[key])}" oninput="state.account.${key}=this.value"/>
    </label>
  `;

  return `
    <div class="container-md acct-wrap">
      <div class="acct-head">
        <h1>My account</h1>
        <span class="badge badge-navy">${ROLE_LABELS[form.role] || form.role}</span>
      </div>

      <form class="panel" onsubmit="saveProfile(event)">
        <h2>${icon('user', 16)} Profile</h2>
        <label class="field">
          <span>Email address</span>
          <input class="input" type="email" value="${escapeHtml(form.email)}" disabled/>
          <small>Your email is how you log in, so it can't be changed.</small>
        </label>
        <label class="field">
          <span>Full name</span>
          <input class="input" required maxlength="100" autocomplete="name" value="${escapeHtml(form.fullName)}" oninput="state.account.fullName=this.value"/>
        </label>
        <label class="field">
          <span>Phone number (optional)</span>
          <input class="input" type="tel" autocomplete="tel" value="${escapeHtml(form.phone)}" oninput="state.account.phone=this.value"/>
        </label>
        ${form.profileError ? `<p class="form-error" role="alert">${escapeHtml(form.profileError)}</p>` : ''}
        <button type="submit" class="btn btn-primary" ${form.savingProfile ? 'disabled' : ''}>${form.savingProfile ? 'Please wait…' : 'Save changes'}</button>
      </form>

      <form class="panel" onsubmit="changePassword(event)">
        <h2>${icon('lock', 16)} Change password</h2>
        ${password('current', 'Current password', 'current-password')}
        ${password('next', 'New password', 'new-password')}
        ${password('confirm', 'Confirm new password', 'new-password')}
        <button type="button" class="auth-eye acct-eye" onclick="togglePassword()" aria-pressed="${state.authShowPassword}" aria-label="${state.authShowPassword ? 'Hide password' : 'Show password'}">${icon(state.authShowPassword ? 'eyeOff' : 'eye', 17)}</button>
        <p class="form-hint">At least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol.</p>
        <p class="form-hint">Changing your password logs you out on every device.</p>
        ${form.passwordError ? `<p class="form-error" role="alert">${escapeHtml(form.passwordError)}</p>` : ''}
        <button type="submit" class="btn btn-navy" ${form.savingPassword ? 'disabled' : ''}>${form.savingPassword ? 'Please wait…' : 'Change password'}</button>
      </form>
    </div>
  `;
}
