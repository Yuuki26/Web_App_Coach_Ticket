/* =========================================================================
 * ACTIONS & EVENT HANDLERS
 * ========================================================================= */
function navigate(screen, tab) {
  cancelRestore();
  state.screen = screen;
  state.openCityDropdown = null;
  state.openDatePicker = null;
  state.mobileMenuOpen = false;
  if (screen === 'passenger') prefillPassenger();
  if (screen === 'account') { clearPasswords(); state.account = newAccountForm(); }
  if (screen === 'manage') {
    const hidden = tab && MANAGE_TABS[tab].adminOnly && state.authUser && !isAdmin();
    state.manage = newManageState(hidden ? undefined : tab);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
  if (screen === 'passenger' || screen === 'payment') refreshQuote();
  if (screen === 'trips') loadMyTrips();
  if (screen === 'account') loadAccount();
  if (screen === 'manage') loadManage();
}

function prefillPassenger() {
  const s = readSession();
  if (!s || !s.user) return;
  const p = state.passenger;
  if (!p.name) p.name = s.user.fullName;
  if (!p.email) p.email = s.user.email;
  if (s.user.phone && p.phone.trim() === '+84') p.phone = s.user.phone;
}

// Ô nào còn đúng giá trị điền sẵn từ hồ sơ cũ thì đổi sang hồ sơ mới; ô khách tự gõ giữ nguyên
function refreshPrefill(old, user) {
  if (!old) return;
  const p = state.passenger;
  if (p.name === old.fullName) p.name = user.fullName;
  if (old.phone && user.phone && p.phone === old.phone) p.phone = user.phone;
}

// Mở trang thông tin. target có thể kèm #mục, ví dụ 'help#contact'
function navigatePage(target) {
  const [id, anchor] = String(target).split('#');
  cancelRestore();
  state.screen = 'page';
  state.pageId = id;
  state.blogPost = null;
  state.openCityDropdown = null;
  state.mobileMenuOpen = false;
  render();
  if (anchor) {
    setTimeout(() => {
      const el = document.getElementById(anchor);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function openBlogPost(id) {
  cancelRestore();
  state.screen = 'page';
  state.pageId = 'blog';
  state.blogPost = id;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setBlogCat(cat) {
  state.blogCat = cat;
  render();
}

// Lọc câu hỏi ở Help center ngay trên trang (không render lại để ô tìm kiếm không mất con trỏ)
function filterFaq(value) {
  state.faqQuery = value;
  const q = value.trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll('.faq-item').forEach(el => {
    const match = !q || el.dataset.search.includes(q);
    el.hidden = !match;
    if (match) { shown++; if (q) el.open = true; }
  });
  document.querySelectorAll('.faq-group').forEach(g => {
    g.hidden = !g.querySelector('.faq-item:not([hidden])');
  });
  const empty = document.querySelector('.faq-empty');
  if (empty) empty.hidden = shown > 0;
}

function subscribeNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector('input');
  showToast('Thanks for subscribing! Watch your inbox for travel news.', 'success');
  if (input) input.value = '';
}

function applyJob(title) {
  showToast(`Thanks for your interest in "${title}"! Applications open soon.`, 'success');
}

function scrollToEl(id) {
  if (state.screen !== 'home') {
    state.screen = 'home';
    render();
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  } else {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
}

function resetAuthMessages() {
  state.authError = '';
  state.authSentTo = '';
  state.authNeedsVerify = false;
}

function clearPasswords() {
  state.authForm.password = '';
  state.authForm.confirm = '';
  state.authShowPassword = false;
}

function openAuthModal() { resetAuthMessages(); state.authModalOpen = true; render(); }
function closeAuthModal() { state.authModalOpen = false; clearPasswords(); render(); }
function switchAuthTab(tab) {
  resetAuthMessages();
  state.authForm.confirm = '';
  state.authShowPassword = false;
  state.authTab = tab;
  render();
}

// Đổi trực tiếp trên trang (không render lại) để con trỏ và chữ đang gõ giữ nguyên.
function togglePassword() {
  const show = !state.authShowPassword;
  state.authShowPassword = show;
  document.querySelectorAll('.auth-password').forEach(el => { el.type = show ? 'text' : 'password'; });
  document.querySelectorAll('.auth-eye').forEach(el => {
    el.innerHTML = icon(show ? 'eyeOff' : 'eye', 17);
    el.setAttribute('aria-pressed', show);
    el.setAttribute('aria-label', tr(show ? 'Hide password' : 'Show password'));
  });
}

async function submitAuth(e) {
  e.preventDefault();
  if (state.authBusy) return;
  const isSignup = state.authTab === 'signup';
  const { name, email, phone, password, confirm } = state.authForm;
  resetAuthMessages();
  if (isSignup && password !== confirm) {
    state.authError = 'Passwords do not match.';
    render();
    return;
  }
  state.authBusy = true;
  render();

  try {
    if (isSignup) {
      await request('/auth/register', {
        method: 'POST',
        body: { email: email.trim(), password, fullName: name.trim(), phone: phone.trim() || null }
      });
      state.authSentTo = email.trim();
      clearPasswords();
    } else {
      const auth = await request('/auth/login', { method: 'POST', body: { email: email.trim(), password } });
      saveSession(auth);
      clearPasswords();
      state.authModalOpen = false;
      showToast('Welcome back!', 'success');
      if (state.screen === 'trips') loadMyTrips();
      if (state.screen === 'account' || state.screen === 'manage') navigate(state.screen, state.manage && state.manage.tab);
    }
  } catch (err) {
    state.authError = errorText(err);
    state.authNeedsVerify = err.code === 'EMAIL_NOT_VERIFIED';
  }
  state.authBusy = false;
  render();
}

async function resendVerification() {
  const email = (state.authSentTo || state.authForm.email).trim();
  try {
    await request('/auth/resend-verification', { method: 'POST', body: { email } });
    showToast('A new verification link has been sent.', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// Mở từ link xác minh trong email: ...?token=xxxx
async function verifyEmailFromLink() {
  const params = new URLSearchParams(location.search);
  const token = params.get('token');
  if (!token) return;
  history.replaceState(null, '', location.pathname); // không để token lại trên thanh địa chỉ
  try {
    await request('/auth/verify-email', { method: 'POST', body: { token } });
    showToast('Email verified. You can now log in.', 'success');
    state.authTab = 'login';
    openAuthModal();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function logoutUser() {
  const s = readSession();
  clearSession();
  state.passenger = { name: '', email: '', phone: '+84 ', promo: '' };
  state.appliedPromo = null;
  showToast('Signed out successfully.', 'info');
  if (state.screen === 'account' || state.screen === 'manage') state.screen = 'home';
  render();
  if (state.screen === 'trips') loadMyTrips();
  if (!s) return;
  try {
    await request('/auth/logout', { method: 'POST', body: { refreshToken: s.refreshToken } });
  } catch (err) { /* phiên đã xóa ở máy này; token trên server sẽ tự hết hạn */ }
}

function toggleCityDropdown(field, e) {
  if (e) e.stopPropagation();
  state.openDatePicker = null;
  state.openCityDropdown = state.openCityDropdown === field ? null : field;
  state.citySearchText = '';
  render();
  if (state.openCityDropdown === field) {
    setTimeout(() => {
      const inp = document.getElementById(`city-search-${field}`);
      if (inp) inp.focus();
    }, 20);
  }
}

function filterCityDropdown(field, val) {
  state.citySearchText = val;
  const el = document.getElementById(`city-list-${field}`);
  if (el) el.innerHTML = renderCityOptions(field, val);
}

function selectCity(field, city) {
  state.query[field] = city;
  const reachable = destinationsFrom(state.query.from);
  if (field === 'from' && !reachable.includes(state.query.to)) state.query.to = reachable[0] || '';
  state.openCityDropdown = null;
  state.citySearchText = '';
  render();
}

function swapCities() {
  const tmp = state.query.from;
  state.query.from = state.query.to;
  state.query.to = tmp;
  render();
}

function changePassengers(delta) {
  state.query.passengers = Math.max(1, Math.min(MAX_SEATS_PER_BOOKING, state.query.passengers + delta));
  render();
}

function executeSearch() {
  if (!state.query.from || !state.query.to) {
    showToast('Please select both origin and destination.', 'error');
    return;
  }
  if (!state.query.date) {
    showToast('Please select a departure date.', 'error');
    return;
  }
  if (!destinationsFrom(state.query.from).includes(state.query.to)) {
    showToast('We do not run this route yet.', 'error');
    return;
  }
  state.filterBusTypes = [];
  state.filterMaxPrice = null;
  state.expandedTripIds.clear();
  navigate('search');
  showToast(`Searching ${state.query.from} → ${state.query.to}…`, 'success');
  loadTrips();
}

function searchPopularRoute(from, to) {
  state.query.from = from;
  state.query.to = to;
  if (!state.query.date) state.query.date = getDefaultDate();
  executeSearch();
}

function copyPromo(code) {
  copyText(code);
  showToast(`Copied promo code ${code}! Apply it at Passenger Details.`, 'success');
}

function toggleBusType(bt) {
  state.filterBusTypes = state.filterBusTypes.includes(bt)
    ? state.filterBusTypes.filter(x => x !== bt)
    : [...state.filterBusTypes, bt];
  render();
}

function resetFilters() {
  state.filterBusTypes = [];
  state.filterMaxPrice = null;
  render();
}

function toggleTripExpand(id) {
  if (state.expandedTripIds.has(id)) state.expandedTripIds.delete(id);
  else state.expandedTripIds.add(id);
  render();
}

function selectTrip(id) {
  const t = state.trips.find(x => x.id === id);
  if (!t) return;
  state.selectedTrip = t;
  state.seatMap = null;
  state.selectedSeats = [];
  state.quote = null;
  navigate('seats');
  loadSeatMap();
}

// Số ghế tối đa cho một lần đặt (bằng giới hạn của backend).
const MAX_SEATS_PER_BOOKING = 6;

function toggleSeat(code) {
  if (state.selectedSeats.includes(code)) {
    state.selectedSeats = state.selectedSeats.filter(x => x !== code);
  } else if (state.selectedSeats.length < MAX_SEATS_PER_BOOKING) {
    state.selectedSeats = [...state.selectedSeats, code];
  } else {
    showToast(`You can select up to ${MAX_SEATS_PER_BOOKING} seats per booking.`, 'info');
    return;
  }
  // Số hành khách luôn bằng số ghế đã chọn -> tổng tiền ở các bước sau tự cộng dồn theo số ghế.
  state.query.passengers = Math.max(1, state.selectedSeats.length);
  render();
}

async function applyPromo() {
  const code = (state.passenger.promo || '').trim().toUpperCase();
  if (!code) return;
  try {
    const data = await requestQuote(code);
    if (!data.promoApplied) {
      showToast(data.promoMessage, 'error');
      return;
    }
    state.appliedPromo = data.promoCode;
    state.quote = { key: quoteKey(), data };
    showToast(`Promo ${data.promoCode} applied!`, 'success');
    render();
  } catch (e) {
    showToast(e.message, 'error');
  }
}

function removePromo() {
  state.appliedPromo = null;
  state.passenger.promo = '';
  showToast('Promo code removed.', 'info');
  render();
  refreshQuote();
}

// Thanh toán mô phỏng: chỉ kiểm tra định dạng thẻ, thông tin thẻ không được gửi đi đâu.
function cardProblem() {
  const c = state.cardForm;
  if (!c.name.trim()) return 'Please enter the cardholder name.';
  if (c.number.replace(/\D/g, '').length !== 16) return 'Please enter a 16-digit card number.';
  const m = c.expiry.match(/^(\d{2}) \/ (\d{2})$/);
  if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1], 1) <= new Date()) return 'Please enter a valid expiry date.';
  if (c.cvv.length < 3) return 'Please enter the CVV.';
  return '';
}

async function processPayment() {
  if (state.isProcessingPayment) return;
  if (!state.agreedTerms) {
    showToast('Please agree to the Terms of Service.', 'error');
    return;
  }
  const problem = state.paymentMethod === 'card' ? cardProblem() : '';
  if (problem) {
    showToast(problem, 'error');
    return;
  }
  state.isProcessingPayment = true;
  render();

  try {
    const send = readSession() ? authRequest : request; // đăng nhập thì vé gắn vào tài khoản
    const booking = await send('/bookings', {
      method: 'POST',
      body: {
        tripId: Number(state.selectedTrip.id),
        passengerName: state.passenger.name.trim(),
        email: state.passenger.email.trim(),
        phone: state.passenger.phone.trim().slice(0, 30),
        seats: state.selectedSeats,
        promoCode: state.appliedPromo,
        paymentMethod: PAYMENT_METHODS[state.paymentMethod]
      }
    });
    if (!readSession()) rememberBooking(booking.bookingCode, booking.email);
    state.lastBooking = toUiBooking(booking);
    state.selectedSeats = [];
    state.appliedPromo = null;
    state.passenger.promo = '';
    state.quote = null;
    state.cardForm = { name: '', number: '', expiry: '', cvv: '' };
    state.agreedTerms = false;
    state.isProcessingPayment = false;
    state.tripsTab = 'upcoming';
    showToast(`Payment successful! Booking ID ${booking.bookingCode}`, 'success');
    navigate('confirmation');
  } catch (e) {
    state.isProcessingPayment = false;
    showToast(e.message, 'error');
    if (e.code === 'SEAT_TAKEN') {
      navigate('seats');
      loadSeatMap();
    } else if (e.code === 'TRIP_DEPARTED' || e.code === 'TRIP_CANCELLED') {
      navigate('search');
      loadTrips();
    } else {
      render();
    }
  }
}

async function confirmCancelTrip() {
  const trip = state.myTrips.find(t => t.id === state.cancelModalTripId);
  state.cancelModalTripId = null;
  render();
  if (!trip) return;
  try {
    await request('/bookings/cancel', { method: 'POST', body: { bookingCode: trip.id, email: trip.email } });
    showToast(`Booking ${trip.id} cancelled.`, 'success');
  } catch (e) {
    showToast(e.message, 'error');
  }
  loadMyTrips();
}

async function findBooking(e) {
  e.preventDefault();
  try {
    const b = await lookupBooking(state.findForm.code.trim(), state.findForm.email.trim());
    rememberBooking(b.bookingCode, b.email);
    state.findForm = { code: '', email: '' };
    state.tripsTab = b.status.toLowerCase();
    showToast(`Booking ${b.bookingCode} found.`, 'success');
    loadMyTrips();
  } catch (err) {
    showToast(err.message, 'error');
  }
}
