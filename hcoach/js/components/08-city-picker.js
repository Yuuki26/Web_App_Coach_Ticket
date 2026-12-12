/* =========================================================================
 * 8. ALL 34 VIETNAM PROVINCES DROPDOWN PICKER
 * ========================================================================= */
function renderCityOptions(field, searchText) {
  const exclude = field === 'from' ? '' : state.query.from;
  const current = state.query[field];
  const kw = normalizeSearch(searchText);
  const avail = field === 'from' ? originCities() : destinationsFrom(state.query.from);

  const renderRow = (city) => `
    <button type="button" class="city-opt ${city === current ? 'active' : ''}" onclick="selectCity('${field}', '${escapeHtml(city)}')">
      <span class="city-opt-ic">${icon('mapPin', 14)}</span>
      <span class="city-opt-txt">
        <b class="truncate">${escapeHtml(city)}</b>
        <small class="truncate">${escapeHtml(getStationName(city))}</small>
      </span>
      ${city === current ? `<span class="city-opt-check">${icon('check', 12)}</span>` : ''}
    </button>
  `;

  if (kw) {
    const list = avail.filter(c => {
      const hay = normalizeSearch(c + ' ' + (CITY_SEARCH_ALIASES[c] || ''));
      return hay.includes(kw);
    });
    if (!list.length) {
      return `<div class="city-empty">${icon('search', 22)}<b>No matching province</b><small>Try “Sai Gon”, “Da Lat” or “Ha Noi”</small></div>`;
    }
    return `<div class="city-group-hdr">${list.length} result${list.length > 1 ? 's' : ''}</div>${list.map(renderRow).join('')}`;
  }

  // Điểm phổ biến: dạng ô chọn nhanh
  const featured = FEATURED_CITIES.filter(c => c !== exclude && avail.includes(c)).slice(0, 8);
  const chips = `
    <div class="city-group-hdr">${icon('zap', 11)} Popular destinations</div>
    <div class="city-chips">
      ${featured.map(c => `<button type="button" class="city-chip ${c === current ? 'active' : ''}" onclick="selectCity('${field}', '${escapeHtml(c)}')">${escapeHtml(c.replace(/\s*\(.*?\)\s*/, ' ').trim())}${/\((.*?)\)/.test(c) ? `<small>${c.match(/\((.*?)\)/)[1]}</small>` : ''}</button>`).join('')}
    </div>`;

  // Tất cả tỉnh: chia nhóm theo chữ cái đầu
  let lastLetter = '';
  const rows = avail.map(c => {
    const letter = c[0].toUpperCase();
    const hdr = letter !== lastLetter ? `<div class="city-letter">${letter}</div>` : '';
    lastLetter = letter;
    return hdr + renderRow(c);
  }).join('');

  return `${chips}<div class="city-group-hdr">${icon('mapPin', 11)} All destinations</div>${rows}`;
}

function renderCityPicker(field, label) {
  const val = state.query[field];
  const isOpen = state.openCityDropdown === field;
  const pinColor = field === 'from' ? 'var(--navy)' : 'var(--orange)';

  return `
    <div class="city-picker ${isOpen ? 'open' : ''}">
      <label class="field-label-muted">${label}</label>
      <button type="button" class="search-box-btn" onclick="toggleCityDropdown('${field}', event)">
        <span class="flex items-center gap-2" style="min-width:0;">
          <span style="color:${pinColor};display:flex;">${icon('mapPin', 15)}</span>
          <span class="search-box-val">${escapeHtml(val || 'Select city')}</span>
        </span>
        <span class="search-box-chev">${icon('chevronDown', 14)}</span>
      </button>

      ${isOpen ? `
        <div class="city-dropdown ${field === 'to' ? 'city-dropdown--to' : ''}" onclick="event.stopPropagation()">
          <div class="city-dd-head">
            <span class="city-dd-ic" style="--pc:${field === 'from' ? '#1B6BB0' : '#FF7A1A'};">${icon('mapPin', 15)}</span>
            <div>
              <b>${field === 'from' ? 'Where from?' : 'Where to?'}</b>
              <small>Places we travel to</small>
            </div>
          </div>
          <div class="city-dropdown-search">
            <span class="city-search-ic">${icon('search', 15)}</span>
            <input
              id="city-search-${field}"
              type="text"
              autocomplete="off"
              value="${escapeHtml(state.citySearchText)}"
              placeholder="Search city, province or “Sai Gon”…"
              oninput="filterCityDropdown('${field}', this.value)"
            />
          </div>
          <div id="city-list-${field}" class="city-dropdown-list">
            ${renderCityOptions(field, state.citySearchText)}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}
