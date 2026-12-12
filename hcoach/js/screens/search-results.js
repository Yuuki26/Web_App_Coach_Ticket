/* =========================================================================
 * SEARCH RESULTS (60FPS MAX PRICE SLIDER)
 * ========================================================================= */
let priceSliderRafId = null;
let lastRenderedTripKey = '';

function getFilteredTrips() {
  return state.trips
    .filter(t => state.filterBusTypes.length === 0 || state.filterBusTypes.includes(t.busType))
    .filter(t => state.filterMaxPrice === null || t.price <= state.filterMaxPrice)
    .sort((a, b) => {
      if (state.sortBy === 'cheapest') return a.price - b.price;
      if (state.sortBy === 'rated') return b.rating - a.rating;
      return a.departureTime.localeCompare(b.departureTime);
    });
}

// The slider reaches 800,000₫, or further when a trip in the results costs more
function priceCeiling() {
  return state.trips.reduce((max, t) => Math.max(max, Math.ceil(t.price / 5000) * 5000), 800000);
}

function getPricePercent(val) {
  return Math.max(0, Math.min(100, ((val - 50000) / (priceCeiling() - 50000)) * 100));
}

function renderFiltersHtml() {
  const busTypes = [['Seater', 'users'], ['Sleeper', 'bus'], ['VIP Limousine', 'zap']];
  const ceiling = priceCeiling();
  const maxPrice = state.filterMaxPrice ?? ceiling;
  const pct = getPricePercent(maxPrice);
  const hasActiveFilter = state.filterBusTypes.length > 0 || state.filterMaxPrice !== null;

  return `
    <div class="flt-card">
      <div class="flt-sec">
        <h3 class="flt-h"><span>${icon('bus', 14)}</span> Bus type</h3>
        <div class="flt-types">
          ${busTypes.map(([bt, ic]) => {
            const chk = state.filterBusTypes.includes(bt);
            return `
              <button type="button" class="flt-type ${chk ? 'on' : ''}" onclick="toggleBusType('${bt}')">
                <span class="flt-type-ic">${icon(ic, 16)}</span>
                <span>${bt}</span>
                <span class="flt-type-check">${icon('check', 11)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="flt-sec">
        <div class="flex items-center justify-between mb-3">
          <h3 class="flt-h" style="margin:0;"><span>${icon('wallet', 14)}</span> Max price</h3>
          <strong class="flt-price js-max-price-value">${formatVND(maxPrice)}</strong>
        </div>
        <input
          type="range"
          class="price-slider flt-slider"
          min="50000"
          max="${ceiling}"
          step="5000"
          value="${maxPrice}"
          style="--val:${pct}%"
          aria-label="Max price"
          oninput="onPriceSliderInput(this)"
        />
        <div class="flex justify-between text-xs text-muted mt-2">
          <span>50,000₫</span><span>${formatVND(ceiling)}</span>
        </div>
      </div>

      <button type="button" class="flt-reset js-reset-filter-btn" style="display:${hasActiveFilter ? 'inline-flex' : 'none'};" onclick="resetFilters()">
        ${icon('x', 13)} Reset filters
      </button>
    </div>
  `;
}

function renderTripListHtml(list) {
  const typeCls = { 'Seater': 'trip-type--seat', 'Sleeper': 'trip-type--sleep', 'VIP Limousine': 'trip-type--vip' };

  const notice = (ic, title, text, button) => `
    <div class="trip-empty">
      <div class="trip-empty-ic">${icon(ic, 30)}</div>
      <h3>${title}</h3>
      <p>${text}</p>
      ${button}
    </div>
  `;
  if (state.searching) return notice('bus', 'Searching for trips…', 'This only takes a moment.', '');
  if (state.searchError) {
    return notice('alertCircle', 'Could not load trips', escapeHtml(state.searchError),
      `<button type="button" class="btn btn-primary" onclick="loadTrips()">Try again</button>`);
  }
  if (state.trips.length === 0) {
    return notice('calendar', 'No trips on this date', 'Tickets are open for the next 14 days. Try another date.',
      `<button type="button" class="btn btn-primary" onclick="navigate('home')">${icon('search', 14)} Modify search</button>`);
  }
  if (list.length === 0) {
    return `
      <div class="trip-empty">
        <div class="trip-empty-ic">${icon('search', 30)}</div>
        <h3>No trips match your filters</h3>
        <p>Try raising the max price or choosing another bus type.</p>
        <button type="button" class="btn btn-primary" onclick="resetFilters()">${icon('x', 14)} Clear filters</button>
      </div>
    `;
  }

  // Nhãn nổi bật, tính thật từ danh sách đang hiển thị
  const cheapestId = list.reduce((m, t) => (t.price < m.price ? t : m), list[0]).id;
  const topRatedId = list.reduce((m, t) => (t.rating > m.rating ? t : m), list[0]).id;

  return list.map((t, i) => {
    const exp = state.expandedTripIds.has(t.id);
    const low = t.seatsLeft <= 5;
    const tags = [];
    if (t.id === cheapestId) tags.push(`<span class="trip-flag trip-flag--price">${icon('tag', 11)} Best price</span>`);
    if (t.id === topRatedId) tags.push(`<span class="trip-flag trip-flag--rated">★ Top rated</span>`);
    return `
      <article class="trip2 ${exp ? 'open' : ''}" style="--op:${t.color};--i:${i};">
        <span class="trip2-shine" aria-hidden="true"></span>
        <div class="trip2-main">
          <div class="trip2-op">
            <span class="trip2-avatar">${t.initials}</span>
            <div style="min-width:0;">
              ${tags.length ? `<div class="trip2-flags">${tags.join('')}</div>` : ''}
              <div class="trip2-name truncate">${escapeHtml(t.operator)}</div>
              <div class="trip2-sub">
                <span class="trip2-rating">★ ${t.rating}</span>
                <span class="trip-type ${typeCls[t.busType] || ''}">${t.busType}</span>
              </div>
            </div>
          </div>

          <div class="trip2-time">
            <div class="trip2-pt">
              <b>${t.departureTime}</b>
              <small class="truncate">${escapeHtml(t.pickupStation)}</small>
            </div>
            <div class="trip2-line">
              <span class="trip2-dur">${icon('clock', 11)} ${t.duration}</span>
              <span class="trip2-track"><i class="trip2-bus">${icon('bus', 11)}</i></span>
            </div>
            <div class="trip2-pt trip2-pt--end">
              <b>${t.arrivalTime}</b>
              <small class="truncate">${escapeHtml(t.dropStation)}</small>
            </div>
          </div>

          <div class="trip2-buy">
            <div class="trip2-price-box">
              <span class="trip2-seats ${low ? 'low' : ''}">${low ? `🔥 Only ${t.seatsLeft} seats left` : `${icon('checkCircle', 11)} ${t.seatsLeft} seats left`}</span>
              <div class="trip2-price">${formatVND(t.price)}</div>
              <small>per person</small>
            </div>
            <button type="button" class="trip2-btn" onclick="selectTrip('${t.id}')">Select Seats ${icon('arrowRight', 15)}</button>
          </div>
        </div>

        <div class="trip2-foot">
          <div class="trip2-ams"></div>
          <button type="button" class="trip2-more" onclick="toggleTripExpand('${t.id}')">
            ${exp ? 'Less details' : 'More details'} <span class="trip2-more-ic">${icon('chevronDown', 14)}</span>
          </button>
        </div>

        ${exp ? `
          <div class="trip2-details">
            <div><span class="trip2-d-ic">${icon('mapPin', 15)}</span><div><b>Pickup point</b><p>${escapeHtml(t.pickupStation)}</p></div></div>
            <div><span class="trip2-d-ic trip2-d-ic--end">${icon('mapPin', 15)}</span><div><b>Drop-off point</b><p>${escapeHtml(t.dropStation)}</p></div></div>
            <div><span class="trip2-d-ic trip2-d-ic--ok">${icon('shield', 15)}</span><div><b>Cancellation policy</b><p>You can cancel online any time before departure.</p></div></div>
          </div>
        ` : ''}
      </article>
    `;
  }).join('');
}

function onPriceSliderInput(el) {
  const val = Number(el.value);
  state.filterMaxPrice = val >= priceCeiling() ? null : val;
  const pct = getPricePercent(val);
  const formatted = formatVND(val);
  const hasActiveFilter = state.filterBusTypes.length > 0 || state.filterMaxPrice !== null;

  // Update slider track fill & price labels directly without re-rendering sidebar
  el.style.setProperty('--val', pct + '%');
  document.querySelectorAll('.price-slider').forEach(slider => {
    if (slider !== el) {
      slider.value = val;
      slider.style.setProperty('--val', pct + '%');
    }
  });
  document.querySelectorAll('.js-max-price-value').forEach(lbl => {
    lbl.textContent = formatted;
  });
  document.querySelectorAll('.js-reset-filter-btn').forEach(btn => {
    btn.style.display = hasActiveFilter ? 'inline-flex' : 'none';
  });

  // Only patch trip results container via requestAnimationFrame when matched list changes
  if (priceSliderRafId) cancelAnimationFrame(priceSliderRafId);
  priceSliderRafId = requestAnimationFrame(() => {
    const list = getFilteredTrips();
    const key = list.map(t => t.id).join(',');
    if (key === lastRenderedTripKey) return;
    lastRenderedTripKey = key;

    const listEl = document.getElementById('trip-results-list');
    if (listEl) listEl.innerHTML = renderTripListHtml(list);

    const countEl = document.getElementById('trip-count-text');
    if (countEl) countEl.textContent = list.length;

    const wordEl = document.getElementById('trip-count-word');
    if (wordEl) wordEl.textContent = list.length === 1 ? 'trip' : 'trips';

    document.querySelectorAll('.js-mobile-filter-count').forEach(span => {
      span.textContent = list.length;
    });
  });
}

function renderSearchScreen() {
  const list = getFilteredTrips();
  lastRenderedTripKey = list.map(t => t.id).join(',');

  return `
    <section class="sr-hero" style="--fx-t:${(-(performance.now() / 1000)).toFixed(3)}s;">
      <div class="sr-hero-sky" aria-hidden="true">
        <span class="pg-hero-glow pg-hero-glow--1"></span>
        <span class="sr-hero-glow2"></span>
        ${Array.from({ length: 16 }, (_, k) => `<span class="hero-star" style="left:${(k * 37 + 5) % 100}%;top:${(k * 23 + 9) % 90}%;width:2px;height:2px;--d:${(k * 0.31).toFixed(2)}s;--s:${(2.6 + (k % 4) * 0.6).toFixed(1)}s;"></span>`).join('')}
      </div>
      <div class="container sr-hero-inner">
        <button type="button" class="sr-back" onclick="navigate('home')" title="Back to home">${icon('arrowLeft', 18)}</button>
        <div class="sr-route">
          <div class="sr-city"><small>From</small><b>${escapeHtml(state.query.from)}</b></div>
          <div class="sr-route-line" aria-hidden="true"><i>${icon('bus', 13)}</i></div>
          <div class="sr-city sr-city--end"><small>To</small><b>${escapeHtml(state.query.to)}</b></div>
        </div>
        <div class="sr-chips">
          <span class="sr-chip">${icon('calendar', 13)} ${formatDateEN(state.query.date)}</span>
          <span class="sr-chip">${icon('users', 13)} ${state.query.passengers} passenger${state.query.passengers > 1 ? 's' : ''}</span>
          <span class="sr-chip sr-chip--count"><span><strong id="trip-count-text">${list.length}</strong> <span id="trip-count-word">${list.length === 1 ? 'trip' : 'trips'}</span> found</span></span>
          <button type="button" class="sr-modify" onclick="navigate('home')">${icon('search', 13)} Modify search</button>
          <button type="button" class="sr-modify mobile-filter-btn" onclick="state.mobileFilterOpen=true; render();">${icon('filter', 13)} Filter</button>
        </div>
      </div>
    </section>

    <div class="container search-layout">
      <aside class="filter-sidebar">
        <div class="flt-title">${icon('sliders', 15)} Filters</div>
        ${renderFiltersHtml()}
      </aside>

      <div class="results-col">
        <div class="sort-bar sort2">
          ${[['cheapest', 'Cheapest', 'tag'], ['earliest', 'Earliest', 'clock'], ['rated', 'Highest rated', 'checkCircle']].map(([k, lbl, ic]) => `
            <button type="button" class="sort-pill ${state.sortBy === k ? 'active' : ''}" onclick="state.sortBy='${k}'; render();">${icon(ic, 14)} ${lbl}</button>
          `).join('')}
        </div>

        <div id="trip-results-list" class="flex flex-col gap-4">
          ${renderTripListHtml(list)}
        </div>
      </div>
    </div>

    ${state.mobileFilterOpen ? `
      <div class="modal-backdrop" onclick="state.mobileFilterOpen=false; render();">
        <div class="modal-box" onclick="event.stopPropagation()">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-bold">Filters</h3>
            <button type="button" onclick="state.mobileFilterOpen=false; render();">${icon('x', 18)}</button>
          </div>
          ${renderFiltersHtml()}
          <button type="button" class="btn btn-primary btn-full mt-4" onclick="state.mobileFilterOpen=false; render();">Apply filters (<span class="js-mobile-filter-count">${list.length}</span>)</button>
        </div>
      </div>
    ` : ''}
  `;
}
