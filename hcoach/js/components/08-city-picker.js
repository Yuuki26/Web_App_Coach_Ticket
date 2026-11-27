/* =========================================================================
 * 8. CITY PICKER: ONLY THE CITIES H COACH SERVES
 * -------------------------------------------------------------------------
 * "From" lists every served city (GET /api/v1/cities); "To" lists only the
 * cities with a direct route from the chosen "From" (from GET /api/v1/routes),
 * so every search the box allows has trips. See servedCities() in 03b-api.js.
 * ========================================================================= */
function cityOptionsFor(field) {
  return field === 'to' ? destinationsFrom(state.query.from) : servedCities();
}

function renderCityOptions(field, searchText) {
  const exclude = field === 'from' ? state.query.to : state.query.from;
  const current = state.query[field];
  const kw = normalizeSearch(searchText);
  // "From" keeps every served city (choosing the current "To" just swaps the pair round).
  const avail = cityOptionsFor(field).filter(c => field === 'from' || c !== exclude);

  const renderRow = (city) => `
    <button type="button" class="city-opt ${city === current ? 'active' : ''}" onclick="selectCity('${field}', '${escapeHtml(city)}')">
      <span class="truncate">${escapeHtml(city)}</span>
      ${city === current ? icon('check', 14) : ''}
    </button>
  `;

  if (kw) {
    // Matches the English name, the Vietnamese name (with or without accents) and common aliases.
    const list = avail.filter(c => {
      const hay = normalizeSearch(c + ' ' + (PROVINCE_TO_CITY[c] || '') + ' ' + (CITY_SEARCH_ALIASES[c] || ''));
      return hay.includes(kw);
    });
    if (!list.length) {
      return `<div style="padding:20px;text-align:center;" class="text-xs text-muted">${field === 'to'
        ? `No coaches from ${escapeHtml(state.query.from)} to that city yet`
        : "H Coach doesn't serve that city yet"}</div>`;
    }
    return list.map(renderRow).join('');
  }

  const title = field === 'to'
    ? `Destinations from ${escapeHtml(state.query.from)} (${avail.length})`
    : `Cities we serve (${avail.length})`;
  return `
    <div class="city-group-hdr">${title}</div>
    ${avail.map(renderRow).join('')}
  `;
}

function renderCityPicker(field, label) {
  const val = state.query[field];
  const isOpen = state.openCityDropdown === field;
  const pinColor = field === 'from' ? 'var(--navy)' : 'var(--orange)';

  return `
    <div class="city-picker">
      <label class="field-label-muted">${label}</label>
      <button type="button" class="search-box-btn" onclick="toggleCityDropdown('${field}', event)">
        <span class="flex items-center gap-2" style="min-width:0;">
          <span style="color:${pinColor};display:flex;">${icon('mapPin', 15)}</span>
          <span class="search-box-val">${escapeHtml(val || 'Select city')}</span>
        </span>
        <span class="text-muted" style="transform:${isOpen ? 'rotate(180deg)' : 'none'};transition:transform 0.15s;">${icon('chevronDown', 14)}</span>
      </button>

      ${isOpen ? `
        <div class="city-dropdown" onclick="event.stopPropagation()">
          <div class="city-dropdown-search">
            <div class="input-wrap">
              <span class="input-icon">${icon('search', 14)}</span>
              <input
                id="city-search-${field}"
                class="input input-with-icon"
                style="padding-top:8px;padding-bottom:8px;font-size:0.84rem;"
                type="text"
                autocomplete="off"
                value="${escapeHtml(state.citySearchText)}"
                placeholder="Search ${cityOptionsFor(field).length} cities..."
                oninput="filterCityDropdown('${field}', this.value)"
              />
            </div>
          </div>
          <div id="city-list-${field}" class="city-dropdown-list">
            ${renderCityOptions(field, state.citySearchText)}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}
