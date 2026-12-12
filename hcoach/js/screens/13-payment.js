/* =========================================================================
 * 13. SCREEN 5: PAYMENT
 * ========================================================================= */
function calcTotals() {
  const q = state.quote && state.quote.key === quoteKey() ? state.quote.data : null;
  if (q) {
    return { base: Number(q.fare), discount: Number(q.discount), tax: Number(q.tax), total: Number(q.total), ready: true };
  }
  // Chưa có giá từ backend: ước tính để hiển thị, nút thanh toán vẫn khóa.
  const price = state.selectedTrip ? state.selectedTrip.price : 0;
  const base = price * state.selectedSeats.length + legroomSeats() * (state.seatMap ? state.seatMap.surcharge : 0);
  const tax = Math.round(base * 0.08);
  return { base, discount: 0, tax, total: base + tax, ready: false };
}

// ---------- Thẻ minh hoạ: định dạng & cập nhật khi gõ (không render lại) ----------
function detectCardBrand(num) {
  const d = num.replace(/\D/g, '');
  if (d.startsWith('9704')) return 'NAPAS';
  if (d.startsWith('4')) return 'VISA';
  if (/^5[1-5]/.test(d) || /^2[2-7]/.test(d)) return 'MASTERCARD';
  return 'CARD';
}

function onCardInput(el, key) {
  let v = el.value;
  if (key === 'number') {
    v = v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  } else if (key === 'expiry') {
    const d = v.replace(/\D/g, '').slice(0, 4);
    v = d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
  } else if (key === 'cvv') {
    v = v.replace(/\D/g, '').slice(0, 4);
  } else if (key === 'name') {
    v = v.toUpperCase();
  }
  el.value = v;
  state.cardForm[key] = v;

  const card = document.querySelector('.ccard');
  if (!card) return;
  if (key === 'number') {
    const digits = v.replace(/\s/g, '');
    const shown = (digits + '•'.repeat(16 - digits.length)).replace(/(.{4})/g, '$1 ').trim();
    card.querySelector('.ccard-num').textContent = shown;
    card.querySelector('.ccard-brand').textContent = detectCardBrand(v);
  }
  if (key === 'name') card.querySelector('.ccard-name').textContent = v || 'YOUR NAME';
  if (key === 'expiry') card.querySelector('.ccard-exp').textContent = v || 'MM / YY';
  if (key === 'cvv') card.querySelector('.ccard-cvv').textContent = '•'.repeat(v.length) || '•••';
}

function flipCard(back) {
  const card = document.querySelector('.ccard');
  if (card) card.classList.toggle('flipped', back);
}

function renderPaymentScreen() {
  const trip = state.selectedTrip;
  if (!trip) return '';
  const { base, discount, tax, total, ready } = calcTotals();
  const count = state.selectedSeats.length;
  const methods = [
    { id: 'card', lbl: 'Credit / Debit card', sub: 'Visa, Mastercard, Napas', ic: 'creditCard', c1: '#4FA3F7', c2: '#123F9E' },
    { id: 'ewallet', lbl: 'MoMo / ZaloPay', sub: 'Instant 1-tap e-wallet', ic: 'wallet', c1: '#E879F9', c2: '#A21CAF' },
    { id: 'vietqr', lbl: 'VietQR Bank Transfer', sub: 'Scan with any VN bank app', ic: 'qr', c1: '#3EE0A8', c2: '#047857' },
    { id: 'digital', lbl: 'Apple Pay / Google Pay', sub: 'Touch ID or Face ID', ic: 'smartphone', c1: '#94A3B8', c2: '#1E293B' }
  ];
  const active = methods.find(x => x.id === state.paymentMethod) || methods[0];
  const cf = state.cardForm;
  const digits = cf.number.replace(/\s/g, '');
  const cardShown = (digits + '•'.repeat(Math.max(0, 16 - digits.length))).replace(/(.{4})/g, '$1 ').trim();

  const cardField = (key, label, ph, ic, extra = '') => `
    <label class="pax-field ${key === 'name' ? 'pax-span' : ''}">
      <span class="pax-label">${label}</span>
      <span class="pxf-box">
        <span class="pax-ic">${icon(ic, 15)}</span>
        <input type="${key === 'cvv' ? 'password' : 'text'}" inputmode="${key === 'name' ? 'text' : 'numeric'}" placeholder="${ph}" value="${escapeHtml(cf[key])}" oninput="onCardInput(this, '${key}')" ${extra}/>
      </span>
    </label>`;

  let panel = '';
  if (state.paymentMethod === 'card') {
    panel = `
      <div class="pay-card-wrap">
        <div class="ccard-scene">
          <div class="ccard">
            <div class="ccard-face ccard-front">
              <span class="ccard-shine" aria-hidden="true"></span>
              <div class="ccard-top"><span class="ccard-chip"></span><span class="ccard-brand">${detectCardBrand(cf.number)}</span></div>
              <div class="ccard-num">${cardShown}</div>
              <div class="ccard-bottom">
                <div><small>Card holder</small><span class="ccard-name">${escapeHtml(cf.name) || 'YOUR NAME'}</span></div>
                <div><small>Expires</small><span class="ccard-exp">${escapeHtml(cf.expiry) || 'MM / YY'}</span></div>
              </div>
            </div>
            <div class="ccard-face ccard-back">
              <span class="ccard-strip"></span>
              <div class="ccard-sign"><span>CVV</span><b class="ccard-cvv">${'•'.repeat(cf.cvv.length) || '•••'}</b></div>
              <p>Your CVV is never shown or stored on this card preview.</p>
            </div>
          </div>
        </div>
        <div class="pax-grid pay-fields">
          ${cardField('name', 'Cardholder name', 'MINH ANH NGUYEN', 'user', 'autocomplete="cc-name"')}
          <div class="pax-span">${cardField('number', 'Card number', '4242 4242 4242 4242', 'creditCard', 'autocomplete="cc-number" maxlength="19"')}</div>
          ${cardField('expiry', 'Expiry', 'MM / YY', 'calendar', 'autocomplete="cc-exp" maxlength="7"')}
          ${cardField('cvv', 'CVV', '•••', 'lock', 'autocomplete="cc-csc" maxlength="4" onfocus="flipCard(true)" onblur="flipCard(false)"')}
        </div>
      </div>`;
  } else if (state.paymentMethod === 'vietqr') {
    panel = `
      <div class="pay-qr">
        <div class="pay-qr-box">${renderQrSvg('VIETQR-' + total, 128)}<span class="appx-qr-scan" aria-hidden="true"></span></div>
        <div>
          <h4>Scan VietQR for instant bank transfer</h4>
          <p>Amount <b>${formatVND(total)}</b> · Supported by 40+ Vietnamese banks.</p>
          <ol class="pay-steps">
            <li><span>1</span> Open your banking app</li>
            <li><span>2</span> Choose “Scan QR” and point at the code</li>
            <li><span>3</span> Confirm the amount — your ticket arrives instantly</li>
          </ol>
        </div>
      </div>`;
  } else {
    panel = `
      <div class="pay-redirect" style="--c1:${active.c1};--c2:${active.c2};">
        <span class="pay-redirect-ic">${icon(active.ic, 26)}</span>
        <div>
          <h4>Pay with ${active.lbl}</h4>
          <p>Press the pay button below and confirm the payment of <b>${formatVND(total)}</b> in your ${state.paymentMethod === 'ewallet' ? 'e-wallet app' : 'device wallet'}.</p>
        </div>
      </div>`;
  }

  return `
    <div class="seat-topbar">
      <div class="container flex items-center gap-4">
        <button type="button" class="sr-back seat-back" onclick="navigate('passenger')" title="Back to details">${icon('arrowLeft', 18)}</button>
        ${renderStepper(2)}
      </div>
    </div>

    <div class="container seat-layout pax-layout" style="--op:${trip.color};">
      <div class="pxf-col">
        <section class="seat-card">
          <div class="seat-card-head">
            <span class="seat-card-glow" aria-hidden="true"></span>
            <div>
              <span class="seat-eyebrow">${icon('lock', 12)} Step 3 of 4 · Secure checkout</span>
              <h2>How would you like to pay?</h2>
              <p>Choose a payment method — your QR e-ticket is issued as soon as payment succeeds.</p>
            </div>
          </div>
          <div class="pax-form">
            <div class="pay-methods">
              ${methods.map(m => {
                const act = state.paymentMethod === m.id;
                return `
                  <button type="button" class="pay-m ${act ? 'active' : ''}" style="--c1:${m.c1};--c2:${m.c2};" onclick="state.paymentMethod='${m.id}'; render();">
                    <span class="pay-m-ic">${icon(m.ic, 18)}</span>
                    <span class="pay-m-txt"><b>${m.lbl}</b><small>${m.sub}</small></span>
                    <span class="pay-m-radio"></span>
                  </button>`;
              }).join('')}
            </div>
            <div class="pay-panel">${panel}</div>
          </div>
        </section>

        <button type="button" class="pay-agree ${state.agreedTerms ? 'on' : ''}" onclick="state.agreedTerms=!state.agreedTerms; render();" aria-pressed="${state.agreedTerms}">
          <span class="pay-switch"><i></i></span>
          <span>I agree to H Coach Vietnam's <b>Terms of Service</b> &amp; <b>Privacy Policy</b> and confirm the passenger details are accurate.</span>
        </button>

        <div>
          <button type="button" class="sum-go pay-go" ${!state.agreedTerms || state.isProcessingPayment || !ready ? 'disabled' : ''} onclick="processPayment()">
            ${state.isProcessingPayment ? `<span class="spinner"></span> Processing payment…` : `${icon('lock', 16)} Pay ${formatVND(total)} securely`}
          </button>
          <p class="pay-trust">${icon('shield', 12)} Demo payment: no money is taken and card details are not sent anywhere</p>
        </div>
      </div>

      <div class="seat-summary-col">
        <div class="sum-card">
          <div class="sum-head">
            <span class="sum-avatar">${trip.initials}</span>
            <div style="min-width:0;">
              <small>Price breakdown</small>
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
            <div class="sum-line"><span>Fare × ${count} seat${count > 1 ? 's' : ''}</span><b>${formatVND(base)}</b></div>
            ${discount > 0 ? `<div class="sum-line pax-disc"><span>${icon('tag', 12)} Promo ${state.appliedPromo}</span><b>− ${formatVND(discount)}</b></div>` : ''}
            <div class="sum-line"><span>VAT &amp; service fees (8%)</span><b>${formatVND(tax)}</b></div>
            <div class="sum-total"><span>Total</span><b>${formatVND(total)}</b></div>
            <p class="pax-tax">Paying with <b>${active.lbl}</b></p>
          </div>
        </div>
      </div>
    </div>
  `;
}
