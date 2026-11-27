/* =========================================================================
 * 17. MAIN RENDER & MULTI-PAGE INITIALIZATION
 * -------------------------------------------------------------------------
 * Every page runs initCurrentPage() (checks that the page has what it needs,
 * e.g. a chosen trip on seats.html), renders, then loadPageData() fetches its
 * live data from the backend.
 * ========================================================================= */
function render() {
  const root = document.getElementById('app');
  if (!root) return;

  const screens = {
    home: 'renderHomeScreen',
    search: 'renderSearchScreen',
    seats: 'renderSeatScreen',
    passenger: 'renderPassengerScreen',
    payment: 'renderPaymentScreen',
    confirmation: 'renderConfirmationScreen',
    trips: 'renderMyTripsScreen',
    routes: 'renderRoutesScreen',
    citybus: 'renderCityBusScreen'
  };
  const fn = window[screens[state.screen] || 'renderHomeScreen'];
  const content = typeof fn === 'function' ? fn() : '';

  root.innerHTML = `
    ${renderHeader()}
    <main>${content}</main>
    ${renderAuthModal()}
  `;

  // Maps are drawn by Leaflet after their container is on the page (routes.html, citybus.html).
  if (state.screen === 'routes' && typeof mountRouteMap === 'function') mountRouteMap();
  if (state.screen === 'citybus' && typeof mountCityBusMap === 'function') mountCityBusMap();

  saveState();
}

/** Sends the user to an earlier step when this page is opened without what it needs. */
function redirectTo(page, message) {
  if (message) queueToast(message, 'info');
  window.location.replace(PAGE_FILES[page]);
  return false;
}

function initCurrentPage() {
  state.screen = detectCurrentPage();

  if (state.screen === 'search') {
    const params = new URLSearchParams(window.location.search);
    const fromParam = params.get('from');
    const toParam = params.get('to');
    const dateParam = params.get('date');
    const paxParam = params.get('passengers');
    if (fromParam) state.query.from = fromParam;
    if (toParam) state.query.to = toParam;
    if (dateParam && dateParam >= getTodayDate()) state.query.date = dateParam;
    if (paxParam) state.query.passengers = Math.max(1, Math.min(MAX_PASSENGERS, Number(paxParam) || 1));
    saveState();
  }

  const needsTrip = ['seats', 'passenger', 'payment'].includes(state.screen);
  // A trip without apiId comes from the old made-up data: start the search again.
  if (needsTrip && (!state.selectedTrip || !state.selectedTrip.apiId)) {
    return redirectTo('search', 'Please choose a trip first.');
  }
  if ((state.screen === 'passenger' || state.screen === 'payment') && !state.selectedSeats.length) {
    return redirectTo('seats', 'Please select your seats first.');
  }
  if (state.screen === 'confirmation' && !state.lastBooking) {
    return redirectTo('trips');
  }
  return true;
}

/** Live data each page loads once it is on screen. */
function loadPageData() {
  switch (state.screen) {
    case 'search': loadSearchResults(); break;
    case 'seats': loadSeatMap(state.selectedTrip.apiId); break;
    case 'passenger':
    case 'payment': refreshQuote(); break;
    case 'trips': loadMyTrips(); break;
    case 'home':
      // The search box offers only served cities and the cards show our real popular routes;
      // redraw once the backend's lists are in, then fetch the card photos for those routes.
      Promise.all([loadServedCities(), loadPopularRoutes()]).then(([citiesOk, routesOk]) => {
        if (citiesOk) fixQueryCities();
        if (citiesOk || routesOk) render();
        loadDestinationPhotos();
      });
      break;
    case 'routes': initRoutesPage(); break;
    case 'citybus': initCityBusPage(); break;
    default: break;
  }
}

document.addEventListener('click', (e) => {
  if (state.openCityDropdown && !e.target.closest('.city-picker')) {
    state.openCityDropdown = null;
    render();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  if (!initCurrentPage()) return;
  render();
  flushPendingToast();
  loadPageData();

  if (state.screen === 'home') {
    startDealCountdown(); // photos load in loadPageData, once the real routes are known
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }
});
