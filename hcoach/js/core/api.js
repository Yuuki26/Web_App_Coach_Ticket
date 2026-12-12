/* =========================================================================
 * KẾT NỐI BACKEND (đăng nhập, đăng ký, phiên đăng nhập)
 * -------------------------------------------------------------------------
 * Backend Spring Boot chạy ở cổng 8081. Trang này phải được mở qua một server
 * tĩnh ở http://localhost:3000 hoặc :5500 (xem app.cors.allowed-origins),
 * mở thẳng file index.html sẽ bị trình duyệt chặn.
 * ========================================================================= */
const API_BASE = window.HCOACH_API_BASE
  || `http://${location.hostname || 'localhost'}:8081/api/v1`;
const SESSION_KEY = 'hcoach-session';

function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
}

function toAuthUser(user) {
  return { name: user.fullName, email: user.email, role: user.role };
}

function saveSession(auth) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      accessToken: auth.accessToken, refreshToken: auth.refreshToken, user: auth.user
    }));
  } catch (e) {}
  state.authUser = toAuthUser(auth.user);
}

function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  state.authUser = null;
  state.account = null;     // dữ liệu tài khoản / quản lý của người vừa đăng xuất
  state.manage = null;
  state.myTrips = [];       // vé của tài khoản không để lại trên màn hình
  state.lastBooking = null;
}

// Lỗi từ API: message để hiện cho người dùng, code của backend, errors theo từng ô nhập.
function apiError(message, status, code, errors) {
  return Object.assign(new Error(message), { status, code, errors: errors || [] });
}

// Ghi lại thông tin người dùng sau khi họ sửa hồ sơ (token giữ nguyên)
function updateSessionUser(user) {
  const s = readSession();
  if (s) saveSession({ ...s, user });
}

const FIELD_LABELS = {
  email: 'Email', password: 'Password', fullName: 'Full name', phone: 'Phone number',
  currentPassword: 'Current password', newPassword: 'New password'
};
// "newPassword" -> "New password"
const fieldLabel = (f) => FIELD_LABELS[f] || f.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()).replace(/ (\w)/g, (m) => m.toLowerCase());
const errorText = (err) => (err.errors && err.errors.length
  ? err.errors.map(x => `${fieldLabel(x.field)}: ${x.message}`).join('. ')
  : err.message);

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(API_BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch (e) {
    throw apiError('Cannot reach the server. Please try again in a moment.', 0, 'NETWORK');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw apiError((data && data.detail) || 'Something went wrong. Please try again.', res.status, data && data.code, data && data.errors);
  }
  return data;
}

// Refresh token chỉ dùng được một lần (dùng lại sẽ bị đăng xuất mọi thiết bị),
// nên chỉ cho một lần làm mới chạy tại một thời điểm, kể cả giữa các tab.
let refreshing = null;
function refreshSession(staleToken) {
  if (refreshing) return refreshing;
  const run = async () => {
    const s = readSession();
    if (!s) throw apiError('Your session has expired. Please log in again', 401, 'REFRESH_TOKEN_INVALID');
    if (s.accessToken !== staleToken) return s; // tab khác vừa làm mới xong
    const auth = await request('/auth/refresh', { method: 'POST', body: { refreshToken: s.refreshToken } });
    saveSession(auth);
    return auth;
  };
  refreshing = (navigator.locks ? navigator.locks.request('hcoach-refresh', run) : run())
    .finally(() => { refreshing = null; });
  return refreshing;
}

// Gọi API cần đăng nhập: tự làm mới access token khi hết hạn.
async function authRequest(path, options = {}) {
  const s = readSession();
  if (!s) throw apiError('Please log in to continue', 401, 'UNAUTHORIZED');
  try {
    return await request(path, { ...options, token: s.accessToken });
  } catch (e) {
    if (e.status !== 401) throw e;
    try {
      const fresh = await refreshSession(s.accessToken);
      return await request(path, { ...options, token: fresh.accessToken });
    } catch (again) {
      if (again.status === 401 || again.status === 403) clearSession();
      throw again;
    }
  }
}

// Mở lại trang: hiện tên ngay, rồi hỏi backend xem phiên còn dùng được không.
async function restoreSession() {
  const before = readSession();
  if (!before) return;
  try {
    const user = await authRequest('/users/me');
    updateSessionUser(user); // hồ sơ có thể đã đổi trên máy khác
    refreshPrefill(before.user, user);
  } catch (e) {
    if (e.status === 0) return; // server đang tắt: giữ nguyên phiên
  }
  render();
}

(() => {
  const s = readSession();
  if (s && s.user) state.authUser = toAuthUser(s.user);
})();

// Đăng nhập / đăng xuất ở tab khác thì tab này cập nhật theo.
window.addEventListener('storage', (e) => {
  if (e.key !== SESSION_KEY) return;
  const s = readSession();
  state.authUser = s && s.user ? toAuthUser(s.user) : null;
  render();
});
