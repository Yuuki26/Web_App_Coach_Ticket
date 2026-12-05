/* =========================================================================
 * 3. NỘI DUNG CÁC TRANG THÔNG TIN (footer: About, Careers, Press, Blog, Help...)
 * -------------------------------------------------------------------------
 * Toàn bộ chữ trên các trang nằm ở file này — sửa nội dung tại đây, không cần
 * đụng vào phần giao diện (js/screens/16-info-pages.js).
 *
 * LƯU Ý: nội dung pháp lý (Privacy / Terms / Refund) là BẢN MẪU để dựng giao diện.
 * Cần luật sư/bộ phận pháp chế rà soát trước khi đưa web lên chạy thật.
 * Khi đã có nội dung chính thức, đặt SHOW_SAMPLE_NOTICE = false để ẩn dòng nhắc.
 * ========================================================================= */
const SHOW_SAMPLE_NOTICE = true;

// Thông tin chung của mỗi trang: tiêu đề, mô tả, icon, màu nhấn, nhóm (để làm breadcrumb)
const SITE_PAGES = {
  about:         { group: 'Company', title: 'About H Coach', eyebrow: 'Our story', icon: 'bus',         c1: '#FFB347', c2: '#FF5E00', sub: 'We are making intercity travel across Vietnam simple, transparent and a little bit delightful.' },
  careers:       { group: 'Company', title: 'Careers', eyebrow: 'Join the team', icon: 'users',       c1: '#4FA3F7', c2: '#123F9E', sub: 'Help millions of travelers get home, get away and get going — one smooth booking at a time.' },
  press:         { group: 'Company', title: 'Press & media', eyebrow: 'Newsroom', icon: 'globe',       c1: '#A78BFA', c2: '#5B4FE0', sub: 'Company announcements, brand assets and how to reach our communications team.' },
  blog:          { group: 'Company', title: 'Travel blog', eyebrow: 'Stories & guides', icon: 'mapPin', c1: '#3EE0A8', c2: '#047857', sub: 'Route guides, packing tips and local favorites from Vietnam’s most-loved coach corridors.' },
  help:          { group: 'Support', title: 'Help center', eyebrow: 'We’re here 24/7', icon: 'headphones', c1: '#4FA3F7', c2: '#123F9E', sub: 'Find quick answers about bookings, payments, changes and your trip — or talk to our team any time.' },
  safety:        { group: 'Support', title: 'Safety standards', eyebrow: 'Ride with confidence', icon: 'shield', c1: '#3EE0A8', c2: '#047857', sub: 'How we vet operators, what we expect on every trip, and how to travel safely with H Coach.' },
  accessibility: { group: 'Support', title: 'Accessibility', eyebrow: 'Travel for everyone', icon: 'user', c1: '#FFB347', c2: '#FF5E00', sub: 'Our commitment to making booking and travelling with H Coach work for every rider.' },
  privacy:       { group: 'Legal', title: 'Privacy policy', eyebrow: 'Legal', icon: 'lock',        c1: '#A78BFA', c2: '#5B4FE0', sub: 'What information we collect, why we collect it, and the choices you have.', updated: '1 December 2026' },
  terms:         { group: 'Legal', title: 'Terms of service', eyebrow: 'Legal', icon: 'checkCircle', c1: '#4FA3F7', c2: '#123F9E', sub: 'The rules that apply when you search, book and travel with H Coach.', updated: '1 December 2026' },
  refund:        { group: 'Legal', title: 'Refund policy', eyebrow: 'Legal', icon: 'wallet',     c1: '#3EE0A8', c2: '#047857', sub: 'How cancellations, changes and refunds work — in plain language.', updated: '1 December 2026' }
};

// Cột link ở footer (thứ tự hiển thị)
const FOOTER_COLUMNS = [
  { title: 'Company', links: [['about', 'About us'], ['careers', 'Careers'], ['press', 'Press'], ['blog', 'Travel blog']] },
  { title: 'Support', links: [['help#contact', '24/7 Hotline: 1900 6868'], ['help', 'Help center'], ['safety', 'Safety standards'], ['accessibility', 'Accessibility']] },
  { title: 'Legal',   links: [['privacy', 'Privacy policy'], ['terms', 'Terms of service'], ['refund', 'Refund policy']] }
];

/* ---------- ABOUT ---------- */
const ABOUT_CONTENT = {
  story: [
    'H Coach started with a simple frustration: booking a bus between two Vietnamese cities meant phone calls, cash at the counter and hoping a seat was still there when you arrived.',
    'Today we bring coach and limousine operators from all 63 provinces into one place — with live seat maps, clear VND prices and instant QR e-tickets — so planning a trip home for Tết or a weekend in Đà Lạt takes about a minute.'
  ],
  stats: [
    { val: '63', lbl: 'Provinces connected', icon: 'mapPin' },
    { val: '15,000+', lbl: 'Daily trips', icon: 'bus' },
    { val: '2M+', lbl: 'Happy riders', icon: 'users' },
    { val: '4.8★', lbl: 'App rating', icon: 'checkCircle' }
  ],
  values: [
    { icon: 'checkCircle', title: 'Honest pricing', desc: 'The price you see is the price you pay. No hidden fees at checkout.', c1: '#FFB347', c2: '#FF5E00' },
    { icon: 'shield', title: 'Safety first', desc: 'Every operator is checked before they can sell a single seat.', c1: '#3EE0A8', c2: '#047857' },
    { icon: 'headphones', title: 'Real humans, 24/7', desc: 'A bilingual support team that picks up — day, night and holidays.', c1: '#4FA3F7', c2: '#123F9E' },
    { icon: 'globe', title: 'Proudly local', desc: 'Built in Vietnam, for travel across Vietnam and the people who love it.', c1: '#A78BFA', c2: '#5B4FE0' }
  ],
  timeline: [
    { year: '2021', title: 'The first route', desc: 'Launched with a handful of operators on the Ho Chi Minh City – Đà Lạt corridor.' },
    { year: '2022', title: 'North meets South', desc: 'Added Hà Nội departures to Sa Pa, Hạ Long and Hải Phòng.' },
    { year: '2024', title: 'Live seat maps', desc: 'Introduced interactive lower / upper deck seat selection and QR e-tickets.' },
    { year: '2026', title: 'All 63 provinces', desc: 'Coach and limousine trips bookable nationwide, in one app.' }
  ]
};

/* ---------- CAREERS ---------- */
const CAREER_PERKS = [
  { icon: 'ticket', title: 'Free travel credits', desc: 'Explore Vietnam on us with yearly coach credits.' },
  { icon: 'clock', title: 'Flexible hours', desc: 'Hybrid working and core hours that fit real life.' },
  { icon: 'shield', title: 'Health cover', desc: 'Private health insurance for you and your family.' },
  { icon: 'zap', title: 'Learning budget', desc: 'Courses, books and conferences to keep growing.' },
  { icon: 'coffee', title: 'Great office coffee', desc: 'Vietnamese phin coffee, every single morning.' },
  { icon: 'users', title: 'Team trips', desc: 'Twice-yearly team getaways — by coach, of course.' }
];

const CAREER_JOBS = [
  { title: 'Senior Frontend Engineer', team: 'Engineering', place: 'Ho Chi Minh City', type: 'Full-time' },
  { title: 'Backend Engineer (Payments)', team: 'Engineering', place: 'Ho Chi Minh City', type: 'Full-time' },
  { title: 'Product Designer', team: 'Design', place: 'Hybrid · HCMC', type: 'Full-time' },
  { title: 'Operator Partnerships Manager', team: 'Partnerships', place: 'Hà Nội', type: 'Full-time' },
  { title: 'Customer Support Specialist (EN/VI)', team: 'Support', place: 'Đà Nẵng', type: 'Shift-based' },
  { title: 'Data Analyst', team: 'Data', place: 'Remote · Vietnam', type: 'Full-time' }
];

/* ---------- PRESS ---------- */
const PRESS_RELEASES = [
  { date: '18 Nov 2026', tag: 'Product', title: 'H Coach brings live seat maps to every sleeper route', desc: 'Riders can now pick lower or upper berths on all sleeper coaches before they pay.' },
  { date: '02 Sep 2026', tag: 'Company', title: 'Coach booking now available in all 63 provinces', desc: 'With new partners in the Central Highlands and Mekong Delta, H Coach now covers the whole country.' },
  { date: '15 Jun 2026', tag: 'Partnerships', title: 'New limousine partners join for the summer season', desc: 'More VIP limousine departures on popular beach and highland routes.' },
  { date: '20 Jan 2026', tag: 'Holidays', title: 'Extra departures added for the Tết travel season', desc: 'Additional trips and early-booking reminders to help families get home.' }
];

const BRAND_COLORS = [
  { name: 'H Coach Orange', hex: '#FF7A1A' },
  { name: 'Highway Navy', hex: '#0F4C81' },
  { name: 'Night Sky', hex: '#061B33' },
  { name: 'Rice Paper', hex: '#F6F8FB' }
];

/* ---------- TRAVEL BLOG ---------- */
// slug khớp với hình minh hoạ renderDestinationSvg(): dalat, sapa, nhatrang, haiphong, hue, cantho
const BLOG_POSTS = [
  {
    id: 'dalat-weekend', art: 'dalat', cat: 'Route guides', read: '6 min', date: '28 Nov 2026',
    title: 'A cool-weather weekend in Đà Lạt by sleeper coach',
    excerpt: 'Leave Saigon after dinner, wake up to pine forests and misty lakes. Here is how to plan the perfect two days.',
    route: ['Ho Chi Minh City', 'Lam Dong (Da Lat)'],
    body: [
      'The overnight sleeper from Ho Chi Minh City to Đà Lạt is one of the easiest weekend escapes in the south. You board after dinner, recline in your berth, and roll into the highlands around sunrise — just in time for a hot coffee by Xuân Hương Lake.',
      'Pick a lower-deck berth if you prefer less sway on the mountain passes, and bring a light jacket: mornings in Đà Lạt can drop well below what you are used to in the city.',
      'Spend day one wandering the night market, flower gardens and hillside cafés. On day two, head out early to the waterfalls and coffee farms before catching an afternoon coach back.'
    ],
    tips: ['Book Friday night departures early — they fill up fast.', 'Choose a lower berth for a smoother ride on the passes.', 'Pack layers; highland evenings are chilly.']
  },
  {
    id: 'sapa-mountains', art: 'sapa', cat: 'Route guides', read: '7 min', date: '15 Nov 2026',
    title: 'Hà Nội to Sa Pa: rice terraces, clouds and mountain air',
    excerpt: 'The new expressway makes Sa Pa an easy trip from the capital. Here is what to know before you go.',
    route: ['Hanoi', 'Lao Cai (Sa Pa)'],
    body: [
      'Limousine and sleeper coaches now link Hà Nội and Sa Pa in about five and a half hours, most of it on a smooth expressway before the final climb into the mountains.',
      'The best months for green terraces are late summer, while autumn brings golden harvest colors. Winter can be foggy and cold, but the cloud-filled valleys are magical.',
      'Plan at least two nights so you have time for a village trek and a slow morning watching the clouds lift off the peaks.'
    ],
    tips: ['Morning departures give you daylight views on the climb.', 'Bring good walking shoes for trekking.', 'Weather changes fast — keep a rain layer handy.']
  },
  {
    id: 'nhatrang-beach', art: 'nhatrang', cat: 'Beach escapes', read: '5 min', date: '02 Nov 2026',
    title: 'Sun, sea and seafood: the Nha Trang coastal run',
    excerpt: 'Swap the airport queue for a comfortable coach along the coast and arrive right in the city center.',
    route: ['Ho Chi Minh City', 'Khanh Hoa (Nha Trang)'],
    body: [
      'Nha Trang is a favorite for long weekends, and coaches drop you close to the beachfront — no airport transfers needed.',
      'Day departures follow the coastline for part of the way, so grab a window seat on the left side for sea views as you approach the city.',
      'Once there, island-hop around the bay, try fresh grilled seafood by the water and finish with a sunset walk along the promenade.'
    ],
    tips: ['Left-side window seats catch the best coastal views.', 'Overnight trips save a hotel night.', 'Carry sunscreen and a refillable water bottle.']
  },
  {
    id: 'hue-heritage', art: 'hue', cat: 'Culture', read: '6 min', date: '20 Oct 2026',
    title: 'Đà Nẵng to Huế: a short ride into imperial history',
    excerpt: 'Just over two hours from the beach to the citadel — perfect for a day trip or a slow overnight stay.',
    route: ['Da Nang', 'Thua Thien Hue'],
    body: [
      'The Đà Nẵng – Huế route is one of the most scenic short trips in Vietnam, winding past lagoons and mountains before reaching the former imperial capital.',
      'In Huế, spend a morning inside the citadel, then take a slow boat on the Perfume River to visit royal tombs and pagodas.',
      'Food lovers should not leave without trying bún bò Huế and the city’s delicate royal-style cakes.'
    ],
    tips: ['Start early to beat the midday heat at the citadel.', 'Combine with Hội An for a three-city loop.', 'Dress modestly when visiting temples.']
  },
  {
    id: 'cantho-mekong', art: 'cantho', cat: 'Culture', read: '5 min', date: '05 Oct 2026',
    title: 'Floating markets and slow river life in Cần Thơ',
    excerpt: 'Three and a half hours from Saigon, the heart of the Mekong Delta wakes up before sunrise.',
    route: ['Ho Chi Minh City', 'Can Tho'],
    body: [
      'Cần Thơ is the gateway to the Mekong Delta. An afternoon coach from Ho Chi Minh City gets you there in time for dinner by the river.',
      'Set your alarm early: the floating markets are busiest just after dawn, when boats piled with fruit and vegetables gather on the water.',
      'Afterwards, cycle through orchards and canals, and stop for a bowl of hủ tiếu at a riverside stall.'
    ],
    tips: ['Book a boat tour the night before.', 'Bring small cash for market snacks.', 'Afternoon coaches avoid the morning city traffic.']
  },
  {
    id: 'haiphong-coast', art: 'haiphong', cat: 'Travel tips', read: '4 min', date: '22 Sep 2026',
    title: 'Hà Nội to Hải Phòng: the quickest coastal getaway in the north',
    excerpt: 'Under two hours on the expressway — and a gateway to Cát Bà and Hạ Long Bay.',
    route: ['Hanoi', 'Hai Phong'],
    body: [
      'Thanks to the expressway, Hải Phòng is now an easy hop from the capital, with frequent limousine departures throughout the day.',
      'The port city is known for its street food — try bánh đa cua, a hearty crab noodle soup — and its flame-tree-lined boulevards.',
      'From Hải Phòng you can continue by ferry to Cát Bà Island and the quieter corners of Lan Hạ Bay.'
    ],
    tips: ['Limousines run frequently — no need to book days ahead on weekdays.', 'Pair with a Cát Bà ferry for a longer trip.', 'Try local seafood near the harbor.']
  }
];
const BLOG_CATEGORIES = ['All', 'Route guides', 'Beach escapes', 'Culture', 'Travel tips'];

/* ---------- HELP CENTER ---------- */
const FAQ_GROUPS = [
  { name: 'Booking', icon: 'ticket', items: [
    ['How do I book a coach ticket?', 'Search your route and date on the home page, choose a trip, pick your seats on the seat map, enter passenger details and pay. Your QR e-ticket arrives instantly.'],
    ['Can I book seats for several people?', 'Yes. Select up to 9 seats in one booking — the total updates automatically as you add seats.'],
    ['Do I need to print my ticket?', 'No. Just show the QR e-ticket on your phone when you board.']
  ]},
  { name: 'Payments', icon: 'creditCard', items: [
    ['Which payment methods are accepted?', 'Bank cards, MoMo, ZaloPay, VietQR and Apple Pay / Google Pay, depending on your device.'],
    ['Are prices shown in VND?', 'Yes. All prices are shown in Vietnamese đồng, with taxes and fees displayed before you pay.'],
    ['How do promo codes work?', 'Enter the code on the passenger details step. The discount is applied before payment.']
  ]},
  { name: 'Changes & refunds', icon: 'wallet', items: [
    ['Can I cancel my booking?', 'Most trips can be cancelled for a full refund up to 24 hours before departure. See our Refund policy for details.'],
    ['How long does a refund take?', 'Refunds are usually returned to your original payment method within 3–5 business days.'],
    ['Can I change my travel date?', 'Many operators allow date changes. Open My Trips, select your booking and follow the change options.']
  ]},
  { name: 'On the trip', icon: 'bus', items: [
    ['How early should I arrive?', 'We recommend arriving at the pick-up point 20–30 minutes before departure.'],
    ['How much luggage can I bring?', 'Allowances vary by operator. Most include one large bag and one carry-on per passenger.'],
    ['What if my coach is late?', 'Contact our 24/7 hotline and we will check the latest status with the operator for you.']
  ]}
];

/* ---------- SAFETY ---------- */
const SAFETY_STANDARDS = [
  { icon: 'shield', title: 'Licensed operators only', desc: 'We check business and transport licenses before an operator can list trips.' },
  { icon: 'checkCircle', title: 'Vehicle checks', desc: 'Operators must keep vehicles inspected and maintained to national standards.' },
  { icon: 'user', title: 'Trained drivers', desc: 'Drivers hold the right license class and follow rest-time rules on long routes.' },
  { icon: 'mapPin', title: 'Trip tracking', desc: 'Live trip status helps riders and families know where the coach is.' },
  { icon: 'headphones', title: '24/7 incident line', desc: 'Report a problem any time and our team will act on it straight away.' },
  { icon: 'users', title: 'Rider feedback', desc: 'Reviews after every trip help us spot issues and hold operators to account.' }
];
const SAFETY_TIPS = [
  'Keep valuables and documents in your carry-on bag.',
  'Wear your seat belt whenever one is available.',
  'Share your trip details with a friend or family member.',
  'Check the plate number matches your e-ticket before boarding.',
  'Contact our hotline straight away if anything feels wrong.'
];

/* ---------- ACCESSIBILITY ---------- */
const ACCESSIBILITY_FEATURES = [
  { icon: 'zap', title: 'Keyboard friendly', desc: 'Main booking steps can be completed with a keyboard alone.' },
  { icon: 'globe', title: 'Clear language', desc: 'Short, plain wording in English and Vietnamese.' },
  { icon: 'smartphone', title: 'Works on any screen', desc: 'Layouts adapt from small phones to large desktop monitors.' },
  { icon: 'checkCircle', title: 'Readable contrast', desc: 'We aim for strong color contrast on text and controls.' }
];

/* ---------- LEGAL (BẢN MẪU) ---------- */
const LEGAL_DOCS = {
  privacy: [
    { h: 'Information we collect', p: ['When you book, we collect the details needed to issue your ticket, such as your name, phone number, email address and passenger details.', 'We also collect basic technical information — like device type and app version — to keep the service working well.'] },
    { h: 'How we use it', p: ['To issue tickets, send trip updates, provide customer support, prevent fraud and improve our service.', 'We share passenger details with the coach operator only as needed to carry out your trip.'] },
    { h: 'Your choices', p: ['You can update your details in your account, opt out of marketing messages at any time, and ask us to access or delete your personal data.'] },
    { h: 'Keeping data safe', p: ['We use encryption and access controls to protect your information and keep it only for as long as needed.'] },
    { h: 'Contact', p: ['Questions about privacy? Reach our team through the Help center.'] }
  ],
  terms: [
    { h: 'Using H Coach', p: ['H Coach is a booking platform that connects riders with independent coach and limousine operators. The operator is responsible for carrying out the trip.'] },
    { h: 'Bookings and tickets', p: ['A booking is confirmed once payment succeeds and your e-ticket is issued. Please check names, dates and routes before paying.'] },
    { h: 'Prices and payment', p: ['Prices are shown in VND and include applicable taxes and fees shown at checkout.'] },
    { h: 'Changes and cancellations', p: ['Changes and refunds follow our Refund policy and any specific rules shown for your trip.'] },
    { h: 'Rider conduct', p: ['Please follow operator and driver instructions, and treat staff and fellow passengers with respect.'] },
    { h: 'Liability', p: ['We work hard to keep information accurate, but schedules can change due to traffic, weather or operator decisions.'] }
  ],
  refund: [
    { h: 'Overview', p: ['Most trips booked on H Coach can be cancelled online from My Trips. The amount refunded depends on how close to departure you cancel.'] },
    { h: 'Refund timing', p: ['Approved refunds go back to your original payment method, usually within 3–5 business days.'] },
    { h: 'Operator cancellations', p: ['If an operator cancels your trip, you will receive a full refund or be offered an alternative departure.'] },
    { h: 'Promo codes', p: ['Discounts from promo codes are not refunded as cash; the refund is based on the amount you actually paid.'] }
  ]
};
// Bảng mức hoàn tiền (khớp với "Free cancellation up to 24h before departure" ở trang chủ)
const REFUND_TIERS = [
  { when: 'More than 24 hours before departure', refund: '100%', tone: 'good' },
  { when: '6 – 24 hours before departure', refund: '50%', tone: 'mid' },
  { when: 'Less than 6 hours / no-show', refund: 'Not refundable', tone: 'bad' }
];
