/* =========================================================================
 * ĐỊA CHỈ TRANG — mỗi màn hình có một địa chỉ riêng (/search, /seats, /my-trips...)
 * syncUrl():      sau mỗi lần render, sửa thanh địa chỉ cho khớp màn hình.
 * applyAddress(): khi mở trang, tải lại hoặc bấm Back/Forward, dựng màn hình từ địa chỉ.
 * Thêm đường dẫn mới thì thêm cả vào serve.json, nếu không tải lại trang sẽ bị 404.
 * ========================================================================= */
const TRIPS_TABS = ['upcoming', 'completed', 'cancelled'];
let addressSeq = 0;
let applyingAddress = false; // đang dựng từ địa chỉ: chỉ thay, không thêm mục mới vào lịch sử

function queryString(values) {
  const q = new URLSearchParams(Object.entries(values).filter(([, v]) => v)).toString();
  return q ? `?${q.replace(/%2C/g, ',')}` : '';
}

function currentAddress() {
  const trip = state.selectedTrip;
  switch (state.screen) {
    case 'search': {
      const { from, to, date } = state.query;
      return `/search${queryString({ from, to, date })}`;
    }
    case 'seats': return `/seats${queryString({ trip: trip && trip.id })}`;
    case 'passenger':
    case 'payment':
      return `/${state.screen}${queryString({ trip: trip && trip.id, seats: state.selectedSeats.join(',') })}`;
    case 'confirmation': return `/confirmation${queryString({ code: state.lastBooking && state.lastBooking.id })}`;
    case 'trips': return `/my-trips${queryString({ tab: state.tripsTab === 'upcoming' ? '' : state.tripsTab })}`;
    case 'account': return '/account';
    case 'manage': return `/manage/${state.manage ? state.manage.tab : 'trips'}`;
    case 'page':
      return state.pageId === 'blog' && state.blogPost ? `/blog/${state.blogPost}` : `/${state.pageId}`;
    default: return '/';
  }
}

function syncUrl() {
  if (state.restoring) return; // đang tải dữ liệu cho địa chỉ hiện tại: giữ nguyên
  const next = currentAddress();
  if (next === location.pathname + location.search) return;
  const samePage = next.split('?')[0] === location.pathname;
  history[samePage || applyingAddress ? 'replaceState' : 'pushState'](null, '', next);
}

// Người dùng tự chuyển màn hình trong lúc đang dựng từ địa chỉ: bỏ lượt dựng đó.
function cancelRestore() {
  addressSeq++;
  state.restoring = false;
}

function showFromAddress(change) {
  applyingAddress = true;
  try { change(); } finally { applyingAddress = false; }
}

// Tên trong địa chỉ được in ra trang, nên chỉ nhận chữ, số và vài dấu thường gặp.
const isPlaceName = (name) => /^[\p{L}\p{M}\d .()-]{2,60}$/u.test(name || '');
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(value));

function applyAddress() {
  cancelRestore();
  state.cancelModalTripId = null;
  state.qrModalTripId = null;
  const [first = '', second = ''] = location.pathname.split('/').filter(Boolean);
  const q = new URLSearchParams(location.search);

  if (first === 'seats' || first === 'passenger' || first === 'payment') {
    restoreTripScreen(first, q.get('trip'), q.get('seats'));
    return;
  }
  if (first === 'confirmation') {
    restoreConfirmation(q.get('code'));
    return;
  }
  showFromAddress(() => {
    if (first === 'search') showSearch(q);
    else if (first === 'my-trips') {
      state.tripsTab = TRIPS_TABS.includes(q.get('tab')) ? q.get('tab') : 'upcoming';
      navigate('trips');
    } else if (first === 'account') navigate('account');
    else if (first === 'manage') navigate('manage', Object.hasOwn(MANAGE_TABS, second) ? second : 'trips');
    else if (first === 'blog' && BLOG_POSTS.some(p => p.id === second)) openBlogPost(second);
    else if (Object.hasOwn(SITE_PAGES, first)) navigatePage(first);
    else navigate('home');
  });
}

function showSearch(q) {
  const from = q.get('from');
  const to = q.get('to');
  if (!isPlaceName(from) || !isPlaceName(to)) {
    navigate('home');
    return;
  }
  state.query.from = from;
  state.query.to = to;
  state.query.date = isDate(q.get('date')) ? q.get('date') : getDefaultDate();
  navigate('search');
  loadTrips();
}

// Ghế, thông tin khách và thanh toán cần chuyến xe: tải lại từ backend theo mã chuyến.
async function restoreTripScreen(screen, tripId, seatList) {
  if (!/^\d{1,12}$/.test(tripId || '')) {
    showFromAddress(() => navigate('home'));
    return;
  }
  const seq = addressSeq;
  const sameTrip = !!state.selectedTrip && state.selectedTrip.id === tripId;
  state.restoring = true;
  render();

  let trip;
  try {
    trip = await request(`/trips/${tripId}`);
  } catch (e) {
    if (seq !== addressSeq) return;
    state.restoring = false;
    showToast(e.message, 'error');
    showFromAddress(() => navigate('home'));
    return;
  }
  if (seq !== addressSeq) return;

  const wanted = screen === 'seats'
    ? (sameTrip ? state.selectedSeats : [])
    : [...new Set(String(seatList || '').split(','))].filter(s => /^\d{1,2}[A-D]$/.test(s)).slice(0, MAX_SEATS_PER_BOOKING);
  if (!sameTrip) state.appliedPromo = null;
  state.selectedTrip = toUiTrip(trip);
  state.selectedSeats = wanted;
  state.seatMap = null;
  state.quote = null;
  state.query.from = cityFromApi(trip.origin);
  state.query.to = cityFromApi(trip.destination);
  state.query.date = state.selectedTrip.date;
  await loadSeatMap(); // bỏ luôn những ghế đã có người đặt
  if (seq !== addressSeq) return;
  state.query.passengers = Math.max(1, state.selectedSeats.length);

  let target = screen;
  if (!state.selectedSeats.length) target = 'seats';
  else if (target === 'payment') {
    prefillPassenger();
    if (!isPassengerValid()) target = 'passenger';
  }
  state.restoring = false;
  showFromAddress(() => navigate(target));
  loadTrips(); // để nút quay lại có sẵn danh sách chuyến
}

// Địa chỉ chỉ có mã đặt chỗ; email lấy từ máy này hoặc từ tài khoản, không đưa lên địa chỉ.
async function restoreConfirmation(code) {
  if (state.lastBooking && state.lastBooking.id === code) {
    showFromAddress(() => navigate('confirmation'));
    return;
  }
  const seq = addressSeq;
  state.restoring = true;
  render();

  let booking = null;
  try {
    const local = readLocalBookings().find(x => x.code === code);
    if (local) booking = await lookupBooking(local.code, local.email);
    else if (readSession()) booking = (await authRequest('/bookings/mine')).find(b => b.bookingCode === code) || null;
  } catch (e) { /* không tìm được: sang My Trips */ }
  if (seq !== addressSeq) return;

  state.restoring = false;
  if (booking && booking.status !== 'CANCELLED') state.lastBooking = toUiBooking(booking);
  showFromAddress(() => navigate(booking && booking.status !== 'CANCELLED' ? 'confirmation' : 'trips'));
}

window.addEventListener('popstate', applyAddress);
