/* =========================================================================
 * 6. DỮ LIỆU ĐẶT VÉ TỪ BACKEND (tuyến, chuyến, ghế, giá, vé)
 * -------------------------------------------------------------------------
 * Giao diện dùng tên tỉnh bằng tiếng Anh; backend dùng tên tiếng Việt.
 * Việc đổi tên chỉ diễn ra ở đây.
 * ========================================================================= */
// 34 tỉnh, thành phố sau khi sáp nhập (từ 01/07/2025)
const CITY_NAMES = {
  'TP. Hồ Chí Minh': 'Ho Chi Minh City', 'Hà Nội': 'Hanoi', 'Đà Nẵng': 'Da Nang',
  'Hải Phòng': 'Hai Phong', 'Cần Thơ': 'Can Tho', 'Huế': 'Hue',
  'An Giang': 'An Giang', 'Bắc Ninh': 'Bac Ninh', 'Cà Mau': 'Ca Mau',
  'Cao Bằng': 'Cao Bang', 'Đắk Lắk': 'Dak Lak', 'Điện Biên': 'Dien Bien',
  'Đồng Nai': 'Dong Nai', 'Đồng Tháp': 'Dong Thap', 'Gia Lai': 'Gia Lai',
  'Hà Tĩnh': 'Ha Tinh', 'Hưng Yên': 'Hung Yen', 'Khánh Hòa': 'Khanh Hoa',
  'Lai Châu': 'Lai Chau', 'Lâm Đồng': 'Lam Dong', 'Lạng Sơn': 'Lang Son',
  'Lào Cai': 'Lao Cai', 'Nghệ An': 'Nghe An', 'Ninh Bình': 'Ninh Binh',
  'Phú Thọ': 'Phu Tho', 'Quảng Ngãi': 'Quang Ngai', 'Quảng Ninh': 'Quang Ninh',
  'Quảng Trị': 'Quang Tri', 'Sơn La': 'Son La', 'Tây Ninh': 'Tay Ninh',
  'Thái Nguyên': 'Thai Nguyen', 'Thanh Hóa': 'Thanh Hoa', 'Tuyên Quang': 'Tuyen Quang',
  'Vĩnh Long': 'Vinh Long'
};
// Tên cũ, chỉ còn trên vé của những tuyến đã ngừng
const OLD_CITY_NAMES = {
  'Vũng Tàu': 'Vung Tau', 'Bình Dương': 'Binh Duong', 'Hội An': 'Hoi An',
  'Đà Lạt': 'Da Lat', 'Phan Thiết': 'Phan Thiet'
};
const HOME_CITY = 'Ho Chi Minh City';
const cityFromApi = (name) => CITY_NAMES[name] || OLD_CITY_NAMES[name] || name; // tỉnh mới do quản lý thêm: giữ nguyên tên
const cityToApi = (city) => Object.keys(CITY_NAMES).find(k => CITY_NAMES[k] === city) || city;

const COACH_TYPES = { STANDARD: 'Seater', PREMIUM: 'VIP Limousine', SLEEPER: 'Sleeper' };
const PAYMENT_METHODS = { card: 'CARD', ewallet: 'EWALLET', vietqr: 'VIETQR', digital: 'DIGITAL_WALLET' };
const LOCAL_BOOKINGS_KEY = 'hcoach-bookings'; // vé khách chưa đăng nhập: chỉ lưu mã + email

/* ---------- Tuyến đường ---------- */
// Trước khi tải xong (hoặc khi server tắt): tạm coi mọi tỉnh đều nối với nhau.
function originCities() {
  const list = state.routes.length ? state.routes.map(r => r.from) : Object.values(CITY_NAMES);
  return [...new Set(list)].sort((a, b) => (a === HOME_CITY ? -1 : b === HOME_CITY ? 1 : a.localeCompare(b)));
}

function destinationsFrom(from) {
  if (state.routes.length) return [...new Set(state.routes.filter(r => r.from === from).map(r => r.to))].sort();
  const known = Object.values(CITY_NAMES);
  return known.includes(from) ? known.filter(c => c !== from).sort() : [];
}

function getStationName(city) {
  const stations = [...new Set(state.routes.filter(r => r.from === city).map(r => r.station))];
  if (stations.length === 1) return stations[0];
  return stations.length ? `${stations.length} bus stations` : `${city.replace(/\s*\(.*?\)\s*/g, '').trim()} Central Bus Station`;
}

const fmtDuration = (min) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`;

async function loadCatalog() {
  try {
    const [routes, popular] = await Promise.all([request('/routes'), request('/routes/popular')]);
    state.routes = routes.map(r => ({ from: cityFromApi(r.origin), to: cityFromApi(r.destination), station: r.originStation }));
    POPULAR_ROUTES.forEach(card => {
      const r = popular.find(p => cityFromApi(p.origin) === card.from && cityFromApi(p.destination) === card.to);
      if (r) { card.fromPrice = Number(r.fromPrice); card.duration = fmtDuration(r.durationMinutes); }
    });
    if (!state.authModalOpen && !state.openCityDropdown) render();
  } catch (e) { /* server tắt: tìm chuyến sẽ báo lỗi */ }
}

/* ---------- Chuyến & ghế ---------- */
const safeColor = (c) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#0F4C81');
const initialsOf = (name) => escapeHtml((name || 'HC').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase());

function toUiTrip(t) {
  return {
    id: String(t.id),
    operator: t.operatorName,
    initials: initialsOf(t.operatorName),
    color: safeColor(t.operatorColor),
    rating: t.rating,
    busType: COACH_TYPES[t.coachType] || 'Seater',
    date: t.departureTime.slice(0, 10),
    departureTime: t.departureTime.slice(11, 16),
    arrivalTime: t.arrivalTime.slice(11, 16),
    duration: fmtDuration(t.durationMinutes),
    pickupStation: t.originStation,
    dropStation: t.destinationStation,
    seatsLeft: t.seatsLeft,
    price: Number(t.price)
  };
}

let searchSeq = 0;
async function loadTrips() {
  const seq = ++searchSeq;
  const { from, to, date } = state.query;
  state.searching = true;
  state.searchError = '';
  state.trips = [];
  render();
  try {
    const q = new URLSearchParams({ from: cityToApi(from), to: cityToApi(to), date });
    const list = await request(`/trips/search?${q}`);
    if (seq !== searchSeq) return; // đã có lượt tìm mới hơn
    state.trips = list.map(toUiTrip);
  } catch (e) {
    if (seq !== searchSeq) return;
    state.searchError = e.message;
  }
  state.searching = false;
  if (state.screen === 'search') render();
}

async function loadSeatMap() {
  const trip = state.selectedTrip;
  if (!trip) return;
  state.seatError = '';
  try {
    const map = await request(`/trips/${trip.id}/seats`);
    if (state.selectedTrip !== trip) return;
    state.seatMap = { ...map, surcharge: Number(map.legroomSurcharge), booked: new Set(map.bookedSeats) };
    state.selectedSeats = state.selectedSeats.filter(s => !state.seatMap.booked.has(s));
  } catch (e) {
    if (state.selectedTrip !== trip) return;
    state.seatError = e.message;
  }
  if (state.screen === 'seats') render();
}

const hasLegroom = (seat) => !!state.seatMap && parseInt(seat, 10) <= state.seatMap.legroomRows;
const legroomSeats = () => state.selectedSeats.filter(hasLegroom).length;

/* ---------- Giá (backend tính) ---------- */
const quoteKey = () => `${state.selectedTrip && state.selectedTrip.id}|${state.selectedSeats.join(',')}|${state.appliedPromo || ''}`;

function requestQuote(promoCode) {
  return request('/bookings/quote', {
    method: 'POST',
    body: { tripId: Number(state.selectedTrip.id), seats: state.selectedSeats, promoCode }
  });
}

async function refreshQuote() {
  if (!state.selectedTrip || !state.selectedSeats.length) return;
  const key = quoteKey();
  if (state.quote && state.quote.key === key) return;
  try {
    const data = await requestQuote(state.appliedPromo);
    if (key !== quoteKey()) return;
    if (state.appliedPromo && !data.promoApplied) { // ví dụ: đổi ghế làm giá dưới mức tối thiểu
      showToast(data.promoMessage, 'error');
      state.appliedPromo = null;
    }
    state.quote = { key: quoteKey(), data };
  } catch (e) {
    showToast(e.message, 'error');
  }
  if (state.screen === 'passenger' || state.screen === 'payment') render();
}

/* ---------- Vé ---------- */
function toUiBooking(b) {
  return {
    id: b.bookingCode,
    status: b.status.toLowerCase(), // upcoming | completed | cancelled
    operator: b.operatorName,
    from: cityFromApi(b.origin),
    to: cityFromApi(b.destination),
    pickupStation: b.originStation,
    dropStation: b.destinationStation,
    date: formatDateEN(b.departureTime.slice(0, 10)),
    departure: b.departureTime.slice(11, 16),
    arrival: b.arrivalTime.slice(11, 16),
    duration: fmtDuration(Math.round((new Date(b.arrivalTime) - new Date(b.departureTime)) / 60000)),
    seats: b.seats,
    price: Number(b.total),
    busType: COACH_TYPES[b.coachType] || 'Seater',
    passengerName: b.passengerName,
    email: b.email
  };
}

function readLocalBookings() {
  try { return JSON.parse(localStorage.getItem(LOCAL_BOOKINGS_KEY)) || []; } catch (e) { return []; }
}

function writeLocalBookings(list) {
  try { localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(list.slice(0, 20))); } catch (e) {}
}

function rememberBooking(code, email) {
  writeLocalBookings([{ code, email }, ...readLocalBookings().filter(x => x.code !== code)]);
}

const lookupBooking = (bookingCode, email) =>
  request('/bookings/lookup', { method: 'POST', body: { bookingCode, email } });

let tripsSeq = 0;
async function loadMyTrips() {
  const seq = ++tripsSeq;
  state.tripsLoading = true;
  state.tripsError = '';
  render();
  try {
    const list = readSession() ? await authRequest('/bookings/mine') : [];
    const known = new Set(list.map(b => b.bookingCode));
    const local = readLocalBookings().filter(x => !known.has(x.code));
    const found = await Promise.allSettled(local.map(x => lookupBooking(x.code, x.email)));
    found.forEach((r, i) => {
      if (r.status === 'fulfilled') list.push(r.value);
      else if (r.reason.status === 404) writeLocalBookings(readLocalBookings().filter(x => x.code !== local[i].code));
      else state.tripsError = r.reason.message;
    });
    if (seq !== tripsSeq) return;
    state.myTrips = list.map(toUiBooking);
  } catch (e) {
    if (seq !== tripsSeq) return;
    state.myTrips = [];
    state.tripsError = e.message;
  }
  state.tripsLoading = false;
  if (state.screen === 'trips') render();
}
