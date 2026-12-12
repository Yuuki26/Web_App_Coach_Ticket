/* =========================================================================
 * 5b. ĐA NGÔN NGỮ (English / Tiếng Việt)
 * -------------------------------------------------------------------------
 * Cách hoạt động: giao diện vẫn được viết bằng tiếng Anh trong các file JS.
 * Khi người dùng chọn Tiếng Việt, sau mỗi lần vẽ lại (và mỗi khi có phần tử
 * mới xuất hiện — toast, đồng hồ đếm ngược, danh sách lọc…) chữ được thay
 * bằng bản dịch trong js/data/04-vi-translations.js. Không cần sửa từng màn hình.
 * Lựa chọn được lưu trong trình duyệt (localStorage) cho lần sau.
 * ========================================================================= */
const LANG_KEY = 'hcoach-lang';
state.lang = (() => { try { return localStorage.getItem(LANG_KEY) === 'vi' ? 'vi' : 'en'; } catch (e) { return 'en'; } })();
state.langModalOpen = false;

const VI_MONTHS_SHORT = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
const VI_MONTHS_LONG = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
const VI_DOW = { Sun: 'CN', Mon: 'T2', Tue: 'T3', Wed: 'T4', Thu: 'T5', Fri: 'T6', Sat: 'T7' };

const viCity = (s) => VI_CITIES[s] || s;
const viPlace = (s) => {
  s = s.trim();
  if (VI_CITIES[s]) return VI_CITIES[s];
  if (VI_STATIONS[s]) return VI_STATIONS[s];
  let m = s.match(/^(.+) Central Bus Station$/); if (m) return `Bến xe trung tâm ${viCity(m[1])}`;
  m = s.match(/^(.+) Bus Station$/); if (m) return `Bến xe ${viCity(m[1])}`;
  return s;
};
const seatWordVi = () => 'ghế';

// Mẫu dịch cho chuỗi có số, ngày, mã ghế…  [biểu thức, hàm trả về bản dịch]
const VI_PATTERNS = [
  [/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/, (m) => `${VI_DOW[m[1]]}, ${m[3]}/${VI_MONTHS_SHORT[m[2]]}/${m[4]}`],
  [/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})$/, (m) => `${VI_DOW[m[1]]}, ${m[3]}/${VI_MONTHS_SHORT[m[2]]}`],
  [/^Departing (.+)$/, (m) => `Khởi hành ${trCore(m[1])}`],
  [/^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/, (m) => `${m[1]}/${VI_MONTHS_SHORT[m[2]]}/${m[3]}`],
  [/^Last updated (\d{1,2}) (\w+) (\d{4})$/, (m) => `Cập nhật lần cuối ${m[1]}/${VI_MONTHS_LONG[m[2]] || m[2]}/${m[3]}`],
  [/^(\d+) passengers?$/, (m) => `${m[1]} hành khách`],
  [/^🔥 Only (\d+) seats left$/, (m) => `🔥 Chỉ còn ${m[1]} ghế`],
  [/^Only (\d+) seats left$/, (m) => `Chỉ còn ${m[1]} ghế`],
  [/^(\d+) seats left$/, (m) => `Còn ${m[1]} ghế`],
  [/^Only (\d+) codes left$/, (m) => `Chỉ còn ${m[1]} mã`],
  [/^(\d+) positions open right now$/, (m) => `${m[1]} vị trí đang mở`],
  [/^(\d+) results?$/, (m) => `${m[1]} kết quả`],
  [/^(\d+) min read$/, (m) => `${m[1]} phút đọc`],
  [/^(\d+) min$/, (m) => `${m[1]} phút`],
  [/^(\d+) seats? · (.+)$/, (m) => `${m[1]} ghế · ${m[2]}`],
  [/^(\d+) seats?$/, (m) => `${m[1]} ghế`],
  [/^(.+) × (\d+) seats?$/, (m) => `${trCore(m[1])} × ${m[2]} ghế`],
  [/^Base fare$/, () => 'Giá vé'],
  [/^(\d+)–(\d+) of (\d+)$/, (m) => `${m[1]}–${m[2]} trên ${m[3]}`],
  [/^Arrives (.+)$/, (m) => `Đến lúc ${m[1]}`],
  [/^Cancel trip #(\d+)\?$/, (m) => `Hủy chuyến #${m[1]}?`],
  [/^Every booking on this trip is cancelled too \((\d+) seat\(s\) sold\)\.$/, (m) => `Mọi vé của chuyến này cũng bị hủy (đã bán ${m[1]} ghế).`],
  [/^Trip cancelled\. (\d+) booking\(s\) cancelled\.$/, (m) => `Đã hủy chuyến và ${m[1]} vé.`],
  [/^(.+) can be restored later\.$/, (m) => `Có thể khôi phục ${m[1]} sau.`],
  [/^(.+) will be logged out and can't log in\.$/, (m) => `${m[1]} sẽ bị đăng xuất và không đăng nhập được.`],
  [/^(Trips|Operators|Coaches|Routes|Promo codes) — edit$/, (m) => `${trCore(m[1])} — sửa`],
  [/^Fare × (\d+) seats?$/, (m) => `Giá vé × ${m[1]} ghế`],
  [/^Extra legroom × (\d+)$/, (m) => `Ghế rộng chân × ${m[1]}`],
  [/^Booking (\S+) cancelled\.$/, (m) => `Đã hủy vé ${m[1]}.`],
  [/^Booking (\S+) found\.$/, (m) => `Đã tìm thấy vé ${m[1]}.`],
  [/^Promo (\S+) applied!$/, (m) => `Đã áp dụng mã ${m[1]}!`],
  [/^Step (\d) of (\d)( · (.+))?$/, (m) => `Bước ${m[1]}/${m[2]}${m[4] ? ' · ' + trCore(m[4]) : ''}`],
  [/^Pay (.+) securely$/, (m) => `Thanh toán an toàn ${m[1]}`],
  [/^Cancel booking (.+)\?$/, (m) => `Hủy vé ${m[1]}?`],
  [/^Remove seat (.+)$/, (m) => `Bỏ ghế ${m[1]}`],
  [/^Seat (U?\d+[A-D]) booked$/, (m) => `Ghế ${m[1]} đã có người`],
  [/^Seat (U?\d+[A-D])$/, (m) => `Ghế ${m[1]}`],
  [/^Seat (U?\d+[A-D]) · (.+)$/, (m) => `Ghế ${m[1]} · ${m[2].split(' · ').map(trCore).join(' · ')}`],
  [/^Seats? (U?\d+[A-D].*)$/, (m) => `Ghế ${m[1]}`],
  [/^Promo ([A-Z0-9]+)$/, (m) => `Mã ${m[1]}`],
  [/^([A-Z0-9]+) applied$/, (m) => `Đã áp dụng ${m[1]}`],
  [/^You save (.+)$/, (m) => `Bạn tiết kiệm ${m[1]}`],
  [/^No (\w+) trips$/, (m) => `Chưa có chuyến ${trCore(m[1])}`],
  [/^Pay with (.+)$/, (m) => `Thanh toán bằng ${trCore(m[1])}`],
  // Thông báo có biến
  [/^Searching (.+) → (.+?)…$/, (m) => `Đang tìm chuyến ${viCity(m[1])} → ${viCity(m[2])}…`],
  [/^Booking ID (.+) copied!$/, (m) => `Đã sao chép mã đặt vé ${m[1]}!`],
  [/^Copied (#[0-9A-Fa-f]+)$/, (m) => `Đã sao chép ${m[1]}`],
  [/^Booking (.+) cancelled\. Refund in 3–5 business days\.$/, (m) => `Đã hủy vé ${m[1]}. Hoàn tiền trong 3–5 ngày làm việc.`],
  [/^Copied promo code (.+)! Apply it at Passenger Details\.$/, (m) => `Đã sao chép mã ${m[1]}! Hãy nhập ở bước thông tin hành khách.`],
  [/^Payment successful! Booking ID (.+)$/, (m) => `Thanh toán thành công! Mã đặt vé ${m[1]}`],
  [/^Promo (.+) applied — (.+)!$/, (m) => `Đã áp dụng mã ${m[1]} — ${trCore(m[2])}!`],
  [/^Thanks for your interest in "(.+)"! Applications open soon\.$/, (m) => `Cảm ơn bạn quan tâm vị trí "${trCore(m[1])}"! Sắp mở nhận hồ sơ.`],
  [/^You can select up to (\d+) seats per booking\.$/, (m) => `Bạn có thể chọn tối đa ${m[1]} ghế mỗi lần đặt.`]
];

function trCore(s) {
  if (VI_DICT[s] !== undefined) return VI_DICT[s];
  const place = viPlace(s);
  if (place !== s) return place;
  for (const [re, fn] of VI_PATTERNS) {
    const m = s.match(re);
    if (m) return fn(m);
  }
  // Chuỗi ghép: "A · B" hoặc "Thành phố → Thành phố"
  if (s.includes(' · ')) { const parts = s.split(' · '); const out = parts.map(trCore); if (out.some((p, i) => p !== parts[i])) return out.join(' · '); }
  if (s.includes(' → ')) { const parts = s.split(' → '); const out = parts.map(p => viPlace(p)); if (out.some((p, i) => p !== parts[i])) return out.join(' → '); }
  return s;
}

function tr(text) {
  if (state.lang !== 'vi' || !text) return text;
  const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  const core = m[2].replace(/\s+/g, ' ');
  if (!core || !/[A-Za-z]/.test(core)) return text;
  const out = trCore(core);
  return out === core ? text : m[1] + out + m[3];
}

const I18N_ATTRS = ['placeholder', 'title', 'aria-label'];
function translateNode(root) {
  if (state.lang !== 'vi' || !root) return;
  if (root.nodeType === 3) {
    const p = root.parentElement;
    if (p && !p.closest('script,style,[data-no-i18n]')) { const v = tr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; }
    return;
  }
  if (root.nodeType !== 1 || root.closest('[data-no-i18n]')) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let n; while ((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(t => {
    const p = t.parentElement;
    if (!p || p.closest('script,style,[data-no-i18n]')) return;
    const v = tr(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v;
  });
  const els = [root, ...root.querySelectorAll('[placeholder],[title],[aria-label]')];
  els.forEach(el => I18N_ATTRS.forEach(a => {
    if (!el.hasAttribute || !el.hasAttribute(a) || el.closest('[data-no-i18n]')) return;
    const v = el.getAttribute(a); const t = tr(v); if (t !== v) el.setAttribute(a, t);
  }));
}

// Theo dõi phần tử mới (render, toast, đồng hồ, danh sách lọc…) để dịch ngay
const i18nObserver = new MutationObserver((muts) => {
  if (state.lang !== 'vi') return;
  muts.forEach(m => m.addedNodes.forEach(translateNode));
});
document.addEventListener('DOMContentLoaded', () => {
  ['app', 'toast-container'].forEach(id => {
    const el = document.getElementById(id);
    if (el) i18nObserver.observe(el, { childList: true, subtree: true });
  });
  applyLangMeta();
});

function applyLangMeta() {
  document.documentElement.lang = state.lang;
  document.title = state.lang === 'vi'
    ? 'H Coach Việt Nam — Đặt vé xe khách & Limousine liên tỉnh'
    : 'H Coach Vietnam — Intercity Bus & Limousine Ticket Booking';
}

function openLangModal(e) {
  if (e) e.stopPropagation();
  state.mobileMenuOpen = false;
  state.langModalOpen = true;
  render();
}

function setLang(lang) {
  state.lang = lang === 'vi' ? 'vi' : 'en';
  state.langModalOpen = false;
  try { localStorage.setItem(LANG_KEY, state.lang); } catch (e) {}
  applyLangMeta();
  render();
  showToast(state.lang === 'vi' ? 'Đã chuyển sang Tiếng Việt.' : 'Switched to English.', 'success');
}

// Nút ngôn ngữ trên header (ngoài cùng bên phải)
function renderLangButton(extraCls = '') {
  return `<button type="button" class="lang-btn ${extraCls}" onclick="openLangModal(event)" title="Language">
    ${icon('globe', 15)} <b>${state.lang === 'vi' ? 'VI' : 'EN'}</b> <span class="lang-btn-chev">${icon('chevronDown', 12)}</span>
  </button>`;
}

// Cửa sổ chọn ngôn ngữ (luôn hiện song ngữ để ai cũng đọc được)
function renderLangModal() {
  if (!state.langModalOpen) return '';
  const opts = [
    { id: 'en', flag: '🇬🇧', name: 'English', sub: 'English (VN) · VND (₫)', hello: 'Hello! Ready for your next trip?' },
    { id: 'vi', flag: '🇻🇳', name: 'Tiếng Việt', sub: 'Tiếng Việt · VND (₫)', hello: 'Xin chào! Sẵn sàng cho chuyến đi tiếp theo?' }
  ];
  return `
    <div class="modal-backdrop" onclick="state.langModalOpen=false; render();">
      <div class="modal-box lang-modal" onclick="event.stopPropagation()" data-no-i18n>
        <div class="lang-head">
          <span class="lang-head-glow" aria-hidden="true"></span>
          <button type="button" class="tmodal-x" onclick="state.langModalOpen=false; render();" aria-label="Close">${icon('x', 16)}</button>
          <span class="lang-head-ic">${icon('globe', 26)}</span>
          <h3>Choose your language <span>· Chọn ngôn ngữ</span></h3>
          <p>The whole site will switch instantly · Toàn bộ trang sẽ chuyển ngay lập tức</p>
        </div>
        <div class="lang-opts">
          ${opts.map(o => `
            <button type="button" class="lang-opt ${state.lang === o.id ? 'active' : ''}" onclick="setLang('${o.id}')">
              <span class="lang-flag">${o.flag}</span>
              <span class="lang-txt"><b>${o.name}</b><small>${o.sub}</small><em>“${o.hello}”</em></span>
              <span class="lang-check">${icon('check', 13)}</span>
            </button>
          `).join('')}
        </div>
        <p class="lang-note">${icon('wallet', 13)} Prices stay in VND (₫) · Giá vẫn hiển thị bằng VND (₫)</p>
      </div>
    </div>
  `;
}
