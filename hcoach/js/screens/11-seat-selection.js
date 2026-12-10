/* =========================================================================
 * 11. SCREEN 3: SEAT SELECTION
 * Sơ đồ ghế vẽ thành hình xe buýt (đầu xe, lối đi, đuôi xe).
 * --op: màu nhà xe. Ghế vừa bấm chọn có class "just" để chạy hiệu ứng nảy.
 * ========================================================================= */
function renderSeatScreen() {
  const trip = state.selectedTrip;
  if (!trip) return '';
  const count = state.selectedSeats.length;
  const seats = generateSeats(state.activeDeck);
  const total = trip.price * count;
  const seatWord = (n) => `seat${n > 1 ? 's' : ''}`;
  const lastPicked = state.selectedSeats[state.selectedSeats.length - 1];
  const deckLabel = trip.hasUpperDeck ? (state.activeDeck === 'lower' ? 'Lower deck' : 'Upper deck') : 'Main cabin';

  const seatBtn = (s) => {
    const code = `${state.activeDeck === 'upper' ? 'U' : ''}${s.id}`;
    const sel = state.selectedSeats.includes(code);
    if (s.status === 'booked') {
      return `<button type="button" class="seat2 booked" disabled aria-label="Seat ${code} booked">
        <span class="seat2-ic">${icon('user', 13)}</span>
        <span class="seat-tip">Seat ${code} · Booked</span>
      </button>`;
    }
    const cls = [sel ? 'selected' : '', s.status === 'legroom' ? 'legroom' : '', sel && code === lastPicked ? 'just' : ''].join(' ');
    return `<button type="button" class="seat2 ${cls}" onclick="toggleSeat('${code}')" aria-pressed="${sel}" aria-label="Seat ${code}">
      <span class="seat2-lbl">${sel ? icon('check', 14) : s.col}</span>
      <span class="seat-tip">Seat ${code} · ${formatVND(trip.price)}${s.status === 'legroom' ? ' · Extra legroom' : ''}</span>
    </button>`;
  };

  const rowsHtml = Array.from({ length: 11 }, (_, i) => i + 1).map(row => {
    const rs = seats.filter(s => s.row === row);
    return `
      <div class="bus-row">
        <span class="bus-rownum">${row}</span>
        <div class="bus-pair">${rs.filter(s => s.col === 'A' || s.col === 'B').map(seatBtn).join('')}</div>
        <span class="bus-aisle" aria-hidden="true"></span>
        <div class="bus-pair">${rs.filter(s => s.col === 'C' || s.col === 'D').map(seatBtn).join('')}</div>
      </div>
    `;
  }).join('');

  return `
    <div class="seat-topbar">
      <div class="container flex items-center gap-4">
        <button type="button" class="sr-back seat-back" onclick="navigate('search')" title="Back to results">${icon('arrowLeft', 18)}</button>
        ${renderStepper(0)}
      </div>
    </div>

    <div class="container seat-layout" style="--op:${trip.color};">
      <div class="seat-card">
        <div class="seat-card-head">
          <span class="seat-card-glow" aria-hidden="true"></span>
          <div>
            <span class="seat-eyebrow">${icon('bus', 12)} ${escapeHtml(trip.operator)} · ${trip.busType}</span>
            <h2>Choose your seats</h2>
            <p>Tap to select one or more seats (up to ${MAX_SEATS_PER_BOOKING}). Tap again to remove.</p>
          </div>
          ${trip.hasUpperDeck ? `
            <div class="deck2">
              <button type="button" class="${state.activeDeck === 'lower' ? 'active' : ''}" onclick="state.activeDeck='lower'; render();">Lower deck</button>
              <button type="button" class="${state.activeDeck === 'upper' ? 'active' : ''}" onclick="state.activeDeck='upper'; render();">Upper deck</button>
            </div>
          ` : ''}
        </div>

        <div class="seat-legend">
          <span><i class="lg-seat"></i> Available</span>
          <span><i class="lg-seat lg-seat--sel">${icon('check', 9)}</i> Selected</span>
          <span><i class="lg-seat lg-seat--booked">${icon('user', 9)}</i> Booked</span>
          <span><i class="lg-seat lg-seat--leg"></i> Extra legroom</span>
        </div>

        <div class="bus-scroll">
          <div class="bus-body">
            <div class="bus-front">
              <span class="bus-windshield" aria-hidden="true"></span>
              <div class="bus-front-row">
                <span class="bus-driver"><span class="bus-wheel" aria-hidden="true"></span> Driver</span>
                <span class="bus-deck">${deckLabel}</span>
                <span class="bus-door">${icon('arrowRight', 12)} Door</span>
              </div>
            </div>

            <div class="bus-cols">
              <span></span>
              <div class="bus-pair"><b>A</b><b>B</b></div>
              <span class="bus-aisle-lbl">Aisle</span>
              <div class="bus-pair"><b>C</b><b>D</b></div>
            </div>

            <div class="bus-rows">${rowsHtml}</div>
            <div class="bus-rear">Rear</div>
          </div>
        </div>
      </div>

      <div class="seat-summary-col">
        <div class="sum-card">
          <div class="sum-head">
            <span class="sum-avatar">${trip.initials}</span>
            <div style="min-width:0;">
              <small>Booking summary</small>
              <b class="truncate">${escapeHtml(trip.operator)}</b>
            </div>
            <span class="sum-type">${trip.busType}</span>
          </div>

          <div class="sum-body">
            <div class="sum-route">
              <div><b>${trip.departureTime}</b><small>${escapeHtml(trip.pickupStation)}</small></div>
              <div class="sum-route-line"><span>${trip.duration}</span></div>
              <div class="sum-route-end"><b>${trip.arrivalTime}</b><small>${escapeHtml(trip.dropStation)}</small></div>
            </div>

            <div class="sum-seats">
              <div class="sum-seats-h">Selected seats <span>${count}</span></div>
              ${count ? `
                <div class="sum-chips">
                  ${state.selectedSeats.map(c => `<button type="button" class="sum-chip ${c === lastPicked ? 'just' : ''}" onclick="toggleSeat('${c}')" title="Remove seat ${c}">${c} <span>${icon('x', 11)}</span></button>`).join('')}
                </div>` : `<p class="sum-empty">${icon('user', 14)} Pick a seat on the map to continue</p>`}
            </div>

            <div class="sum-line"><span>Fare per seat</span><b>${formatVND(trip.price)}</b></div>
            ${count ? `<div class="sum-line"><span>${formatVND(trip.price)} × ${count} ${seatWord(count)}</span><b>${formatVND(total)}</b></div>` : ''}

            <div class="sum-total">
              <span>Subtotal</span>
              <b class="${count ? '' : 'none'}">${count ? formatVND(total) : '—'}</b>
            </div>

            <button type="button" class="sum-go" ${count < 1 ? 'disabled' : ''} onclick="navigate('passenger')">
              Continue ${icon('arrowRight', 16)}
            </button>
            <p class="sum-note">${icon('shield', 13)} Free cancellation up to 24h before departure</p>
          </div>
        </div>
      </div>
    </div>

    <div class="mobile-sticky-bar sum-mobile">
      <div>
        <div class="text-xs text-muted">${count} ${seatWord(count)}${count ? ` · ${state.selectedSeats.join(', ')}` : ''}</div>
        <div class="sum-mobile-total">${count ? formatVND(total) : '—'}</div>
      </div>
      <button type="button" class="sum-go" style="flex:1;" ${count < 1 ? 'disabled' : ''} onclick="navigate('passenger')">
        Continue ${icon('arrowRight', 15)}
      </button>
    </div>
  `;
}
