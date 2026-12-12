/* =========================================================================
 * MAIN RENDER & INITIALIZATION
 * ========================================================================= */
function render() {
  const root = document.getElementById('app');
  if (!root) return;

  let content = '';
  switch (state.screen) {
    case 'home': content = renderHomeScreen(); break;
    case 'search': content = renderSearchScreen(); break;
    case 'seats': content = renderSeatScreen(); break;
    case 'passenger': content = renderPassengerScreen(); break;
    case 'payment': content = renderPaymentScreen(); break;
    case 'confirmation': content = renderConfirmationScreen(); break;
    case 'trips': content = renderMyTripsScreen(); break;
    case 'page': content = renderInfoPage(); break;
    case 'account': content = renderAccountScreen(); break;
    case 'manage': content = renderManageScreen(); break;
    default: content = renderHomeScreen();
  }
  if (state.restoring) content = '<div class="container" style="padding:60px 16px;text-align:center;">Loading…</div>';

  root.innerHTML = `
    ${renderHeader()}
    <main>${content}</main>
    ${renderAuthModal()}
    ${renderLangModal()}
  `;
  syncUrl();
}

document.addEventListener('click', (e) => {
  if (state.openCityDropdown && !e.target.closest('.city-picker')) {
    state.openCityDropdown = null;
    render();
  }
  if (state.openDatePicker && !e.target.closest('.date-picker')) {
    state.openDatePicker = null;
    render();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  verifyEmailFromLink(); // đọc ?token= trước khi địa chỉ được sửa lại
  applyAddress();        // vẽ màn hình ứng với địa chỉ đang mở
  restoreSession();
  loadCatalog();
  heroCountUp();
  loadDestinationPhotos();
});
