/* =========================================================================
 * 18. QUẢN LÝ (MANAGER, ADMIN)
 * -------------------------------------------------------------------------
 * Một màn hình dùng chung: mỗi mục trong MANAGE_TABS khai báo API, bộ lọc,
 * các cột của bảng và các ô của form. Backend vẫn là nơi kiểm tra quyền
 * (/manage/** cần MANAGER hoặc ADMIN, /admin/** cần ADMIN).
 * ========================================================================= */
const isStaff = () => !!state.authUser && ['MANAGER', 'ADMIN'].includes(state.authUser.role);
const isAdmin = () => !!state.authUser && state.authUser.role === 'ADMIN';

/* ---------- Hiển thị dữ liệu (mọi giá trị từ server đều được escape) ---------- */
const mgData = (v) => `<span data-no-i18n>${v === null || v === undefined || v === '' ? '—' : escapeHtml(String(v))}</span>`;
const mgSmall = (v) => `<small data-no-i18n>${escapeHtml(String(v ?? ''))}</small>`;
const mgMoney = (v) => (v === null || v === undefined ? '—' : formatVND(Number(v)));
const mgDay = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '—');
const mgWhen = (iso) => (iso ? `${mgDay(iso)} ${iso.slice(11, 16)}` : '—');
const mgBadge = (label, tone) => `<span class="badge badge-${tone}">${label}</span>`;
const mgActiveBadge = (active) => (active ? mgBadge('Active', 'green') : mgBadge('Removed', 'gray'));
const mgRoute = (origin, destination) => `<b data-no-i18n>${escapeHtml(origin)} → ${escapeHtml(destination)}</b>`;
const mgButton = (label, call, tone = 'outline') => `<button type="button" class="btn btn-sm btn-${tone}" onclick="${call}">${label}</button>`;
const upcoming = (iso) => new Date(iso) > new Date();

const COACH_TYPE_OPTIONS = [['STANDARD', 'Seater'], ['PREMIUM', 'VIP Limousine'], ['SLEEPER', 'Sleeper']];
const COACH_STATUS = { ACTIVE: ['Active', 'green'], MAINTENANCE: ['Maintenance', 'orange'], RETIRED: ['Retired', 'gray'] };
const USER_STATUS = { ACTIVE: ['Active', 'green'], PENDING_VERIFICATION: ['Unverified', 'orange'], DEACTIVATED: ['Deactivated', 'gray'] };
const ROLE_OPTIONS = [['CUSTOMER', 'Customer'], ['MANAGER', 'Manager'], ['ADMIN', 'Admin']];
const ACTIVE_FILTER = { key: 'active', type: 'select', label: 'Status', options: [['', 'Any status'], ['true', 'Active'], ['false', 'Removed']] };

const searchFilter = (placeholder) => ({ key: 'q', type: 'search', label: 'Search', placeholder });
const dateFilter = (key, label) => ({ key, type: 'date', label });

// Sửa / xóa / khôi phục cho nhà xe, tuyến, mã giảm giá
const crudActions = (row, isActive, removeLabel = 'Remove') => [
  mgButton('Edit', `mgOpenForm(${row.id})`),
  isActive
    ? mgButton(removeLabel, `mgAskRemove(${row.id})`, 'danger')
    : mgButton('Restore', `mgRestore(${row.id})`)
].join('');

const MANAGE_TABS = {
  trips: {
    label: 'Trips', icon: 'calendar', path: '/manage/trips', sort: 'departureTime,asc', add: 'New trip',
    defaults: () => ({ departureFrom: todayIso() }),
    filters: [
      dateFilter('departureFrom', 'From date'),
      dateFilter('departureTo', 'To date'),
      { key: 'routeId', type: 'select', label: 'Route', options: 'routes', all: 'All routes' },
      { key: 'status', type: 'select', label: 'Status', options: [['', 'Any status'], ['SCHEDULED', 'Scheduled'], ['CANCELLED', 'Cancelled']] }
    ],
    columns: [
      ['Departure', t => `<b>${mgWhen(t.departureTime)}</b><small>Arrives ${mgWhen(t.arrivalTime)}</small>`],
      ['Route', t => mgRoute(t.origin, t.destination)],
      ['Coach', t => `${mgData(t.coachPlate)}${mgSmall(t.operatorName)}`],
      ['Price', t => mgMoney(t.price)],
      ['Seats sold', t => `${t.seatsBooked} / ${t.capacity}`],
      ['Status', t => (t.status === 'CANCELLED' ? mgBadge('Cancelled', 'red') : mgBadge('Scheduled', 'green'))]
    ],
    actions: t => (t.status === 'SCHEDULED' && upcoming(t.departureTime)
      ? mgButton('Edit', `mgOpenForm(${t.id})`) + mgButton('Cancel trip', `mgAskRemove(${t.id})`, 'danger')
      : ''),
    remove: {
      title: t => `Cancel trip #${t.id}?`,
      text: t => `Every booking on this trip is cancelled too (${t.seatsBooked} seat(s) sold).`,
      yes: 'Yes, cancel trip', no: 'Keep trip', reason: true,
      done: res => `Trip cancelled. ${res.cancelledBookings} booking(s) cancelled.`
    },
    fields: [
      { key: 'routeId', label: 'Route', type: 'select', number: true, options: 'routes', required: true },
      { key: 'coachId', label: 'Coach', type: 'select', number: true, options: 'coaches', required: true },
      { key: 'departureTime', label: 'Departure', type: 'datetime-local', required: true },
      { key: 'arrivalTime', label: 'Arrival', type: 'datetime-local', required: true },
      { key: 'price', label: 'Price (₫)', type: 'number', required: true, attrs: 'min="10000" max="10000000" step="1000"' }
    ],
    toForm: t => ({
      routeId: t.routeId, coachId: t.coachId, price: Number(t.price),
      departureTime: t.departureTime.slice(0, 16), arrivalTime: t.arrivalTime.slice(0, 16)
    })
  },

  bookings: {
    label: 'Bookings', icon: 'ticket', path: '/manage/bookings', sort: 'createdAt,desc',
    filters: [
      searchFilter('Code, name, email or phone'),
      { key: 'status', type: 'select', label: 'Status', options: [['', 'Any status'], ['CONFIRMED', 'Confirmed'], ['CANCELLED', 'Cancelled']] },
      dateFilter('departureFrom', 'From date'),
      dateFilter('departureTo', 'To date')
    ],
    columns: [
      ['Code', r => `<b data-no-i18n>${escapeHtml(r.booking.bookingCode)}</b>`],
      ['Passenger', r => `${mgData(r.booking.passengerName)}${mgSmall(r.booking.email)}${mgSmall(r.phone || '')}`],
      ['Trip', r => `${mgRoute(r.booking.origin, r.booking.destination)}<small>${mgWhen(r.booking.departureTime)}</small>`],
      ['Seats', r => mgData(r.booking.seats.join(', '))],
      ['Total', r => `${mgMoney(r.booking.total)}${mgSmall([r.paymentMethod, r.promoCode].filter(Boolean).join(' · '))}`],
      ['Status', r => mgBadge(r.booking.status, r.booking.status === 'Cancelled' ? 'red' : r.booking.status === 'Completed' ? 'gray' : 'green')]
    ]
  },

  operators: {
    label: 'Operators', icon: 'users', path: '/manage/operators', sort: 'name,asc', add: 'New operator',
    filters: [searchFilter('Name, phone or email'), ACTIVE_FILTER],
    columns: [
      ['Operator', o => `<span class="mg-dot" style="background:${safeColor(o.color)}"></span><b data-no-i18n>${escapeHtml(o.name)}</b>`],
      ['Rating', o => `★ ${o.rating}`],
      ['Contact', o => `${mgData(o.hotline)}${mgSmall(o.email || '')}`],
      ['Coaches in service', o => o.activeCoaches],
      ['Status', o => mgActiveBadge(o.active)]
    ],
    actions: o => crudActions(o, o.active),
    remove: { title: () => 'Remove this operator?', text: o => `${o.name} can be restored later.`, yes: 'Yes, remove', no: 'Keep it' },
    fields: [
      { key: 'name', label: 'Name', required: true, attrs: 'maxlength="100"' },
      { key: 'color', label: 'Colour', type: 'color', required: true, value: '#0F4C81' },
      { key: 'rating', label: 'Rating (1–5)', type: 'number', required: true, attrs: 'min="1" max="5" step="0.1"' },
      { key: 'hotline', label: 'Hotline', type: 'tel' },
      { key: 'email', label: 'Email address', type: 'email' }
    ]
  },

  coaches: {
    label: 'Coaches', icon: 'bus', path: '/manage/coaches', sort: 'plateNumber,asc', add: 'New coach',
    filters: [
      searchFilter('Plate number'),
      { key: 'operatorId', type: 'select', label: 'Operator', options: 'operators', all: 'All operators' },
      { key: 'type', type: 'select', label: 'Type', options: [['', 'Any type'], ...COACH_TYPE_OPTIONS] },
      { key: 'status', type: 'select', label: 'Status', options: [['', 'Any status'], ['ACTIVE', 'Active'], ['MAINTENANCE', 'Maintenance'], ['RETIRED', 'Retired']] }
    ],
    columns: [
      ['Plate', c => `<b data-no-i18n>${escapeHtml(c.plateNumber)}</b>`],
      ['Operator', c => mgData(c.operatorName)],
      ['Type', c => (COACH_TYPE_OPTIONS.find(o => o[0] === c.type) || [0, c.type])[1]],
      ['Seats', c => c.capacity],
      ['Year', c => c.manufactureYear],
      ['Upcoming trips', c => c.upcomingTrips],
      ['Status', c => mgBadge(...(COACH_STATUS[c.status] || [c.status, 'gray']))]
    ],
    actions: c => crudActions(c, c.status !== 'RETIRED', 'Retire'),
    remove: { title: () => 'Retire this coach?', text: c => `${c.plateNumber} can be restored later.`, yes: 'Yes, retire', no: 'Keep it' },
    fields: [
      { key: 'plateNumber', label: 'Plate number', required: true, hint: 'Like 51B-123.45' },
      { key: 'operatorId', label: 'Operator', type: 'select', number: true, options: 'operators', required: true },
      { key: 'type', label: 'Type', type: 'select', options: COACH_TYPE_OPTIONS, required: true },
      { key: 'seatRows', label: 'Seat rows (4 seats each)', type: 'number', required: true, attrs: 'min="3" max="12"' },
      { key: 'manufactureYear', label: 'Year built', type: 'number', required: true, attrs: 'min="1990" max="2100"' },
      { key: 'status', label: 'Status', type: 'select', options: [['ACTIVE', 'Active'], ['MAINTENANCE', 'Maintenance'], ['RETIRED', 'Retired']], required: true }
    ]
  },

  routes: {
    label: 'Routes', icon: 'mapPin', path: '/manage/routes', sort: 'origin,asc', add: 'New route',
    filters: [searchFilter('City or station'), ACTIVE_FILTER],
    columns: [
      ['Route', r => `${mgRoute(r.origin, r.destination)}${mgSmall(`${r.originStation} → ${r.destinationStation}`)}`],
      ['Distance', r => `${r.distanceKm} km`],
      ['Duration', r => fmtDuration(r.durationMinutes)],
      ['From price', r => mgMoney(r.fromPrice)],
      ['Popular', r => (r.popular ? '★' : '')],
      ['Upcoming trips', r => r.upcomingTrips],
      ['Status', r => mgActiveBadge(r.active)]
    ],
    actions: r => crudActions(r, r.active),
    remove: { title: () => 'Remove this route?', text: r => `${r.origin} → ${r.destination} can be restored later.`, yes: 'Yes, remove', no: 'Keep it' },
    fields: [
      { key: 'origin', label: 'From city', required: true, attrs: 'maxlength="80"' },
      { key: 'destination', label: 'To city', required: true, attrs: 'maxlength="80"' },
      { key: 'originStation', label: 'Departure station', required: true, attrs: 'maxlength="120"' },
      { key: 'destinationStation', label: 'Arrival station', required: true, attrs: 'maxlength="120"' },
      { key: 'distanceKm', label: 'Distance (km)', type: 'number', required: true, attrs: 'min="1" max="3000"' },
      { key: 'durationMinutes', label: 'Duration (minutes)', type: 'number', required: true, attrs: 'min="10" max="2880"' },
      { key: 'fromPrice', label: 'From price (₫)', type: 'number', required: true, attrs: 'min="10000" max="10000000" step="1000"' },
      { key: 'popular', label: 'Show as a popular route', type: 'checkbox' },
      { key: 'originLat', label: 'Departure latitude (optional)', type: 'number', attrs: 'min="-90" max="90" step="any"' },
      { key: 'originLng', label: 'Departure longitude (optional)', type: 'number', attrs: 'min="-180" max="180" step="any"' },
      { key: 'destinationLat', label: 'Arrival latitude (optional)', type: 'number', attrs: 'min="-90" max="90" step="any"' },
      { key: 'destinationLng', label: 'Arrival longitude (optional)', type: 'number', attrs: 'min="-180" max="180" step="any"' }
    ]
  },

  promos: {
    label: 'Promo codes', icon: 'tag', path: '/manage/promo-codes', sort: 'code,asc', add: 'New promo code',
    filters: [searchFilter('Code or description'), ACTIVE_FILTER],
    columns: [
      ['Code', p => `<b data-no-i18n>${escapeHtml(p.code)}</b>${mgSmall(p.description)}`],
      ['Discount', p => `${p.discountPercent}%`],
      ['Valid', p => (p.validFrom || p.validTo ? `${mgDay(p.validFrom)} – ${mgDay(p.validTo)}` : 'Always')],
      ['Used', p => `${p.usedCount} / ${p.usageLimit ?? '∞'}`],
      ['Minimum fare', p => mgMoney(p.minFare)],
      ['Status', p => mgActiveBadge(p.active)]
    ],
    actions: p => crudActions(p, p.active),
    remove: { title: () => 'Remove this promo code?', text: p => `${p.code} can be restored later.`, yes: 'Yes, remove', no: 'Keep it' },
    fields: [
      { key: 'code', label: 'Code', required: true, attrs: 'maxlength="30" pattern="[A-Za-z0-9]{3,30}"', hint: '3–30 letters or digits' },
      { key: 'description', label: 'Description', required: true, attrs: 'maxlength="200"' },
      { key: 'discountPercent', label: 'Discount (%)', type: 'number', required: true, attrs: 'min="1" max="100"' },
      { key: 'validFrom', label: 'Valid from (optional)', type: 'date' },
      { key: 'validTo', label: 'Valid until (optional)', type: 'date' },
      { key: 'usageLimit', label: 'Usage limit (optional)', type: 'number', attrs: 'min="1"' },
      { key: 'minFare', label: 'Minimum fare (optional)', type: 'number', attrs: 'min="0" step="1000"' }
    ]
  },

  users: {
    label: 'Users', icon: 'user', path: '/admin/users', sort: 'createdAt,desc', add: 'New user', adminOnly: true,
    idOf: r => r.user.id,
    filters: [
      searchFilter('Name, email or phone'),
      { key: 'role', type: 'select', label: 'Role', options: [['', 'Any role'], ...ROLE_OPTIONS] },
      { key: 'status', type: 'select', label: 'Status', options: [['', 'Any status'], ['ACTIVE', 'Active'], ['PENDING_VERIFICATION', 'Unverified'], ['DEACTIVATED', 'Deactivated']] }
    ],
    columns: [
      ['User', r => `<b data-no-i18n>${escapeHtml(r.user.fullName)}</b>${mgSmall(r.user.email)}`],
      ['Phone', r => mgData(r.user.phone)],
      ['Role', r => mgBadge(ROLE_LABELS[r.user.role] || r.user.role, 'navy')],
      ['Status', r => mgBadge(...(USER_STATUS[r.user.status] || [r.user.status, 'gray']))],
      ['Last login', r => mgWhen(r.user.lastLoginAt)]
    ],
    // Không tự đổi vai trò / khóa tài khoản của chính mình (backend cũng chặn)
    actions: r => (r.user.email === state.authUser.email ? '' : [
      mgButton('Change role', `mgOpenForm(${r.user.id})`),
      r.user.status === 'DEACTIVATED'
        ? mgButton('Reactivate', `mgPost(${r.user.id}, 'reactivate', 'Account reactivated.')`)
        : mgButton('Deactivate', `mgAskRemove(${r.user.id})`, 'danger')
    ].join('')),
    remove: {
      title: () => 'Deactivate this account?', text: r => `${r.user.email} will be logged out and can't log in.`,
      yes: 'Yes, deactivate', no: 'Keep it', method: 'POST', suffix: '/deactivate', done: () => 'Account deactivated.'
    },
    fields: [
      { key: 'fullName', label: 'Full name', required: true, attrs: 'maxlength="100"' },
      { key: 'email', label: 'Email address', type: 'email', required: true, attrs: 'maxlength="150" autocomplete="off"' },
      { key: 'password', label: 'Password', type: 'password', required: true, attrs: 'autocomplete="new-password"',
        hint: 'At least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol.' },
      { key: 'phone', label: 'Phone number (optional)', type: 'tel' },
      { key: 'role', label: 'Role', type: 'select', options: ROLE_OPTIONS, required: true }
    ],
    // Sửa một user chỉ là đổi vai trò
    editFields: [{ key: 'role', label: 'Role', type: 'select', options: ROLE_OPTIONS, required: true }],
    editRequest: (id, body) => [`/admin/users/${id}/role`, { method: 'PATCH', body }],
    toForm: r => ({ role: r.user.role })
  },

  audit: {
    label: 'Audit log', icon: 'clock', path: '/admin/audit-logs', sort: 'createdAt,desc', adminOnly: true,
    filters: [
      { key: 'entityType', type: 'select', label: 'Record', options: [['', 'Any record'], ['Trip', 'Trip'], ['Coach', 'Coach'], ['Route', 'Route'], ['Operator', 'Operator'], ['PromoCode', 'Promo code'], ['User', 'User']] },
      { key: 'action', type: 'select', label: 'Action', options: [['', 'Any action'], ...['CREATE', 'UPDATE', 'DELETE', 'RESTORE', 'CANCEL', 'ROLE_CHANGE', 'DEACTIVATE', 'REACTIVATE'].map(a => [a, a])] },
      dateFilter('from', 'From date'),
      dateFilter('to', 'To date')
    ],
    columns: [
      ['When', a => mgWhen(a.createdAt)],
      ['Who', a => mgData(a.actor)],
      ['Action', a => mgBadge(a.action, a.action === 'DELETE' || a.action === 'CANCEL' || a.action === 'DEACTIVATE' ? 'red' : 'navy')],
      ['Record', a => mgData(`${a.entityType} #${a.entityId}`)],
      ['Details', a => mgData(a.details)]
    ]
  }
};

/* ---------- Trạng thái & tải dữ liệu ---------- */
function newManageState(tab = 'trips') {
  const def = MANAGE_TABS[tab];
  return {
    tab, page: 1,
    filters: def.defaults ? def.defaults() : {},
    result: null, loading: true, error: '',
    options: {},   // danh sách cho ô chọn: routes, coaches, operators
    form: null,    // form thêm / sửa đang mở
    confirm: null  // hộp xác nhận xóa / hủy đang mở
  };
}

// Lấy hết mọi trang của một danh sách (dùng cho ô chọn)
async function fetchAll(path, params = {}) {
  const all = [];
  for (let page = 1; ; page++) {
    const query = new URLSearchParams({ ...params, page, size: 100 });
    const data = await authRequest(`${path}?${query}`);
    all.push(...data.content);
    if (page >= data.totalPages) return all;
  }
}

const OPTION_SOURCES = {
  routes: async () => (await fetchAll('/manage/routes', { sort: 'origin,asc' })).map(r => ({
    value: r.id, label: `${r.origin} → ${r.destination} (${r.originStation} → ${r.destinationStation})`, usable: r.active, duration: r.durationMinutes, price: Number(r.fromPrice)
  })),
  coaches: async () => (await fetchAll('/manage/coaches', { sort: 'plateNumber,asc' })).map(c => ({
    value: c.id, label: `${c.plateNumber} · ${c.operatorName} · ${(COACH_TYPE_OPTIONS.find(o => o[0] === c.type) || [0, c.type])[1]}`, usable: c.status === 'ACTIVE'
  })),
  operators: async () => (await fetchAll('/manage/operators', { sort: 'name,asc' })).map(o => ({
    value: o.id, label: o.name, usable: o.active
  }))
};

async function loadOptions(m, fields) {
  const names = [...new Set(fields.map(f => f.options).filter(o => typeof o === 'string'))];
  await Promise.all(names.map(async name => { m.options[name] = await OPTION_SOURCES[name](); }));
}

let manageSeq = 0;
async function loadManage() {
  const m = state.manage;
  if (!m || !isStaff()) return;
  const seq = ++manageSeq;
  const def = MANAGE_TABS[m.tab];
  m.loading = true;
  m.error = '';
  render();
  try {
    const query = new URLSearchParams({ page: m.page, size: 20, sort: def.sort });
    Object.entries(m.filters).forEach(([k, v]) => { if (v !== '' && v !== undefined) query.set(k, v); });
    const [result] = await Promise.all([authRequest(`${def.path}?${query}`), loadOptions(m, def.filters)]);
    if (seq !== manageSeq) return;
    m.result = result;
  } catch (e) {
    if (seq !== manageSeq) return;
    m.result = null;
    m.error = errorText(e);
  }
  m.loading = false;
  if (state.screen === 'manage') render();
}

function mgOpenTab(tab) {
  state.manage = newManageState(tab);
  loadManage();
}

function mgApplyFilters(event) {
  if (event) event.preventDefault();
  state.manage.page = 1;
  loadManage();
}

function mgPage(delta) {
  state.manage.page += delta;
  loadManage();
}

const mgRow = (id) => {
  const def = MANAGE_TABS[state.manage.tab];
  return state.manage.result.content.find(r => (def.idOf ? def.idOf(r) : r.id) === id);
};

/* ---------- Form thêm / sửa ---------- */
async function mgOpenForm(id = null) {
  const m = state.manage;
  const def = MANAGE_TABS[m.tab];
  const row = id === null ? null : mgRow(id);
  const fields = id !== null && def.editFields ? def.editFields : def.fields;

  const values = {};
  fields.forEach(f => {
    values[f.key] = f.value ?? (f.type === 'checkbox' ? false : '');
    // ô chọn bắt buộc với danh sách cố định: chọn sẵn mục đầu tiên
    if (f.required && Array.isArray(f.options)) values[f.key] = f.options[0][0];
  });
  if (row) {
    const source = def.toForm ? def.toForm(row) : row;
    fields.forEach(f => { values[f.key] = source[f.key] ?? (f.type === 'checkbox' ? false : ''); });
  }

  const form = { id, fields, values, loading: true, saving: false, error: '' };
  m.form = form;
  render();
  try {
    await loadOptions(m, fields);
  } catch (e) {
    form.error = errorText(e);
  }
  form.loading = false;
  if (m.form === form) render();
}

function mgCloseForm() {
  state.manage.form = null;
  render();
}

// Ghi giá trị đang gõ; với chuyến đi thì tự điền giờ đến và giá theo tuyến.
function mgInput(key, value) {
  const m = state.manage;
  const values = m.form.values;
  values[key] = value;
  if (m.tab !== 'trips' || (key !== 'routeId' && key !== 'departureTime')) return;

  const route = (m.options.routes || []).find(r => String(r.value) === String(values.routeId));
  if (!route) return;
  if (values.departureTime) {
    const arrival = new Date(values.departureTime);
    arrival.setMinutes(arrival.getMinutes() + route.duration);
    values.arrivalTime = `${isoOf(arrival)}T${String(arrival.getHours()).padStart(2, '0')}:${String(arrival.getMinutes()).padStart(2, '0')}`;
    const el = document.getElementById('mg-f-arrivalTime');
    if (el) el.value = values.arrivalTime;
  }
  if (key === 'routeId') {
    values.price = route.price;
    const el = document.getElementById('mg-f-price');
    if (el) el.value = values.price;
  }
}

function mgRequestBody(form) {
  const body = {};
  form.fields.forEach(f => {
    let v = form.values[f.key];
    if (f.type === 'checkbox') { body[f.key] = !!v; return; }
    if (typeof v === 'string') v = f.type === 'password' ? v : v.trim();
    body[f.key] = v === '' ? null : (f.type === 'number' || f.number ? Number(v) : v);
  });
  return body;
}

async function mgSave(event) {
  event.preventDefault();
  const m = state.manage;
  const def = MANAGE_TABS[m.tab];
  const form = m.form;
  if (form.saving) return;
  form.saving = true;
  form.error = '';
  render();
  try {
    const body = mgRequestBody(form);
    const [path, options] = form.id === null
      ? [def.path, { method: 'POST', body }]
      : def.editRequest ? def.editRequest(form.id, body) : [`${def.path}/${form.id}`, { method: 'PUT', body }];
    await authRequest(path, options);
    m.form = null;
    showToast('Saved.', 'success');
    loadManage();
  } catch (e) {
    form.saving = false;
    form.error = errorText(e);
    render();
  }
}

/* ---------- Xóa / hủy / khôi phục ---------- */
function mgAskRemove(id) {
  state.manage.confirm = { id, row: mgRow(id), reason: '' };
  render();
}

function mgCloseConfirm() {
  state.manage.confirm = null;
  render();
}

async function mgRemove() {
  const m = state.manage;
  const def = MANAGE_TABS[m.tab];
  const { id, reason } = m.confirm;
  m.confirm = null;
  render();
  try {
    const query = def.remove.reason && reason.trim() ? `?${new URLSearchParams({ reason: reason.trim() })}` : '';
    const res = await authRequest(`${def.path}/${id}${def.remove.suffix || ''}${query}`, { method: def.remove.method || 'DELETE' });
    showToast(def.remove.done ? def.remove.done(res) : 'Removed.', 'success');
  } catch (e) {
    showToast(errorText(e), 'error');
  }
  loadManage();
}

async function mgPost(id, action, message) {
  try {
    await authRequest(`${MANAGE_TABS[state.manage.tab].path}/${id}/${action}`, { method: 'POST' });
    showToast(message, 'success');
  } catch (e) {
    showToast(errorText(e), 'error');
  }
  loadManage();
}

const mgRestore = (id) => mgPost(id, 'restore', 'Restored.');

/* ---------- Vẽ màn hình ---------- */
function renderMgFilter(m, f) {
  const value = m.filters[f.key] ?? '';
  const bind = `state.manage.filters.${f.key}=this.value`;
  if (f.type === 'select') {
    const options = typeof f.options === 'string'
      ? [['', f.all], ...(m.options[f.options] || []).map(o => [o.value, o.label])]
      : f.options;
    return `<label class="field"><span>${f.label}</span>
      <select class="input" onchange="${bind}; mgApplyFilters();">
        ${options.map(([v, label]) => `<option value="${escapeHtml(String(v))}" ${String(v) === String(value) ? 'selected' : ''}>${escapeHtml(label)}</option>`).join('')}
      </select></label>`;
  }
  return `<label class="field"><span>${f.label}</span>
    <input class="input" type="${f.type}" value="${escapeHtml(String(value))}" placeholder="${f.placeholder || ''}"
           oninput="${bind}" ${f.type === 'date' ? `onchange="${bind}; mgApplyFilters();"` : ''}/></label>`;
}

function renderMgField(m, form, f) {
  const value = form.values[f.key] ?? '';
  const id = `mg-f-${f.key}`;
  const common = `id="${id}" ${f.required ? 'required' : ''} ${f.attrs || ''}`;

  if (f.type === 'checkbox') {
    return `<label class="field field-check"><input type="checkbox" id="${id}" ${value ? 'checked' : ''} onchange="mgInput('${f.key}', this.checked)"/> <span>${f.label}</span></label>`;
  }

  let control;
  if (f.type === 'select') {
    let options = f.options;
    if (typeof options === 'string') {
      // chỉ cho chọn mục đang hoạt động, cộng mục đang dùng
      const items = (m.options[options] || []).filter(o => o.usable || String(o.value) === String(value));
      options = [['', 'Choose…'], ...items.map(o => [o.value, o.label])];
    } else if (value && !options.some(o => String(o[0]) === String(value))) {
      options = [...options, [value, value]];
    }
    control = `<select class="input" ${common} onchange="mgInput('${f.key}', this.value)">
      ${options.map(([v, label]) => `<option value="${escapeHtml(String(v))}" ${String(v) === String(value) ? 'selected' : ''}>${escapeHtml(label)}</option>`).join('')}
    </select>`;
  } else {
    control = `<input class="input" type="${f.type || 'text'}" ${common} value="${escapeHtml(String(value))}" oninput="mgInput('${f.key}', this.value)"/>`;
  }

  return `<label class="field"><span>${f.label}</span>${control}${f.hint ? `<small>${f.hint}</small>` : ''}</label>`;
}

function renderMgForm(m, def) {
  const form = m.form;
  if (!form) return '';
  const title = form.id === null ? def.add : form.fields === def.editFields ? 'Change role' : `${def.label} — edit`;
  return `
    <div class="modal-backdrop">
      <div class="modal-box mg-modal" role="dialog" aria-modal="true">
        <div class="mg-modal-head">
          <h3>${title}</h3>
          <button type="button" class="mg-x" aria-label="Close" onclick="mgCloseForm()">${icon('x', 16)}</button>
        </div>
        ${form.loading ? '<p>Loading…</p>' : `
          <form onsubmit="mgSave(event)">
            <div class="mg-fields">${form.fields.map(f => renderMgField(m, form, f)).join('')}</div>
            ${form.error ? `<p class="form-error" role="alert">${escapeHtml(form.error)}</p>` : ''}
            <div class="mg-modal-actions">
              <button type="button" class="btn btn-outline" onclick="mgCloseForm()">Close</button>
              <button type="submit" class="btn btn-primary" ${form.saving ? 'disabled' : ''}>${form.saving ? 'Please wait…' : 'Save'}</button>
            </div>
          </form>
        `}
      </div>
    </div>
  `;
}

function renderMgConfirm(m, def) {
  if (!m.confirm) return '';
  const c = def.remove;
  const row = m.confirm.row;
  return `
    <div class="modal-backdrop" onclick="mgCloseConfirm()">
      <div class="modal-box mg-modal mg-modal--small" role="alertdialog" aria-modal="true" onclick="event.stopPropagation()">
        <h3>${escapeHtml(c.title(row))}</h3>
        <p>${escapeHtml(c.text(row))}</p>
        ${c.reason ? `<label class="field"><span>Reason (optional)</span><input class="input" maxlength="200" value="${escapeHtml(m.confirm.reason)}" oninput="state.manage.confirm.reason=this.value"/></label>` : ''}
        <div class="mg-modal-actions">
          <button type="button" class="btn btn-outline" onclick="mgCloseConfirm()">${c.no}</button>
          <button type="button" class="btn btn-danger" onclick="mgRemove()">${c.yes}</button>
        </div>
      </div>
    </div>
  `;
}

function renderMgTable(m, def) {
  if (m.loading) return '<div class="panel mg-note">Loading…</div>';
  if (m.error) return `<div class="panel mg-note form-error" role="alert">${escapeHtml(m.error)}</div>`;
  const page = m.result;
  if (!page.content.length) return '<div class="panel mg-note">Nothing found.</div>';
  return `
    <div class="panel mg-table-wrap">
      <table class="mg-table">
        <thead><tr>${def.columns.map(c => `<th>${c[0]}</th>`).join('')}${def.actions ? '<th></th>' : ''}</tr></thead>
        <tbody>
          ${page.content.map(row => `
            <tr>
              ${def.columns.map(c => `<td>${c[1](row)}</td>`).join('')}
              ${def.actions ? `<td class="mg-actions">${def.actions(row)}</td>` : ''}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <div class="mg-pager">
      <span>${page.from}–${page.to} of ${page.totalElements}</span>
      <button type="button" class="btn btn-sm btn-outline" ${page.page <= 1 ? 'disabled' : ''} onclick="mgPage(-1)">Previous</button>
      <button type="button" class="btn btn-sm btn-outline" ${page.page >= page.totalPages ? 'disabled' : ''} onclick="mgPage(1)">Next</button>
    </div>
  `;
}

function renderManageScreen() {
  if (!state.authUser) return renderSignInPrompt('Management');
  if (!isStaff()) {
    return `<div class="container-md acct-wrap"><div class="panel acct-empty"><h1>Management</h1><p>Your account doesn't have access to this page.</p></div></div>`;
  }
  const m = state.manage || newManageState();
  const def = MANAGE_TABS[m.tab];
  const tabs = Object.entries(MANAGE_TABS).filter(([, t]) => !t.adminOnly || isAdmin());

  return `
    <div class="container mg-wrap">
      <div class="mg-head">
        <h1>Management</h1>
        ${def.add ? `<button type="button" class="btn btn-primary" onclick="mgOpenForm()">${icon('plus', 15)} ${def.add}</button>` : ''}
      </div>
      <div class="mg-tabs" role="tablist">
        ${tabs.map(([key, t]) => `<button type="button" role="tab" aria-selected="${key === m.tab}" class="${key === m.tab ? 'active' : ''}" onclick="mgOpenTab('${key}')">${icon(t.icon, 14)} ${t.label}</button>`).join('')}
      </div>
      <form class="panel mg-filters" onsubmit="mgApplyFilters(event)">
        ${def.filters.map(f => renderMgFilter(m, f)).join('')}
        <button type="submit" class="btn btn-navy">${icon('search', 14)} Search</button>
      </form>
      ${renderMgTable(m, def)}
    </div>
    ${renderMgForm(m, def)}
    ${renderMgConfirm(m, def)}
  `;
}
