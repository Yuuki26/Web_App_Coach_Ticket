/* =========================================================================
 * APPLICATION STATE
 * ========================================================================= */
const state = {
  screen: 'home', // home | search | seats | passenger | payment | confirmation | trips | page | account | manage
  restoring: false, // đang dựng màn hình từ địa chỉ — xem js/router.js

  // Trang thông tin (About, Blog, Help...) — xem js/screens/info-pages.js
  pageId: null,
  blogPost: null,
  blogCat: 'All',
  faqQuery: '',
  mobileMenuOpen: false,
  authModalOpen: false,
  account: null, // form "My account" — xem js/screens/account.js
  manage: null,  // màn hình quản lý — xem js/screens/manage.js
  authTab: 'login',
  authUser: null,
  authForm: { name: '', email: '', phone: '', password: '', confirm: '' },
  authShowPassword: false,
  authError: '',
  authBusy: false,
  authSentTo: '',          // email vừa đăng ký, đang chờ xác minh
  authNeedsVerify: false,  // đăng nhập bị chặn vì chưa xác minh email

  query: {
    from: 'Ho Chi Minh City',
    to: 'Lam Dong',
    date: getDefaultDate(),
    passengers: 1
  },
  openCityDropdown: null, // 'from' | 'to' | null
  openDatePicker: null,   // 'date' | null (lịch chọn ngày)
  calView: null,          // { y, m } tháng đang xem trên lịch
  citySearchText: '',

  // Search results
  routes: [],   // tuyến đang chạy, tải từ backend
  searching: false,
  searchError: '',
  trips: [],
  sortBy: 'cheapest', // cheapest | earliest | rated
  filterBusTypes: [],
  filterMaxPrice: null,   // null = no limit
  mobileFilterOpen: false,
  expandedTripIds: new Set(),

  // Seat selection
  selectedTrip: null,
  seatMap: null,
  seatError: '',
  selectedSeats: [],

  // Passenger details
  passenger: {
    name: '',
    email: '',
    phone: '+84 ',
    promo: ''
  },
  appliedPromo: null,
  quote: null,   // giá backend tính cho chuyến + ghế + mã hiện tại

  // Payment
  paymentMethod: 'card', // card | ewallet | vietqr | digital
  cardForm: { name: '', number: '', expiry: '', cvv: '' },
  agreedTerms: false,
  isProcessingPayment: false,

  // Confirmation
  lastBooking: null,

  // My Trips
  tripsTab: 'upcoming', // upcoming | completed | cancelled
  qrModalTripId: null,
  cancelModalTripId: null,
  myTrips: [],
  tripsLoading: false,
  tripsError: '',
  findForm: { code: '', email: '' }
};
