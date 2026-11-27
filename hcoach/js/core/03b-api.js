/* =========================================================================
 * 3b. BACKEND API (Spring Boot, bus-ticket-booking)
 * -------------------------------------------------------------------------
 * The backend runs on http://localhost:8081. Open this frontend through a
 * local web server (e.g. VS Code "Live Server" on port 5500) rather than
 * double-clicking index.html: the backend only accepts calls from the
 * addresses listed in app.cors.allowed-origins.
 * To use another backend address, set window.HCOACH_API_BASE before this file.
 * ========================================================================= */
// On a developer PC (Live Server on localhost:5500) the backend runs separately on localhost:8081.
// Anywhere else (e.g. the OCI server, where nginx serves this site and forwards /api to the
// backend) the API is on the same address as the page.
const IS_LOCAL_DEV = ['localhost', '127.0.0.1'].includes(location.hostname)
  && location.port !== '' && location.port !== '8081';
const API_BASE = window.HCOACH_API_BASE || (IS_LOCAL_DEV ? 'http://localhost:8081/api/v1' : '/api/v1');

/**
 * Calls the backend and returns the JSON answer.
 * Throws an Error whose message can be shown to users. err.code is the
 * backend's error code (e.g. SEAT_TAKEN) and err.errors the per-field
 * problems of a VALIDATION_FAILED answer ([{field, message}]).
 */
async function apiRequest(path, body) {
  let res;
  try {
    res = await fetch(API_BASE + path, body === undefined
      ? { headers: { Accept: 'application/json' } }
      : { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch (e) {
    throw new Error('Cannot reach the H Coach server. Make sure the backend is running on localhost:8081.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const fieldProblem = data && data.errors && data.errors[0];
    const message = fieldProblem ? `${fieldProblem.field}: ${fieldProblem.message}` : data && data.detail;
    const err = new Error(message || `Request failed (${res.status})`);
    err.code = data && data.code;
    err.status = res.status;
    err.errors = (data && data.errors) || [];
    throw err;
  }
  return data;
}

/** GET, e.g. apiGet('/routes') */
const apiGet = path => apiRequest(path);
/** POST with a JSON body, e.g. apiPost('/bookings/quote', {...}) */
const apiPost = (path, body) => apiRequest(path, body);

/* ---------- City names ----------
 * The backend uses Vietnamese city names ("Đà Lạt"); this site's search box
 * uses English province names ("Lam Dong (Da Lat)"). */
const CITY_TO_PROVINCE = {
  'TP. Hồ Chí Minh': 'Ho Chi Minh City',
  'Đà Lạt': 'Lam Dong (Da Lat)',
  'Vũng Tàu': 'Ba Ria - Vung Tau',
  'Cần Thơ': 'Can Tho',
  'Nha Trang': 'Khanh Hoa (Nha Trang)',
  'Phan Thiết': 'Binh Thuan (Phan Thiet)',
  'Châu Đốc': 'An Giang (Chau Doc)',
  'Rạch Giá': 'Kien Giang (Rach Gia)',
  'Buôn Ma Thuột': 'Dak Lak (Buon Ma Thuot)',
  'Tây Ninh': 'Tay Ninh',
  'Bến Tre': 'Ben Tre',
  'Cà Mau': 'Ca Mau',
  'Quy Nhơn': 'Binh Dinh (Quy Nhon)'
};
const PROVINCE_TO_CITY = Object.fromEntries(Object.entries(CITY_TO_PROVINCE).map(([c, p]) => [p, c]));

/** Backend city names we know are served; replaced by GET /api/v1/cities once loaded. */
let backendCityNames = new Set(Object.keys(CITY_TO_PROVINCE));

/** The backend's name for a city picked in the search box, or null if H Coach doesn't serve it. */
function toBackendCity(name) {
  if (PROVINCE_TO_CITY[name]) return PROVINCE_TO_CITY[name];
  return backendCityNames.has(name) ? name : null;
}

/** The search box's name for a backend city ("Đà Lạt" → "Lam Dong (Da Lat)"); new cities keep their own name. */
function toProvinceName(city) {
  return CITY_TO_PROVINCE[city] || city;
}

/* ---------- Cities we serve (the search box only offers these) ---------- */

/** Served cities as the search box names them, Ho Chi Minh City first. Until the backend answers
 *  (or if it is down) the cities in CITY_TO_PROVINCE are used. */
let servedCityNames = sortCities(Object.values(CITY_TO_PROVINCE));
/** Search-box city → Set of search-box cities with a direct route from it; null until loaded. */
let routeLinks = null;

function sortCities(list) {
  const hcmc = 'Ho Chi Minh City';
  return [...list].sort((a, b) => (a === hcmc ? -1 : b === hcmc ? 1 : a.localeCompare(b, 'vi')));
}

function servedCities() {
  return servedCityNames;
}

/** Cities with a direct route from {@code from}; every served city until the routes have loaded. */
function destinationsFrom(from) {
  if (!routeLinks || !routeLinks[from]) return servedCityNames.filter(c => c !== from);
  return servedCityNames.filter(c => routeLinks[from].has(c));
}

/** Loads GET /api/v1/cities and the routes once. Resolves true when the lists came from the backend. */
let servedCitiesPromise = null;
function loadServedCities() {
  if (!servedCitiesPromise) {
    servedCitiesPromise = Promise.all([apiGet('/cities'), ensureRouteList()])
      .then(([cities, routes]) => {
        backendCityNames = new Set(cities);
        servedCityNames = sortCities(cities.map(toProvinceName));
        routeLinks = {};
        routes.forEach(r => {
          const from = toProvinceName(r.origin);
          (routeLinks[from] = routeLinks[from] || new Set()).add(toProvinceName(r.destination));
        });
        return true;
      })
      .catch(() => {
        servedCitiesPromise = null; // try again next time
        return false;
      });
  }
  return servedCitiesPromise;
}

/**
 * Makes the search box's From / To a pair we actually run: From must be a served city, and
 * To must be reachable from it (e.g. after a page saved by an older version offered "Hanoi").
 */
function fixQueryCities() {
  const cities = servedCities();
  if (!cities.includes(state.query.from)) state.query.from = cities[0];
  const dests = destinationsFrom(state.query.from);
  if (!dests.includes(state.query.to)) state.query.to = dests[0] || '';
}

/** Every route (GET /api/v1/routes), loaded once and shared with the Routes screen. */
async function ensureRouteList() {
  if (!state.routes.list) state.routes.list = await apiGet('/routes');
  return state.routes.list;
}

/* ---------- Trips ----------
 * Turns a trip from GET /api/v1/trips/search into the shape the search and
 * seat screens draw. Amenities aren't stored in the backend yet, so they
 * follow the coach type. */
const BUS_TYPE_BY_COACH = { STANDARD: 'Seater', PREMIUM: 'VIP Limousine', SLEEPER: 'Sleeper' };
const AMENITIES_BY_COACH = {
  STANDARD: ['wifi', 'power'],
  PREMIUM: ['wifi', 'power', 'restroom', 'legroom', 'coffee'],
  SLEEPER: ['wifi', 'power', 'restroom']
};

function toUiTrip(t) {
  const hhmm = iso => iso.slice(11, 16);
  const nextDay = t.arrivalTime.slice(0, 10) !== t.departureTime.slice(0, 10);
  const initials = t.operatorName.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return {
    id: String(t.id),          // the screens compare ids as strings
    apiId: t.id,               // marks a real trip: seats come from GET /trips/{id}/seats
    routeId: t.routeId,
    operator: t.operatorName,
    initials,
    color: t.operatorColor,
    rating: t.rating,
    coachPlate: t.coachPlate,
    departureAt: t.departureTime,
    departureTime: hhmm(t.departureTime),
    arrivalTime: hhmm(t.arrivalTime) + (nextDay ? ' +1' : ''),
    duration: `${Math.floor(t.durationMinutes / 60)}h ${String(t.durationMinutes % 60).padStart(2, '0')}m`,
    busType: BUS_TYPE_BY_COACH[t.coachType] || t.coachType,
    pickupStation: t.originStation,
    dropStation: t.destinationStation,
    seatsLeft: t.seatsLeft,
    totalSeats: t.totalSeats,
    amenities: AMENITIES_BY_COACH[t.coachType] || ['wifi'],
    price: Number(t.price),
    hasUpperDeck: false        // the backend models every coach as one deck
  };
}

/* ---------- Bookings ---------- */

/** Payment options on the payment screen → the backend's PaymentMethod. */
const PAYMENT_METHOD_API = { card: 'CARD', ewallet: 'EWALLET', vietqr: 'VIETQR', digital: 'DIGITAL_WALLET' };

/** Turns a booking from the backend into the shape the confirmation and My Trips screens draw. */
function toUiBooking(b) {
  const hhmm = iso => iso.slice(11, 16);
  const minutes = Math.round((new Date(b.arrivalTime) - new Date(b.departureTime)) / 60000);
  return {
    id: b.bookingCode,
    real: true,
    status: b.status.toLowerCase(),          // upcoming | completed | cancelled
    operator: b.operatorName,
    from: b.origin,
    to: b.destination,
    pickupStation: b.originStation,
    dropStation: b.destinationStation,
    date: formatDateEN(b.departureTime.slice(0, 10)),
    departureAt: b.departureTime,
    departure: hhmm(b.departureTime),
    arrival: hhmm(b.arrivalTime),
    duration: `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`,
    seats: b.seats,
    price: Number(b.total),
    fare: Number(b.fare),
    discount: Number(b.discount),
    tax: Number(b.tax),
    busType: BUS_TYPE_BY_COACH[b.coachType] || b.coachType,
    passengerName: b.passengerName,
    email: b.email
  };
}

/**
 * Booking codes + emails booked or looked up in this browser, so My Trips can
 * reload them without an account. The server still checks code and email
 * together on every request.
 */
const bookingRefs = {
  KEY: 'hcoach.bookings',
  all() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; } catch (e) { return []; }
  },
  add(code, email) {
    const list = this.all().filter(r => r.code !== code);
    list.unshift({ code, email });
    try { localStorage.setItem(this.KEY, JSON.stringify(list.slice(0, 30))); } catch (e) { /* private mode */ }
  },
  remove(code) {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.all().filter(r => r.code !== code))); } catch (e) { /* ignore */ }
  }
};

/**
 * Fare for the chosen seats. Real trips add the backend's legroom surcharge
 * (rows 1–2, from the seat map); the made-up trips never had one.
 */
function seatsSubtotal(trip, seats) {
  if (!trip) return 0;
  let total = trip.price * seats.length;
  const map = state.seatMap;
  if (trip.apiId && map && map.tripId === trip.apiId) {
    const legroom = seats.filter(s => parseInt(s, 10) <= map.legroomRows).length;
    total += legroom * Number(map.legroomSurcharge);
  }
  return total;
}

/* ---------- Popular routes on the home page ---------- */

/** Photo (Wikipedia page titles, tried in order) and illustration slug per destination city. */
const ROUTE_PHOTOS = {
  'Đà Lạt': { slug: 'dalat', enTitle: 'Da_Lat', viTitle: 'Đà_Lạt', altTitle: 'Xuan_Huong_Lake' },
  'Vũng Tàu': { slug: 'vungtau', enTitle: 'Vũng_Tàu', viTitle: 'Vũng_Tàu', altTitle: 'Christ_of_Vũng_Tàu' },
  'Cần Thơ': { slug: 'cantho', enTitle: 'Can_Tho', viTitle: 'Cần_Thơ', altTitle: 'Can_Tho_Bridge' },
  'Nha Trang': { slug: 'nhatrang', enTitle: 'Nha_Trang', viTitle: 'Nha_Trang', altTitle: 'Nha_Trang_Bay' },
  'Phan Thiết': { slug: 'phanthiet', enTitle: 'Phan_Thiết', viTitle: 'Phan_Thiết', altTitle: 'Mũi_Né' },
  'Châu Đốc': { slug: 'chaudoc', enTitle: 'Tây_An_Temple', viTitle: 'Núi_Sam', altTitle: 'An_Giang_province' },
  'Rạch Giá': { slug: 'rachgia', enTitle: 'Rạch_Giá', viTitle: 'Rạch_Giá', altTitle: 'Kien_Giang_province' },
  'Buôn Ma Thuột': { slug: 'buonmathuot', enTitle: 'Buôn_Ma_Thuột', viTitle: 'Buôn_Ma_Thuột', altTitle: 'Đắk_Lắk_province' },
  'Tây Ninh': { slug: 'tayninh', enTitle: 'Cao_Dai_Holy_See', viTitle: 'Tây_Ninh', altTitle: 'Tây_Ninh_province' },
  'Bến Tre': { slug: 'bentre', enTitle: 'Bến_Tre', viTitle: 'Bến_Tre', altTitle: 'Bến_Tre_province' },
  'Cà Mau': { slug: 'camau', enTitle: 'Cà_Mau', viTitle: 'Cà_Mau', altTitle: 'Cà_Mau_province' },
  'Quy Nhơn': { slug: 'quynhon', enTitle: 'Quy_Nhơn', viTitle: 'Quy_Nhơn', altTitle: 'Bình_Định_province' }
};

/** "420" minutes → "7h 00m", the format of the home page cards. */
function fmtCardDuration(min) {
  return `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`;
}

/**
 * Replaces the home page's sample "Popular routes" with the backend's popular routes
 * (GET /api/v1/routes/popular). POPULAR_ROUTES is changed in place because the card
 * renderer and the photo loader (04-icons-illustrations.js) both read it.
 */
async function loadPopularRoutes() {
  try {
    const routes = await apiGet('/routes/popular');
    if (!routes.length) return false;
    const cards = routes.map((r, i) => {
      const photo = ROUTE_PHOTOS[r.destination] || ROUTE_PHOTOS[r.origin] || {};
      const slug = photo.slug || `route${r.id}`;
      return {
        slug,
        from: toProvinceName(r.origin),
        to: toProvinceName(r.destination),
        duration: fmtCardDuration(r.durationMinutes),
        fromPrice: Number(r.fromPrice),
        tag: i === 0 ? 'Most Popular' : null,
        enTitle: photo.enTitle || r.destination.replace(/ /g, '_'),
        viTitle: photo.viTitle || r.destination.replace(/ /g, '_'),
        altTitle: photo.altTitle || r.destination.replace(/ /g, '_')
      };
    });
    POPULAR_ROUTES.splice(0, POPULAR_ROUTES.length, ...cards);
    return true;
  } catch (e) {
    return false;
  }
}

// Until the backend answers (or if it can't be reached), show only the sample cards we
// actually run, never e.g. Hanoi → Sa Pa.
POPULAR_ROUTES.splice(0, POPULAR_ROUTES.length,
  ...POPULAR_ROUTES.filter(r => toBackendCity(r.from) && toBackendCity(r.to)));
