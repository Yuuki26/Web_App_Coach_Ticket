/* =========================================================================
 * 15. SCREEN 7: MY TRIPS
 * Mỗi chuyến là một tấm vé ngang: phần chính + cuống vé (QR mini, nút xem vé).
 * ========================================================================= */
function renderMyTripsScreen() {
  const tabs = [
    { id: 'upcoming', lbl: 'Upcoming', ic: 'calendar' },
    { id: 'completed', lbl: 'Completed', ic: 'checkCircle' },
    { id: 'cancelled', lbl: 'Cancelled', ic: 'x' }
  ];
  const statusLbl = { upcoming: 'Upcoming', completed: 'Completed', cancelled: 'Cancelled' };
  const countOf = (s) => state.myTrips.filter(t => t.status === s).length;
  const items = state.myTrips.filter(t => t.status === state.tripsTab);
  const qrTrip = state.qrModalTripId ? state.myTrips.find(t => t.id === state.qrModalTripId) : null;

  return `
    <section class="pg-hero trips-hero" style="--c1:#FFB347;--c2:#FF5E00;--fx-t:${(-(performance.now() / 1000)).toFixed(3)}s;">
      <div class="pg-hero-sky" aria-hidden="true">
        <span class="pg-hero-glow pg-hero-glow--1"></span>
        <span class="pg-hero-glow pg-hero-glow--2"></span>
        ${Array.from({ length: 18 }, (_, k) => `<span class="hero-star" style="left:${(k * 41 + 3) % 100}%;top:${(k * 27 + 11) % 85}%;width:2px;height:2px;--d:${(k * 0.29).toFixed(2)}s;--s:${(2.4 + (k % 4) * 0.7).toFixed(1)}s;"></span>`).join('')}
      </div>
      <div class="container-md pg-hero-inner">
        <nav class="pg-crumbs"><a href="javascript:void(0)" onclick="navigate('home')">${icon('arrowLeft', 12)} Back to home</a></nav>
        <span class="pg-eyebrow"><span class="pg-eyebrow-star">${SPARKLE_SVG}</span> Your journeys</span>
        <h1 class="pg-title">My Trips</h1>
        <p class="pg-sub">All your H Coach Vietnam bookings &amp; QR e-tickets in one place</p>
        <div class="trips-stats">
          <span class="ts ts--up"><b>${countOf('upcoming')}</b> upcoming</span>
          <span class="ts ts--done"><b>${countOf('completed')}</b> completed</span>
          <span class="ts ts--cx"><b>${countOf('cancelled')}</b> cancelled</span>
        </div>
      </div>
    </section>

    <div class="container-md trips-wrap">
      <div class="trips-tabs">
        ${tabs.map(t => `
          <button type="button" class="${state.tripsTab === t.id ? 'active' : ''} trips-tab--${t.id}" onclick="state.tripsTab='${t.id}'; render();">
            ${icon(t.ic, 14)} ${t.lbl} <span>${countOf(t.id)}</span>
          </button>
        `).join('')}
      </div>

      <form onsubmit="findBooking(event)" class="flex gap-3 mb-4" style="flex-wrap:wrap;">
        <input class="input" style="flex:1;min-width:160px;" required placeholder="Booking code (e.g. HC-12345)" value="${escapeHtml(state.findForm.code)}" oninput="state.findForm.code=this.value"/>
        <input class="input" style="flex:1;min-width:200px;" type="email" required placeholder="Email used for the booking" value="${escapeHtml(state.findForm.email)}" oninput="state.findForm.email=this.value"/>
        <button type="submit" class="btn btn-primary">${icon('search', 14)} Find booking</button>
      </form>
      ${state.tripsError ? `<p role="alert" class="mb-4" style="color:#c0262d;font-weight:600;">${escapeHtml(state.tripsError)}</p>` : ''}

      ${state.tripsLoading ? `
        <div class="trip-empty"><div class="trip-empty-ic">${icon('ticket', 30)}</div><h3>Loading your trips…</h3></div>
      ` : items.length === 0 ? `
        <div class="trip-empty">
          <div class="trip-empty-ic">${icon('ticket', 30)}</div>
          <h3>No ${state.tripsTab} trips</h3>
          <p>Ready to explore Vietnam on your next intercity journey?</p>
          <button type="button" class="btn btn-primary" onclick="navigate('home')">${icon('search', 14)} Browse routes</button>
        </div>
      ` : items.map((t, i) => {
        const op = operatorStyle(t.operator);
        return `
        <article class="mytrip mytrip--${t.status}" style="--op:${op.color};--i:${i};">
          <div class="mytrip-main">
            <div class="mytrip-head">
              <span class="mytrip-avatar">${op.initials}</span>
              <div style="min-width:0;flex:1;">
                <div class="mytrip-route">
                  <span>${escapeHtml(t.from)}</span>
                  <span class="mytrip-track"><i>${icon('bus', 11)}</i></span>
                  <span>${escapeHtml(t.to)}</span>
                </div>
                <div class="mytrip-meta">${icon('calendar', 12)} ${t.date} <i></i> ${icon('clock', 12)} ${t.departure} → ${t.arrival} <i></i> ${t.busType}</div>
              </div>
              <span class="mytrip-status">${t.status === 'upcoming' ? '<i></i>' : ''}${statusLbl[t.status]}</span>
            </div>
            <div class="mytrip-info">
              <div><small>Operator</small><b>${escapeHtml(t.operator)}</b></div>
              <div><small>Seats</small><div class="mytrip-seats">${t.seats.map(s => `<span>${s}</span>`).join('')}</div></div>
              <div><small>Total paid</small><b class="mytrip-price">${formatVND(t.price)}</b></div>
            </div>
          </div>
          <div class="mytrip-stub">
            <div class="mytrip-qr">${renderQrSvg(t.id, 64)}</div>
            <code>${t.id}</code>
            <button type="button" class="mytrip-view" onclick="state.qrModalTripId='${t.id}'; render();">${icon('qr', 13)} View e-ticket</button>
            ${t.status === 'upcoming' ? `<button type="button" class="mytrip-cancel" onclick="state.cancelModalTripId='${t.id}'; render();">Cancel trip</button>` : ''}
          </div>
        </article>`;
      }).join('')}
    </div>

    ${qrTrip ? (() => {
      const op = operatorStyle(qrTrip.operator);
      return `
      <div class="modal-backdrop" onclick="state.qrModalTripId=null; render();">
        <div class="modal-box tmodal" style="--op:${op.color};" onclick="event.stopPropagation()">
          <div class="tmodal-top">
            <button type="button" class="tmodal-x" onclick="state.qrModalTripId=null; render();">${icon('x', 16)}</button>
            <code>${qrTrip.id}</code>
            <h3>${escapeHtml(qrTrip.from)} → ${escapeHtml(qrTrip.to)}</h3>
            <p>${qrTrip.date} · ${qrTrip.departure} · Seats ${qrTrip.seats.join(', ')}</p>
          </div>
          <div class="voucher-cut" aria-hidden="true"></div>
          <div class="tmodal-body">
            <div class="pay-qr-box">${renderQrSvg(qrTrip.id, 150)}<span class="appx-qr-scan" aria-hidden="true"></span></div>
            <p>${escapeHtml(qrTrip.operator)} · ${escapeHtml(qrTrip.pickupStation || '')}</p>
            <button type="button" class="sum-go" onclick="window.print()" title="Choose “Save as PDF” in the print window">${icon('download', 15)} Download E-Ticket</button>
          </div>
        </div>
      </div>`;
    })() : ''}

    ${state.cancelModalTripId ? `
      <div class="modal-backdrop" onclick="state.cancelModalTripId=null; render();">
        <div class="modal-box cmodal" onclick="event.stopPropagation()">
          <span class="cmodal-ic">${icon('alertCircle', 26)}</span>
          <h3>Cancel booking ${state.cancelModalTripId}?</h3>
          <p>Your seats will be released. This action cannot be undone.</p>
          <div class="cmodal-actions">
            <button type="button" class="pax-back" onclick="state.cancelModalTripId=null; render();">Keep booking</button>
            <button type="button" class="cmodal-yes" onclick="confirmCancelTrip()">Yes, cancel</button>
          </div>
        </div>
      </div>
    ` : ''}
  `;
}
