/* =========================================================================
 * 2. POPULAR ROUTES & PROMOS
 * ========================================================================= */
const POPULAR_ROUTES = [
  {
    slug: 'dalat',
    from: 'Ho Chi Minh City',
    to: 'Lam Dong',
    duration: '7h 00m',
    fromPrice: 280000,
    enTitle: 'Da_Lat',
    viTitle: 'Đà_Lạt',
    altTitle: 'Xuan_Huong_Lake'
  },
  {
    slug: 'sapa',
    from: 'Hanoi',
    to: 'Lao Cai',
    duration: '6h 00m',
    fromPrice: 280000,
    enTitle: 'Sa_Pa',
    viTitle: 'Sa_Pa',
    altTitle: 'Fansipan'
  },
  {
    slug: 'nhatrang',
    from: 'Ho Chi Minh City',
    to: 'Khanh Hoa',
    duration: '8h 30m',
    fromPrice: 290000,
    enTitle: 'Nha_Trang',
    viTitle: 'Nha_Trang',
    altTitle: 'Nha_Trang_Bay'
  },
  {
    slug: 'haiphong',
    from: 'Hanoi',
    to: 'Hai Phong',
    duration: '2h 15m',
    fromPrice: 120000,
    enTitle: 'Haiphong',
    viTitle: 'Hải_Phòng',
    altTitle: 'Hai_Phong'
  },
  {
    slug: 'hue',
    from: 'Da Nang',
    to: 'Hue',
    duration: '2h 30m',
    fromPrice: 110000,
    enTitle: 'Imperial_City_of_Huế',
    viTitle: 'Kinh_thành_Huế',
    altTitle: 'Meridian_Gate'
  },
  {
    slug: 'cantho',
    from: 'Ho Chi Minh City',
    to: 'Can Tho',
    duration: '3h 30m',
    fromPrice: 165000,
    enTitle: 'Can_Tho',
    viTitle: 'Cần_Thơ',
    altTitle: 'Can_Tho_Bridge'
  }
];

// In-memory photo cache & backup URL queues so returning to Home renders instantly
const routeImageCache = {};
const routeImageLoaded = {};
const routeFallbackTried = {};

// Mã đang có ở backend (DataSeeder). Số tiền giảm luôn do backend tính.
const PROMO_CODES = {
  FIRSTRIDE: { label: '10% off your first ride' },
  WEEKEND:   { label: '15% off fares of 300,000₫ or more' }
};

const DEAL_CARDS = [
  {
    code: 'FIRSTRIDE',
    title: '10% off your trip',
    desc: 'Works on any route, with no minimum fare.',
    c1: '#FFB347', c2: '#FF5E00', big: '10%', bigSub: 'OFF',
    endText: 'No minimum'
  },
  {
    code: 'WEEKEND',
    title: '15% off bigger fares',
    desc: 'Valid on any trip with a fare of 300,000₫ or more.',
    c1: '#4FA3F7', c2: '#123F9E', big: '15%', bigSub: 'OFF',
    endText: 'Limited time'
  },
  {
    code: 'TET2027',
    title: '20% off Tết 2027 travel',
    desc: 'Usable from 20 January to 20 February 2027.',
    c1: '#3EE0A8', c2: '#047857', big: '20%', bigSub: 'OFF',
    endText: 'Tết season'
  }
];

const AMENITIES = {
  wifi:     { label: 'Wi-Fi', icon: 'wifi' },
  power:    { label: 'Power outlets', icon: 'zap' },
  restroom: { label: 'Restroom', icon: 'wind' },
  legroom:  { label: 'Extra legroom', icon: 'arrowRight' },
  coffee:   { label: 'Coffee', icon: 'coffee' }
};
