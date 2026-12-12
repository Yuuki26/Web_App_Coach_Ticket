/* =========================================================================
 * 12. SCREEN 4: PASSENGER DETAILS
 * Form 2 cột: bên trái thông tin hành khách + mã giảm giá, bên phải tóm tắt
 * (dùng lại kiểu .sum-card của trang chọn ghế). Ô nhập hiện dấu ✓ khi hợp lệ.
 * ========================================================================= */
const PAX_RULES = {
  name:  (v) => v.trim().length >= 2,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  phone: (v) => v.replace(/\D/g, '').length >= 9
};

function isPassengerValid() {
  const p = state.passenger;
  return PAX_RULES.name(p.name) && PAX_RULES.email(p.email) && PAX_RULES.phone(p.phone);
}

function syncPassengerBtn() {
  const ok = isPassengerValid();
  document.querySelectorAll('.js-pax-next').forEach(b => { b.disabled = !ok; });
}

// Cập nhật ô nhập ngay khi gõ (không render lại để giữ con trỏ)
function onPaxInput(el, key) {
  state.passenger[key] = el.value;
  const wrap = el.closest('.pax-field');
  if (wrap) {
    const ok = PAX_RULES[key](el.value);
    wrap.classList.toggle('ok', ok);
    wrap.classList.toggle('filled', el.value.trim().length > 0);
  }
  syncPassengerBtn();
}

function usePromo(code) {
  state.passenger.promo = code;
  applyPromo();
}

function renderPaxField(key, label, type, ic, placeholder) {
  const val = state.passenger[key] || '';
  const ok = PAX_RULES[key](val);
  return `
    <label class="pax-field ${ok ? 'ok' : ''} ${val.trim() ? 'filled' : ''}">
      <span class="pax-label">${label}</span>
      <span class="pxf-box">
        <span class="pax-ic">${icon(ic, 15)}</span>
        <input type="${type}" placeholder="${placeholder}" value="${escapeHtml(val)}" oninput="onPaxInput(this, '${key}')" autocomplete="${key === 'name' ? 'name' : key === 'email' ? 'email' : 'tel'}"/>
        <span class="pax-ok" aria-hidden="true">${icon('check', 12)}</span>
      </span>
    </label>
  `;
}

function renderPassengerScreen() {
  const trip = state.selectedTrip;
  if (!trip) return '';
  const count = state.selectedSeats.length;
  const extra = legroomSeats();
  const { base: subtotal, discount } = calcTotals(); // base đã gồm phụ thu ghế rộng chân
  const valid = isPassengerValid();
  const promo = state.appliedPromo ? (PROMO_CODES[state.appliedPromo] || { label: 'Discount applied' }) : null;

  return `
    <div class="seat-topbar">
      <div class="container flex items-center gap-4">
        <button type="button" class="sr-back seat-back" onclick="navigate('seats')" title="Back to seats">${icon('arrowLeft', 18)}</button>
        ${renderStepper(1)}
      </div>
    </div>

    <div class="container seat-layout pax-layout" style="--op:${trip.color};">
      <div class="pxf-col">
        <section class="seat-card">
          <div class="seat-card-head">
            <span class="seat-card-glow" aria-hidden="true"></span>
            <div>
              <span class="seat-eyebrow">${icon('user', 12)} Step 2 of 4</span>
              <h2>Who's travelling?</h2>
              <p>Keep this email: you need it with your booking code to find or cancel the ticket.</p>
            </div>
          </div>
          <div class="pax-form">
            <div class="pax-grid">
              <div class="pax-span">${renderPaxField('name', 'Full name', 'text', 'user', 'e.g. Minh Anh Nguyen')}</div>
              ${renderPaxField('email', 'Email address', 'email', 'mail', 'minhanh@example.com')}
              ${renderPaxField('phone', 'Phone number (+84)', 'tel', 'phone', '+84 912 345 678')}
            </div>
            <div class="pax-trust">
              <span>${icon('lock', 13)} Secure checkout</span>
              <span>${icon('qr', 13)} Instant QR e-ticket</span>
              <span>${icon('shield', 13)} Cancel before departure</span>
            </div>
          </div>
        </section>

        <section class="promo2 ${promo ? 'applied' : ''}">
          <div class="promo2-head">
            <span class="promo2-ic">${icon('tag', 18)}</span>
            <div>
              <h3>Have a promo code?</h3>
              <p>Pick one of today's deals or type your own code.</p>
            </div>
          </div>
          ${promo ? `
            <div class="promo2-ok">
              <span class="promo2-ok-ic">${icon('checkCircle', 18)}</span>
              <div>
                <b>${state.appliedPromo} applied</b>
                <small>${promo.label}${discount ? ` · You save ${formatVND(discount)}` : ''}</small>
              </div>
              <button type="button" onclick="removePromo()">${icon('x', 13)} Remove</button>
            </div>
          ` : `
            <div class="promo2-row">
              <div class="promo2-input">
                ${icon('tag', 14)}
                <input type="text" placeholder="Enter code" value="${escapeHtml(state.passenger.promo)}" oninput="state.passenger.promo=this.value.toUpperCase(); this.value=this.value.toUpperCase();" onkeydown="if(event.key==='Enter') applyPromo()"/>
              </div>
              <button type="button" class="promo2-apply" onclick="applyPromo()">Apply</button>
            </div>
            <div class="promo2-quick">
              ${Object.keys(PROMO_CODES).map(code => `<button type="button" onclick="usePromo('${code}')">${icon('zap', 11)} ${code}</button>`).join('')}
            </div>
          `}
        </section>

        <div class="pax-actions">
          <button type="button" class="pax-back" onclick="navigate('seats')">${icon('arrowLeft', 15)} Back</button>
          <button type="button" class="sum-go js-pax-next" ${!valid ? 'disabled' : ''} onclick="navigate('payment')">
            Continue to payment ${icon('arrowRight', 16)}
          </button>
        </div>
      </div>

      <div class="seat-summary-col">
        <div class="sum-card">
          <div class="sum-head">
            <span class="sum-avatar">${trip.initials}</span>
            <div style="min-width:0;">
              <small>Trip summary</small>
              <b class="truncate">${escapeHtml(trip.operator)}</b>
            </div>
            <span class="sum-type">${trip.busType}</span>
          </div>
          <div class="sum-body">
            <div class="pax-date">${icon('calendar', 13)} ${formatDateEN(state.query.date)}</div>
            <div class="sum-route">
              <div><b>${trip.departureTime}</b><small>${escapeHtml(state.query.from)}</small></div>
              <div class="sum-route-line"><span>${trip.duration}</span></div>
              <div class="sum-route-end"><b>${trip.arrivalTime}</b><small>${escapeHtml(state.query.to)}</small></div>
            </div>
            <div class="sum-seats">
              <div class="sum-seats-h">Seats <span>${count}</span></div>
              <div class="sum-chips">${state.selectedSeats.map(c => `<span class="sum-chip sum-chip--static">${c}</span>`).join('')}</div>
            </div>
            <div class="sum-line"><span>${formatVND(trip.price)} × ${count} seat${count > 1 ? 's' : ''}</span><b>${formatVND(trip.price * count)}</b></div>
            ${extra ? `<div class="sum-line"><span>Extra legroom × ${extra}</span><b>${formatVND(subtotal - trip.price * count)}</b></div>` : ''}
            ${discount ? `<div class="sum-line pax-disc"><span>${icon('tag', 12)} Promo ${state.appliedPromo}</span><b>− ${formatVND(discount)}</b></div>` : ''}
            <div class="sum-total">
              <span>Subtotal</span>
              <b>${formatVND(subtotal - discount)}</b>
            </div>
            <p class="pax-tax">Taxes &amp; fees are shown on the next step.</p>
          </div>
        </div>
      </div>
    </div>
  `;
}
