/* =========================================================================
 * 1. ALL 34 PROVINCES & MUNICIPALITIES OF VIETNAM + REAL BUS STATIONS
 * ========================================================================= */
const ALL_PROVINCES_VN = [
  'An Giang', 'Bac Ninh', 'Ca Mau', 'Can Tho', 'Cao Bang', 'Da Nang',
  'Dak Lak', 'Dien Bien', 'Dong Nai', 'Dong Thap', 'Gia Lai', 'Ha Tinh',
  'Hai Phong', 'Hanoi', 'Ho Chi Minh City', 'Hue', 'Hung Yen', 'Khanh Hoa',
  'Lai Chau', 'Lam Dong', 'Lang Son', 'Lao Cai', 'Nghe An', 'Ninh Binh',
  'Phu Tho', 'Quang Ngai', 'Quang Ninh', 'Quang Tri', 'Son La', 'Tay Ninh',
  'Thai Nguyen', 'Thanh Hoa', 'Tuyen Quang', 'Vinh Long'
];

const FEATURED_CITIES = [
  'Ho Chi Minh City', 'Lam Dong', 'Khanh Hoa', 'Can Tho',
  'An Giang', 'Ca Mau', 'Hanoi', 'Da Nang'
];

// Gõ tên tỉnh cũ hoặc thị xã, thành phố quen thuộc vẫn ra tỉnh mới
const CITY_SEARCH_ALIASES = {
  'Ho Chi Minh City': 'sai gon saigon hcm tphcm tp ho chi minh binh duong ba ria vung tau',
  'Hanoi': 'ha noi hn',
  'Da Nang': 'da nang danang quang nam hoi an',
  'Hai Phong': 'haiphong hai duong',
  'Can Tho': 'soc trang hau giang vi thanh',
  'Hue': 'thua thien hue',
  'An Giang': 'kien giang rach gia chau doc long xuyen phu quoc',
  'Bac Ninh': 'bac giang',
  'Ca Mau': 'bac lieu',
  'Dak Lak': 'daklak buon ma thuot phu yen tuy hoa',
  'Dong Nai': 'bien hoa binh phuoc dong xoai',
  'Dong Thap': 'tien giang my tho cao lanh',
  'Gia Lai': 'pleiku binh dinh quy nhon',
  'Hung Yen': 'thai binh',
  'Khanh Hoa': 'nha trang ninh thuan phan rang',
  'Lam Dong': 'da lat dalat dak nong gia nghia binh thuan phan thiet mui ne',
  'Lao Cai': 'sapa sa pa yen bai',
  'Nghe An': 'vinh',
  'Ninh Binh': 'ha nam phu ly nam dinh',
  'Phu Tho': 'viet tri vinh phuc vinh yen hoa binh',
  'Quang Ngai': 'kon tum',
  'Quang Ninh': 'ha long halong',
  'Quang Tri': 'quang binh dong hoi dong ha',
  'Tay Ninh': 'long an',
  'Thai Nguyen': 'bac kan',
  'Tuyen Quang': 'ha giang',
  'Vinh Long': 'ben tre tra vinh'
};

function normalizeSearch(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function formatVND(amount) {
  return Number(amount || 0).toLocaleString('en-US') + '₫';
}

function getDefaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateEN(isoDate) {
  if (!isoDate) return 'Tomorrow';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
