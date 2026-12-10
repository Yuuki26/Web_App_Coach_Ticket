/* =========================================================================
 * 16. ACTIONS & EVENT HANDLERS
 * ========================================================================= */
function navigate(screen) {
  state.screen = screen;
  state.openCityDropdown = null;
  state.openDatePicker = null;
  state.mobileMenuOpen = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

// Mở trang thông tin. target có thể kèm #mục, ví dụ 'help#contact'
function navigatePage(target) {
  const [id, anchor] = String(target).split('#');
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
  showToast('Thanks for subscribing! Watch your inbox for the next flash sale.', 'success');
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

function openAuthModal() { state.authModalOpen = true; render(); }
function closeAuthModal() { state.authModalOpen = false; render(); }

function submitAuth(e) {
  e.preventDefault();
  const name = (state.authTab === 'signup' && state.authForm.name.trim())
    ? state.authForm.name.trim()
    : (state.authForm.email.split('@')[0] || 'Traveler');
  state.authUser = { name, email: state.authForm.email };
  state.authModalOpen = false;
  showToast(state.authTab === 'signup' ? 'Account created! Welcome to H Coach Vietnam.' : 'Welcome back!', 'success');
  render();
}

function logoutUser() {
  state.authUser = null;
  showToast('Signed out successfully.', 'info');
  render();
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
  state.query.passengers = Math.max(1, Math.min(9, state.query.passengers + delta));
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
  state.trips = generateTrips(state.query.from, state.query.to);
  state.filterBusTypes = [];
  state.filterAmenities = [];
  state.filterMaxPrice = 800000;
  state.expandedTripIds.clear();
  navigate('search');
  showToast(`Searching ${state.query.from} → ${state.query.to}…`, 'success');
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

function toggleAmenity(k) {
  state.filterAmenities = state.filterAmenities.includes(k)
    ? state.filterAmenities.filter(x => x !== k)
    : [...state.filterAmenities, k];
  render();
}

function resetFilters() {
  state.filterBusTypes = [];
  state.filterAmenities = [];
  state.filterMaxPrice = 800000;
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
  state.activeDeck = 'lower';
  state.selectedSeats = [];
  navigate('seats');
}

// Số ghế tối đa cho một lần đặt (bằng giới hạn số hành khách ở trang chủ).
const MAX_SEATS_PER_BOOKING = 9;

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

function applyPromo() {
  const code = (state.passenger.promo || '').trim().toUpperCase();
  if (PROMO_CODES[code]) {
    state.appliedPromo = code;
    showToast(`Promo ${code} applied — ${PROMO_CODES[code].label}!`, 'success');
    render();
  } else {
    showToast('Invalid promo code. Try FIRSTRIDE, WEEKEND15, or DALAT50K.', 'error');
  }
}

function removePromo() {
  state.appliedPromo = null;
  state.passenger.promo = '';
  showToast('Promo code removed.', 'info');
  render();
}

function processPayment() {
  if (!state.agreedTerms) {
    showToast('Please agree to the Terms of Service.', 'error');
    return;
  }
  state.isProcessingPayment = true;
  render();

  setTimeout(() => {
    const { total } = calcTotals();
    const id = 'HC-VN-' + Math.floor(10000 + Math.random() * 90000);
    const t = state.selectedTrip;
    const booking = {
      id,
      status: 'upcoming',
      operator: t.operator,
      from: state.query.from,
      to: state.query.to,
      pickupStation: t.pickupStation,
      dropStation: t.dropStation,
      date: formatDateEN(state.query.date),
      departure: t.departureTime,
      arrival: t.arrivalTime,
      duration: t.duration,
      seats: [...state.selectedSeats],
      price: total,
      busType: t.busType,
      passengerName: state.passenger.name.trim() || 'H Coach Traveler',
      email: state.passenger.email.trim() || 'traveler@hcoach.vn'
    };

    state.lastBooking = booking;
    state.myTrips = [booking, ...state.myTrips];
    state.isProcessingPayment = false;
    state.agreedTerms = false;
    state.tripsTab = 'upcoming';

    showToast(`Payment successful! Booking ID ${id}`, 'success');
    navigate('confirmation');
  }, 1200);
}

function confirmCancelTrip() {
  const id = state.cancelModalTripId;
  state.myTrips = state.myTrips.map(t => t.id === id ? { ...t, status: 'cancelled' } : t);
  state.cancelModalTripId = null;
  showToast(`Booking ${id} cancelled. Refund in 3–5 business days.`, 'success');
  render();
}
