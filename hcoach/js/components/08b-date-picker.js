/* =========================================================================
 * 8b. LỊCH CHỌN NGÀY (thay cho <input type="date"> của trình duyệt)
 * - field: 'date' (ngày đi)
 * - Ngày lưu dạng 'YYYY-MM-DD' trong state.query như trước
 * ========================================================================= */
const CAL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CAL_WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function isoOf(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function parseIso(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, m - 1, d);
}
function todayIso() { return isoOf(new Date()); }
function addDaysIso(iso, n) { const d = parseIso(iso); d.setDate(d.getDate() + n); return isoOf(d); }

// "Sun, Dec 6" — ngắn gọn để vừa ô
function formatDateShort(iso) {
  if (!iso) return '';
  const d = parseIso(iso);
  return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]}, ${CAL_MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

function toggleDatePicker(field, e) {
  if (e) e.stopPropagation();
  state.openCityDropdown = null;
  if (state.openDatePicker === field) {
    state.openDatePicker = null;
  } else {
    state.openDatePicker = field;
    const base = parseIso(state.query[field] || state.query.date || todayIso());
    state.calView = { y: base.getFullYear(), m: base.getMonth() };
  }
  render();
}

function calNav(delta, e) {
  if (e) e.stopPropagation();
  const now = new Date();
  let { y, m } = state.calView;
  m += delta;
  if (m < 0) { m = 11; y--; }
  if (m > 11) { m = 0; y++; }
  if (y < now.getFullYear() || (y === now.getFullYear() && m < now.getMonth())) return; // không lùi về tháng đã qua
  state.calView = { y, m };
  render();
}

function pickDate(field, iso, e) {
  if (e) e.stopPropagation();
  state.query[field] = iso;
  state.openDatePicker = null;
  render();
}

function renderDateField(field, label) {
  const val = state.query[field];
  const isOpen = state.openDatePicker === field;
  return `
    <div class="date-picker ${isOpen ? 'open' : ''}">
      <label class="field-label-muted">${label}</label>
      <button type="button" class="search-box-btn date-btn ${val ? '' : 'empty'}" onclick="toggleDatePicker('${field}', event)" title="${val ? formatDateEN(val) : ''}">
        <span class="flex items-center gap-2" style="min-width:0;">
          <span class="date-btn-ic">${icon('calendar', 15)}</span>
          <span class="search-box-val">${val ? formatDateShort(val) : 'Add date'}</span>
        </span>
        <span class="search-box-chev">${icon('chevronDown', 14)}</span>
      </button>
      ${isOpen ? renderCalendar(field) : ''}
    </div>
  `;
}

function renderCalendar(field) {
  const { y, m } = state.calView;
  const today = todayIso();
  const selected = state.query[field];
  const now = new Date();
  const atFirstMonth = y === now.getFullYear() && m === now.getMonth();

  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7;            // tuần bắt đầu từ thứ Hai
  const daysIn = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<span class="cal-cell cal-blank"></span>');
  for (let d = 1; d <= daysIn; d++) {
    const iso = isoOf(new Date(y, m, d));
    const dow = (lead + d - 1) % 7;
    const cls = ['cal-cell', 'cal-day'];
    if (iso < today) cls.push('off');
    if (iso === today) cls.push('today');
    if (dow >= 5) cls.push('wkend');
    if (iso === selected) cls.push('sel');
    cells.push(iso < today
      ? `<span class="${cls.join(' ')}">${d}</span>`
      : `<button type="button" class="${cls.join(' ')}" onclick="pickDate('${field}', '${iso}', event)">${d}</button>`);
  }

  return `
    <div class="date-pop" onclick="event.stopPropagation()">
      <div class="cal-head">
        <button type="button" class="cal-nav" ${atFirstMonth ? 'disabled' : ''} onclick="calNav(-1, event)" aria-label="Previous month">${icon('arrowLeft', 15)}</button>
        <div class="cal-title"><b>${CAL_MONTHS[m]}</b> ${y}</div>
        <button type="button" class="cal-nav" onclick="calNav(1, event)" aria-label="Next month">${icon('arrowRight', 15)}</button>
      </div>
      <div class="cal-week">${CAL_WEEKDAYS.map((w, i) => `<span class="${i >= 5 ? 'wkend' : ''}">${w}</span>`).join('')}</div>
      <div class="cal-grid">${cells.join('')}</div>
      <div class="cal-foot">
        <button type="button" class="cal-quick" onclick="pickDate('date', '${today}', event)">Today</button>
        <button type="button" class="cal-quick" onclick="pickDate('date', '${addDaysIso(today, 1)}', event)">Tomorrow</button>
        <span class="cal-hint">Pick your travel day</span>
      </div>
    </div>
  `;
}
