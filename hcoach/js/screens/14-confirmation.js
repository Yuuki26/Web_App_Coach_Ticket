/* =========================================================================
 * 14. SCREEN 6: BOOKING CONFIRMATION
 * Banner chúc mừng (pháo giấy) + vé kiểu boarding pass.
 * ========================================================================= */

// Màu & chữ viết tắt nhà xe (lấy từ danh sách đối tác)
function operatorStyle(name) {
  const p = (typeof PARTNERS !== 'undefined' ? PARTNERS : []).find(x => x.name === name);
  return { color: p ? p.color : '#0F4C81', initials: p ? p.initials : (name || 'HC').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() };
}

function renderConfirmationScreen() {
  const b = state.lastBooking;
  if (!b) return '';
  const op = operatorStyle(b.operator);
  const confettiColors = ['#FF7A1A', '#FFB547', '#38BDF8', '#34D399', '#A78BFA', '#F472B6'];
  const confetti = Array.from({ length: 36 }, (_, k) => `<i style="left:${(k * 29 + 7) % 100}%;background:${confettiColors[k % confettiColors.length]};--d:${((k * 0.17) % 2.4).toFixed(2)}s;--t:${(3 + (k % 5) * 0.5).toFixed(1)}s;--r:${(k * 47) % 360}deg;--w:${6 + (k % 3) * 2}px;"></i>`).join('');

  return `
    <div class="seat-topbar">
      <div class="container flex items-center gap-4" style="justify-content:center;">
        ${renderStepper(4)}
      </div>
    </div>

    <section class="cf-hero">
      <div class="cf-confetti" aria-hidden="true">${confetti}</div>
      <div class="container cf-hero-inner">
        <div class="cf-check">
          <span class="cf-check-ring"></span>
          <span class="cf-check-ring cf-check-ring--2"></span>
          ${icon('check', 38)}
        </div>
        <h1>Booking confirmed!</h1>
        <p>Keep your booking ID. You need it with this email to find or cancel the ticket: <b>${escapeHtml(b.email)}</b></p>
        <button type="button" class="cf-id" onclick="copyText('${b.id}'); showToast('Booking ID ${b.id} copied!', 'success')" title="Copy booking ID">
          <small>Booking ID</small> ${b.id} ${icon('copy', 13)}
        </button>
      </div>
    </section>

    <div class="container cf-wrap">
      <article class="bpass" style="--op:${op.color};">
        <div class="bpass-top">
          <span class="bpass-glow" aria-hidden="true"></span>
          <div class="bpass-brand">
            <span class="brand-badge" style="width:30px;height:30px;font-size:0.8rem;">H</span>
            <b>Coach Vietnam</b>
            <span class="bpass-status"><i></i> Confirmed</span>
          </div>
          <div class="bpass-route">
            <div>
              <small>From</small>
              <b>${escapeHtml(b.from)}</b>
              <span>${escapeHtml(b.pickupStation)}</span>
              <em>${b.departure}</em>
            </div>
            <div class="bpass-line">
              <span class="bpass-dur">${b.duration}</span>
              <span class="bpass-track"><i>${icon('bus', 13)}</i></span>
            </div>
            <div class="bpass-end">
              <small>To</small>
              <b>${escapeHtml(b.to)}</b>
              <span>${escapeHtml(b.dropStation)}</span>
              <em>${b.arrival}</em>
            </div>
          </div>
        </div>

        <div class="voucher-cut bpass-cut" aria-hidden="true"></div>

        <div class="bpass-body">
          <div class="bpass-info">
            <div><span class="bpass-ic">${icon('user', 14)}</span><small>Passenger</small><b>${escapeHtml(b.passengerName)}</b></div>
            <div><span class="bpass-ic">${icon('calendar', 14)}</span><small>Departure date</small><b>${b.date}</b></div>
            <div><span class="bpass-ic">${icon('ticket', 14)}</span><small>Seat${b.seats.length > 1 ? 's' : ''}</small><b>${b.seats.join(', ')}</b></div>
            <div><span class="bpass-ic" style="color:#fff;background:${op.color};">${op.initials}</span><small>Operator</small><b>${escapeHtml(b.operator)}</b></div>
            <div><span class="bpass-ic">${icon('bus', 14)}</span><small>Bus type</small><b>${b.busType}</b></div>
            <div><span class="bpass-ic bpass-ic--pay">${icon('wallet', 14)}</span><small>Total paid</small><b class="bpass-price">${formatVND(b.price)}</b></div>
          </div>
          <div class="bpass-qr">
            <div class="pay-qr-box">${renderQrSvg(b.id, 120)}<span class="appx-qr-scan" aria-hidden="true"></span></div>
            <p>${icon('qr', 13)} Show this QR code at boarding</p>
          </div>
        </div>
      </article>

      <div class="cf-actions">
        <button type="button" class="cf-btn" onclick="showToast('E-ticket ${b.id} downloaded!', 'success')">${icon('download', 16)} Download</button>
        <button type="button" class="cf-btn" onclick="copyText('H Coach Ticket ${b.id}: ${escapeHtml(b.from)} -> ${escapeHtml(b.to)} (${b.date})'); showToast('Ticket details copied to clipboard!', 'success');">${icon('share', 16)} Share</button>
        <button type="button" class="cf-btn" onclick="navigate('home')">${icon('arrowLeft', 16)} Back to Home</button>
        <button type="button" class="sum-go cf-go" onclick="navigate('trips')">View My Trips ${icon('arrowRight', 16)}</button>
      </div>

      <div class="cf-tips">
        <h3>${icon('zap', 16)} Before you go</h3>
        <ul>
          <li>${icon('clock', 14)} <span>Arrive at the pick-up point 20–30 minutes before departure.</span></li>
          <li>${icon('qr', 14)} <span>Have your QR e-ticket ready on your phone — no printing needed.</span></li>
          <li>${icon('headphones', 14)} <span>Need to change plans? Our 24/7 team is in the <a href="javascript:void(0)" onclick="navigatePage('help')">Help center</a>.</span></li>
        </ul>
      </div>
    </div>
  `;
}
