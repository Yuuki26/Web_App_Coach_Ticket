/* =========================================================================
 * 3. APPLICATION STATE & MULTI-PAGE PERSISTENCE
 * -------------------------------------------------------------------------
 * The booking in progress (search, chosen trip and seats, passenger details)
 * is kept in sessionStorage: it survives moving between pages of this tab
 * and is forgotten when the tab is closed, so personal details don't stay on
 * a shared computer. Booking codes for My Trips live in localStorage
 * (bookingRefs in 03b-api.js); the bookings themselves come from the backend.
 * ========================================================================= */
const PAGE_FILES = {
  home: 'index.html',
  search: 'search.html',
  seats: 'seats.html',
  passenger: 'passenger.html',
  payment: 'payment.html',
  confirmation: 'confirmation.html',
  trips: 'trips.html',
  routes: 'routes.html',
  citybus: 'citybus.html'
};

const STORAGE_KEY = 'hcoach_app_state_v2';
const PENDING_TOAST_KEY = 'hcoach_pending_toast_v1';

/** The backend accepts at most this many seats in one booking. */
const MAX_PASSENGERS = 6;

function detectCurrentPage() {
  if (document.body && document.body.dataset && document.body.dataset.page) {
    return document.body.dataset.page;
  }
  const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const entry = Object.entries(PAGE_FILES).find(([, f]) => f.toLowerCase() === file);
  return entry ? entry[0] : 'home';
}

const state = {
  screen: detectCurrentPage(), // home | search | seats | passenger | payment | confirmation | trips | routes | citybus
  mobileMenuOpen: false,
  authModalOpen: false,
  authTab: 'login',
  authUser: null,
  authForm: { name: '', email: '', password: '' },

  query: {
    from: 'Ho Chi Minh City',
    to: 'Lam Dong (Da Lat)',
    date: getDefaultDate(),
    returnDate: '',
    passengers: 1
  },
  openCityDropdown: null, // 'from' | 'to' | null
  citySearchText: '',

  // Search results (GET /api/v1/trips/search, see loadSearchResults in 16-actions.js)
  trips: [],
  tripsLoading: false,
  tripsError: null,     // message when the search call failed
  tripsNotice: null,    // 'not-served' when H Coach has no route between the two cities
  searchSeq: 0,         // ignores answers to searches that were replaced by a newer one
  sortBy: 'cheapest', // cheapest | earliest | rated
  filterBusTypes: [],
  filterMaxPrice: 800000,
  filterAmenities: [],
  mobileFilterOpen: false,
  expandedTripIds: new Set(),

  // Seat selection
  selectedTrip: null,
  seatMap: null,        // GET /api/v1/trips/{id}/seats
  seatMapLoading: false,
  seatMapError: null,
  activeDeck: 'lower',
  selectedSeats: [],

  // Passenger details
  passenger: {
    name: '',
    email: '',
    phone: '+84 ',
    promo: ''
  },
  appliedPromo: null,
  quote: null,          // POST /api/v1/bookings/quote for the chosen seats + promo

  // Payment
  paymentMethod: 'card', // card | ewallet | vietqr | digital
  cardForm: { name: '', number: '', expiry: '', cvv: '' },
  agreedTerms: false,
  isProcessingPayment: false,

  // Confirmation
  lastBooking: null,

  // My Trips: real bookings, reloaded from the backend on trips.html
  tripsTab: 'upcoming', // upcoming | completed | cancelled
  qrModalTripId: null,
  cancelModalTripId: null,
  myTrips: [],
  myTripsLoading: false,
  findForm: { code: '', email: '' },

  // Routes page (screens/15b-routes.js)
  routes: {
    list: null,          // GET /api/v1/routes
    loading: false,
    error: null,
    filter: 'all',       // all | from | to (Ho Chi Minh City)
    q: '',
    selectedId: null,
    traffic: {},         // routeId -> { data, fetchedAt }
    trafficLoading: {},  // routeId -> true while loading
    trafficError: {},    // routeId -> message
    stationBuses: {}     // HCMC station name -> { lines } of city buses stopping nearby
  },

  // City Bus page (screens/15c-city-buses.js)
  cityBus: {
    list: null,          // GET /api/v1/city-buses
    results: null,       // search results, null when not searching
    loading: false,
    error: null,
    q: '',
    selectedId: null,
    dir: 0,              // which direction of the selected line is shown
    detail: {},          // lineId -> GET /api/v1/city-buses/{id}
    detailLoading: {},
    detailError: {}
  }
};

function saveState() {
  try {
    const payload = {
      authUser: state.authUser,
      query: state.query,
      trips: state.trips,
      sortBy: state.sortBy,
      filterBusTypes: state.filterBusTypes,
      filterMaxPrice: state.filterMaxPrice,
      filterAmenities: state.filterAmenities,
      selectedTrip: state.selectedTrip,
      activeDeck: state.activeDeck,
      selectedSeats: state.selectedSeats,
      passenger: state.passenger,
      appliedPromo: state.appliedPromo,
      paymentMethod: state.paymentMethod,
      lastBooking: state.lastBooking,
      tripsTab: state.tripsTab
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    // Ignore storage quota / privacy mode errors
  }
}

function loadState() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;

    if (saved.authUser !== undefined) state.authUser = saved.authUser;
    if (saved.query && typeof saved.query === 'object') {
      state.query = { ...state.query, ...saved.query };
      if (!state.query.date || state.query.date < getTodayDate()) state.query.date = getDefaultDate();
      state.query.passengers = Math.max(1, Math.min(MAX_PASSENGERS, Number(state.query.passengers) || 1));
    }
    if (Array.isArray(saved.trips)) state.trips = saved.trips;
    if (saved.sortBy) state.sortBy = saved.sortBy;
    if (Array.isArray(saved.filterBusTypes)) state.filterBusTypes = saved.filterBusTypes;
    if (typeof saved.filterMaxPrice === 'number') state.filterMaxPrice = saved.filterMaxPrice;
    if (Array.isArray(saved.filterAmenities)) state.filterAmenities = saved.filterAmenities;
    if (saved.selectedTrip !== undefined) state.selectedTrip = saved.selectedTrip;
    if (saved.activeDeck) state.activeDeck = saved.activeDeck;
    if (Array.isArray(saved.selectedSeats)) state.selectedSeats = saved.selectedSeats;
    if (saved.passenger && typeof saved.passenger === 'object') {
      state.passenger = { ...state.passenger, ...saved.passenger };
    }
    if (saved.appliedPromo !== undefined) state.appliedPromo = saved.appliedPromo;
    if (saved.paymentMethod) state.paymentMethod = saved.paymentMethod;
    if (saved.lastBooking !== undefined) state.lastBooking = saved.lastBooking;
    if (saved.tripsTab) state.tripsTab = saved.tripsTab;
  } catch (e) {
    // Ignore parse / storage errors
  }
}

/** Today's date as YYYY-MM-DD (local time), e.g. the earliest date the search accepts. */
function getTodayDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function queueToast(message, type = 'info') {
  try {
    sessionStorage.setItem(PENDING_TOAST_KEY, JSON.stringify({ message, type }));
  } catch (e) {}
}

function flushPendingToast() {
  try {
    const raw = sessionStorage.getItem(PENDING_TOAST_KEY);
    if (!raw) return;
    sessionStorage.removeItem(PENDING_TOAST_KEY);
    const data = JSON.parse(raw);
    if (data && data.message && typeof showToast === 'function') {
      showToast(data.message, data.type || 'info');
    }
  } catch (e) {}
}

// Hydrate persisted state immediately on page load
loadState();

// The old version kept everything (including passenger details) in localStorage forever.
try { localStorage.removeItem('hcoach_app_state_v1'); } catch (e) {}
