/* =========================================================================
 * 16. ACTIONS & EVENT HANDLERS (MULTI-PAGE NAVIGATION, LIVE BACKEND DATA)
 * -------------------------------------------------------------------------
 * Actions that change page save the state and load the next .html file;
 * the next page loads its own data from the backend on start (17-main.js).
 * ========================================================================= */
function navigate(screen, hash = '') {
  state.openCityDropdown = null;
  state.mobileMenuOpen = false;
  saveState();
  const target = PAGE_FILES[screen] || 'index.html';
  window.location.href = hash ? `${target}#${hash}` : target;
}

function scrollToEl(id, e) {
  if (state.screen === 'home') {
    if (e) e.preventDefault();
    state.mobileMenuOpen = false;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  } else {
    if (e) e.preventDefault();
    navigate('home', id);
  }
}

/** Routes page (routes.html). */
function openRoutes(e) {
  if (e) e.preventDefault();
  navigate('routes');
}

/** City Bus page (citybus.html), optionally opened on one line. */
function openCityBuses(lineId, e) {
  if (e) e.preventDefault();
  saveState();
  window.location.href = lineId ? `citybus.html?line=${encodeURIComponent(lineId)}` : 'citybus.html';
}

// ---------- Account (demo only: real login with the backend is not wired yet) ----------

function openAuthModal() { state.authModalOpen = true; render(); }
function closeAuthModal() { state.authModalOpen = false; render(); }

function submitAuth(e) {
  e.preventDefault();
  const name = (state.authTab === 'signup' && state.authForm.name.trim())
    ? state.authForm.name.trim()
    : (state.authForm.email.split('@')[0] || 'Traveler');
  state.authUser = { name, email: state.authForm.email };
  state.authModalOpen = false;
  saveState();
  showToast(state.authTab === 'signup' ? 'Account created! Welcome to H Coach Vietnam.' : 'Welcome back!', 'success');
  render();
}

function logoutUser() {
  state.authUser = null;
  saveState();
  showToast('Signed out successfully.', 'info');
  render();
}

// ---------- Search box ----------

function toggleCityDropdown(field, e) {
  if (e) e.stopPropagation();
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
  if (field === 'from' && city === state.query.to) state.query.to = state.query.from; // swap the pair
  state.query[field] = city;
  fixQueryCities(); // a new "From" may not reach the old "To"
  state.openCityDropdown = null;
  state.citySearchText = '';
  saveState();
  render();
}

function swapCities() {
  const tmp = state.query.from;
  state.query.from = state.query.to;
  state.query.to = tmp;
  fixQueryCities();
  saveState();
  render();
}

function changePassengers(delta) {
  const next = state.query.passengers + delta;
  if (next > MAX_PASSENGERS) showToast(`You can book up to ${MAX_PASSENGERS} seats at a time.`, 'info');
  state.query.passengers = Math.max(1, Math.min(MAX_PASSENGERS, next));
  saveState();
  render();
}

/** Goes to search.html for the chosen cities and date; that page loads the trips. */
function executeSearch(e) {
  if (e) e.preventDefault();
  if (!state.query.from || !state.query.to) {
    showToast('Please select both origin and destination.', 'error');
    return;
  }
  if (!state.query.date) {
    showToast('Please select a departure date.', 'error');
    return;
  }
  if (state.query.date < getTodayDate()) {
    showToast('Please choose today or a later date.', 'error');
    return;
  }
  state.trips = [];
  state.filterBusTypes = [];
  state.filterAmenities = [];
  state.filterMaxPrice = 800000;
  state.expandedTripIds.clear();
  state.openCityDropdown = null;
  state.mobileMenuOpen = false;
  saveState();

  const params = new URLSearchParams({
    from: state.query.from,
    to: state.query.to,
    date: state.query.date,
    passengers: String(state.query.passengers)
  });
  window.location.href = `search.html?${params.toString()}`;
}

function searchPopularRoute(from, to) {
  state.query.from = from;
  state.query.to = to;
  if (!state.query.date) state.query.date = getDefaultDate();
  executeSearch();
}

// ---------- Search results (search.html) ----------

/** Real trips: GET /api/v1/trips/search?from=&to=&date= (cities translated to the backend's names). */
async function loadSearchResults() {
  const seq = ++state.searchSeq;
  state.trips = [];
  state.tripsLoading = true;
  state.tripsError = null;
  state.tripsNotice = null;
  render();

  try {
    await loadServedCities(); // backend city names, so cities added later are recognised too
    const routes = await ensureRouteList();
    const from = toBackendCity(state.query.from);
    const to = toBackendCity(state.query.to);
    if (!from || !to || !routes.some(r => r.origin === from && r.destination === to)) {
      state.tripsNotice = 'not-served';
    } else {
      const q = `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${state.query.date}`;
      const trips = await apiGet(`/trips/search?${q}`);
      if (seq !== state.searchSeq) return; // a newer search has started
      state.trips = trips.map(toUiTrip);
    }
  } catch (e) {
    if (seq !== state.searchSeq) return;
    state.tripsError = e.message;
  }
  state.tripsLoading = false;
  saveState();
  if (state.screen === 'search') render();
}

/** "Try the next day": moves the date, updates the address and searches again. */
function shiftSearchDate(days) {
  const [y, m, d] = state.query.date.split('-').map(Number);
  const next = new Date(y, m - 1, d + days);
  state.query.date = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
  const params = new URLSearchParams(window.location.search);
  params.set('date', state.query.date);
  history.replaceState(null, '', `search.html?${params.toString()}`);
  loadSearchResults();
}

/** Alias used by the search screen's "Try again" button. */
function retrySearch() {
  loadSearchResults();
}

function copyPromo(code) {
  copyText(code);
  showToast(`Copied promo code ${code}! Apply it at Passenger Details.`, 'success');
}

function toggleBusType(bt) {
  state.filterBusTypes = state.filterBusTypes.includes(bt)
    ? state.filterBusTypes.filter(x => x !== bt)
    : [...state.filterBusTypes, bt];
  saveState();
  render();
}

function toggleAmenity(k) {
  state.filterAmenities = state.filterAmenities.includes(k)
    ? state.filterAmenities.filter(x => x !== k)
    : [...state.filterAmenities, k];
  saveState();
  render();
}

function resetFilters() {
  state.filterBusTypes = [];
  state.filterAmenities = [];
  state.filterMaxPrice = 800000;
  saveState();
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
  state.appliedPromo = null;
  state.quote = null;
  navigate('seats');
}

// ---------- Seats (seats.html) ----------

/** Real seat plan and sold seats: GET /api/v1/trips/{id}/seats */
async function loadSeatMap(tripId) {
  state.seatMap = null;
  state.seatMapError = null;
  state.seatMapLoading = true;
  render();
  try {
    const map = await apiGet(`/trips/${tripId}/seats`);
    if (!state.selectedTrip || state.selectedTrip.apiId !== tripId) return;
    state.seatMap = map;
    // Drop chosen seats that were sold meanwhile (e.g. coming back from the passenger page).
    const sold = new Set(map.bookedSeats);
    state.selectedSeats = state.selectedSeats.filter(s => !sold.has(s));
  } catch (e) {
    state.seatMapError = e.message;
  }
  state.seatMapLoading = false;
  saveState();
  if (state.screen === 'seats') render();
}

function toggleSeat(code) {
  const pax = state.query.passengers;
  if (state.selectedSeats.includes(code)) {
    state.selectedSeats = state.selectedSeats.filter(x => x !== code);
  } else if (state.selectedSeats.length < pax) {
    state.selectedSeats = [...state.selectedSeats, code];
  } else {
    showToast(`You can select up to ${pax} seat${pax > 1 ? 's' : ''}.`, 'info');
  }
  saveState();
  render();
}

/** Seat page → passenger details (that page fetches the real price). */
function goToPassenger() {
  navigate('passenger');
}

// ---------- Price & promo codes (passenger.html, payment.html) ----------

/** Identifies what a quote was for, so an old quote is never shown for new seats. */
function quoteKey(promo) {
  const t = state.selectedTrip;
  return t ? `${t.apiId}|${[...state.selectedSeats].sort().join(',')}|${promo || ''}` : '';
}

/** The backend's price for the chosen seats and promo: POST /api/v1/bookings/quote */
function fetchQuote(promo) {
  const t = state.selectedTrip;
  return apiPost('/bookings/quote', { tripId: t.apiId, seats: state.selectedSeats, promoCode: promo || null });
}

async function refreshQuote() {
  const t = state.selectedTrip;
  if (!t || !t.apiId || !state.selectedSeats.length) return;
  const key = quoteKey(state.appliedPromo);
  try {
    const q = await fetchQuote(state.appliedPromo);
    if (key !== quoteKey(state.appliedPromo)) return; // seats or code changed meanwhile
    if (state.appliedPromo && !q.promoApplied) {
      // The code stopped being valid (e.g. used up) since it was applied.
      showToast(q.promoMessage || `Promo ${state.appliedPromo} no longer applies.`, 'info');
      state.appliedPromo = null;
      state.passenger.promo = '';
      saveState();
      return refreshQuote();
    }
    state.quote = { ...q, key };
  } catch (e) {
    state.quote = null; // the screens fall back to their own estimate
  }
  if (state.screen === 'passenger' || state.screen === 'payment') render();
}

async function applyPromo() {
  const code = (state.passenger.promo || '').trim().toUpperCase();
  if (!code || !state.selectedTrip) return;
  try {
    const q = await fetchQuote(code);
    if (q.promoApplied) {
      state.appliedPromo = code;
      state.quote = { ...q, key: quoteKey(code) };
      saveState();
      showToast(`Promo ${code} applied: ${q.promoMessage}`, 'success');
      render();
    } else {
      showToast(q.promoMessage || 'This code can\'t be used.', 'error');
    }
  } catch (e) {
    showToast(e.message, 'error');
  }
}

function removePromo() {
  state.appliedPromo = null;
  state.passenger.promo = '';
  saveState();
  showToast('Promo code removed.', 'info');
  render();
  refreshQuote();
}

// ---------- Booking (payment.html) ----------

/**
 * Books the seats: POST /api/v1/bookings. No card details are sent; the
 * backend confirms the booking without charging (no real payment yet).
 */
async function processPayment() {
  if (!state.agreedTerms) {
    showToast('Please agree to the Terms of Service.', 'error');
    return;
  }
  const t = state.selectedTrip;
  if (!t || !t.apiId) return navigate('search');

  state.isProcessingPayment = true;
  render();
  const phone = state.passenger.phone.trim();
  try {
    const b = await apiPost('/bookings', {
      tripId: t.apiId,
      passengerName: state.passenger.name.trim(),
      email: state.passenger.email.trim(),
      phone: phone.replace(/[\s+]/g, '').length > 2 ? phone : null,
      seats: state.selectedSeats,
      promoCode: state.appliedPromo,
      paymentMethod: PAYMENT_METHOD_API[state.paymentMethod] || 'CARD'
    });
    bookingRefs.add(b.bookingCode, b.email);
    state.lastBooking = toUiBooking(b);
    // The booking is done: forget the trip, seats and personal details, so pressing
    // Back can't pay for the same seats again and nothing personal stays in the tab.
    state.selectedTrip = null;
    state.selectedSeats = [];
    state.appliedPromo = null;
    state.quote = null;
    state.passenger = { name: '', email: '', phone: '+84 ', promo: '' };
    state.cardForm = { name: '', number: '', expiry: '', cvv: '' };
    state.isProcessingPayment = false;
    state.agreedTerms = false;
    state.tripsTab = 'upcoming';
    queueToast(`Booking confirmed! Your code is ${b.bookingCode}`, 'success');
    navigate('confirmation');
  } catch (e) {
    state.isProcessingPayment = false;
    if (e.code === 'SEAT_TAKEN') {
      // Someone else just booked one of these seats: back to the fresh seat plan.
      state.selectedSeats = [];
      state.quote = null;
      queueToast(e.message, 'error');
      navigate('seats');
    } else if (e.code === 'TRIP_DEPARTED' || e.code === 'TRIP_CANCELLED') {
      queueToast(e.message, 'error');
      state.selectedTrip = null;
      executeSearch();
    } else {
      showToast(e.message, 'error');
      render();
    }
  }
}

// ---------- My Trips (trips.html) ----------

/** Reloads every booking saved in this browser: POST /api/v1/bookings/lookup */
async function loadMyTrips() {
  const refs = bookingRefs.all();
  if (!refs.length) {
    state.myTrips = [];
    return render();
  }
  state.myTripsLoading = true;
  render();
  const results = await Promise.all(refs.map(r =>
    apiPost('/bookings/lookup', { bookingCode: r.code, email: r.email })
      .then(toUiBooking)
      .catch(e => {
        if (e.status === 404) bookingRefs.remove(r.code); // no longer exists
        return null;
      })));
  state.myTrips = results.filter(Boolean);
  state.myTripsLoading = false;
  if (state.screen === 'trips') render();
}

/** "Find a booking": by booking code + email. */
async function findBooking(e) {
  e.preventDefault();
  const code = state.findForm.code.trim().toUpperCase();
  const email = state.findForm.email.trim();
  if (!code || !email) return showToast('Enter your booking code and email.', 'error');
  try {
    const booking = toUiBooking(await apiPost('/bookings/lookup', { bookingCode: code, email }));
    bookingRefs.add(booking.id, booking.email);
    state.myTrips = [booking, ...state.myTrips.filter(t => t.id !== booking.id)];
    state.tripsTab = booking.status;
    state.findForm = { code: '', email: '' };
    showToast(`Found booking ${booking.id}`, 'success');
    render();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

/** Cancels a booking: POST /api/v1/bookings/cancel with its code and email. */
async function confirmCancelTrip() {
  const id = state.cancelModalTripId;
  const trip = state.myTrips.find(t => t.id === id);
  state.cancelModalTripId = null;
  if (!trip) return render();
  try {
    const b = await apiPost('/bookings/cancel', { bookingCode: trip.id, email: trip.email });
    state.myTrips = state.myTrips.map(t => t.id === id ? toUiBooking(b) : t);
    if (state.lastBooking && state.lastBooking.id === id) state.lastBooking = toUiBooking(b);
    saveState();
    showToast(`Booking ${id} cancelled. Your seats are released.`, 'success');
  } catch (e) {
    showToast(e.message, 'error');
  }
  render();
}
