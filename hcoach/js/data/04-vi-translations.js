/* =========================================================================
 * 4. TỪ ĐIỂN TIẾNG VIỆT (bản dịch khi người dùng chọn "Tiếng Việt")
 * -------------------------------------------------------------------------
 * - Bên trái: chữ tiếng Anh đúng y như đang hiển thị trên web
 * - Bên phải: bản tiếng Việt
 * Muốn sửa câu chữ tiếng Việt: sửa ở đây. Chuỗi có số / ngày / mã ghế được
 * dịch bằng mẫu trong js/core/05b-i18n.js (không cần thêm vào đây).
 * ========================================================================= */

// Tên tỉnh thành có dấu (chỉ đổi phần hiển thị, dữ liệu bên trong giữ nguyên)
const VI_CITIES = {
  'An Giang': 'An Giang', 'Ba Ria - Vung Tau': 'Bà Rịa - Vũng Tàu', 'Bac Giang': 'Bắc Giang', 'Bac Kan': 'Bắc Kạn', 'Bac Lieu': 'Bạc Liêu',
  'Bac Ninh': 'Bắc Ninh', 'Ben Tre': 'Bến Tre', 'Binh Dinh (Quy Nhon)': 'Bình Định (Quy Nhơn)', 'Binh Duong': 'Bình Dương', 'Binh Phuoc': 'Bình Phước',
  'Binh Thuan (Mui Ne)': 'Bình Thuận (Mũi Né)', 'Ca Mau': 'Cà Mau', 'Can Tho': 'Cần Thơ', 'Cao Bang': 'Cao Bằng', 'Da Nang': 'Đà Nẵng',
  'Dak Lak (Buon Ma Thuot)': 'Đắk Lắk (Buôn Ma Thuột)', 'Dak Nong': 'Đắk Nông', 'Dien Bien': 'Điện Biên', 'Dong Nai': 'Đồng Nai', 'Dong Thap': 'Đồng Tháp',
  'Gia Lai (Pleiku)': 'Gia Lai (Pleiku)', 'Ha Giang': 'Hà Giang', 'Ha Nam': 'Hà Nam', 'Ha Tinh': 'Hà Tĩnh', 'Hai Duong': 'Hải Dương',
  'Hai Phong': 'Hải Phòng', 'Hanoi': 'Hà Nội', 'Hau Giang': 'Hậu Giang', 'Ho Chi Minh City': 'TP. Hồ Chí Minh', 'Hoa Binh': 'Hòa Bình',
  'Hung Yen': 'Hưng Yên', 'Khanh Hoa (Nha Trang)': 'Khánh Hòa (Nha Trang)', 'Kien Giang (Phu Quoc)': 'Kiên Giang (Phú Quốc)', 'Kon Tum': 'Kon Tum', 'Lai Chau': 'Lai Châu',
  'Lam Dong (Da Lat)': 'Lâm Đồng (Đà Lạt)', 'Lang Son': 'Lạng Sơn', 'Lao Cai (Sa Pa)': 'Lào Cai (Sa Pa)', 'Long An': 'Long An', 'Nam Dinh': 'Nam Định',
  'Nghe An (Vinh)': 'Nghệ An (Vinh)', 'Ninh Binh': 'Ninh Bình', 'Ninh Thuan (Phan Rang)': 'Ninh Thuận (Phan Rang)', 'Phu Tho': 'Phú Thọ', 'Phu Yen (Tuy Hoa)': 'Phú Yên (Tuy Hòa)',
  'Quang Binh (Dong Hoi)': 'Quảng Bình (Đồng Hới)', 'Quang Nam (Hoi An)': 'Quảng Nam (Hội An)', 'Quang Ngai': 'Quảng Ngãi', 'Quang Ninh (Ha Long)': 'Quảng Ninh (Hạ Long)', 'Quang Tri': 'Quảng Trị',
  'Soc Trang': 'Sóc Trăng', 'Son La': 'Sơn La', 'Tay Ninh': 'Tây Ninh', 'Thai Binh': 'Thái Bình', 'Thai Nguyen': 'Thái Nguyên',
  'Thanh Hoa': 'Thanh Hóa', 'Thua Thien Hue': 'Thừa Thiên Huế', 'Tien Giang': 'Tiền Giang', 'Tra Vinh': 'Trà Vinh', 'Tuyen Quang': 'Tuyên Quang',
  'Vinh Long': 'Vĩnh Long', 'Vinh Phuc': 'Vĩnh Phúc', 'Yen Bai': 'Yên Bái',
  // dạng rút gọn xuất hiện trên ô chọn nhanh, thẻ vé, bài blog…
  'Binh Thuan (Phan Thiet)': 'Bình Thuận (Phan Thiết)', 'An Giang (Chau Doc)': 'An Giang (Châu Đốc)', 'Kien Giang (Rach Gia)': 'Kiên Giang (Rạch Giá)',
  'Lao Cai': 'Lào Cai', 'Khanh Hoa': 'Khánh Hòa', 'HCMC': 'TP.HCM', 'Sa Pa': 'Sa Pa', 'Nha Trang': 'Nha Trang', 'Da Lat': 'Đà Lạt',
  'Hue': 'Huế', 'Ha Long Bay': 'Vịnh Hạ Long', 'Saigon': 'Sài Gòn', 'Lam Dong': 'Lâm Đồng'
};

// Tên bến xe có dấu (bến khác được dịch theo mẫu "Bến xe …")
const VI_STATIONS = {
  'New Mien Dong Bus Station': 'Bến xe Miền Đông Mới', 'My Dinh Bus Station': 'Bến xe Mỹ Đình', 'Da Nang Central Bus Station': 'Bến xe trung tâm Đà Nẵng',
  'Da Lat Intercity Bus Station': 'Bến xe liên tỉnh Đà Lạt', 'Sa Pa Bus Station': 'Bến xe Sa Pa', 'South Nha Trang Bus Station': 'Bến xe phía Nam Nha Trang',
  'Can Tho Central Bus Station': 'Bến xe trung tâm Cần Thơ', 'Vinh Niem Bus Station': 'Bến xe Vĩnh Niệm', 'South Hue Bus Station': 'Bến xe phía Nam Huế',
  'Vung Tau Bus Station': 'Bến xe Vũng Tàu', 'Bai Chay Bus Station': 'Bến xe Bãi Cháy', 'Hoi An Bus Station': 'Bến xe Hội An',
  'Rach Gia Bus Station': 'Bến xe Rạch Giá', 'North Vinh Bus Station': 'Bến xe Bắc Vinh', 'North Thanh Hoa Bus Station': 'Bến xe phía Bắc Thanh Hóa',
  'Quy Nhon Bus Station': 'Bến xe Quy Nhơn', 'South Buon Ma Thuot Bus Station': 'Bến xe phía Nam Buôn Ma Thuột', 'Duc Long Gia Lai Bus Station': 'Bến xe Đức Long Gia Lai',
  'North Phan Thiet Bus Station': 'Bến xe Bắc Phan Thiết', 'Ninh Binh Central Bus Station': 'Bến xe trung tâm Ninh Bình', 'Bien Hoa Bus Station': 'Bến xe Biên Hòa',
  'Binh Duong Bus Station': 'Bến xe Bình Dương', 'Long Xuyen Bus Station': 'Bến xe Long Xuyên', 'Ca Mau Bus Station': 'Bến xe Cà Mau',
  'Da Nang Central Bus Station': 'Bến xe trung tâm Đà Nẵng'
};

const VI_DICT = {
  /* ----- Header, menu, nút chung ----- */
  'Book Tickets': 'Đặt vé', 'Routes': 'Tuyến đường', 'Deals': 'Ưu đãi', 'Help': 'Trợ giúp', 'My Trips': 'Chuyến của tôi',
  'Log in / Sign up': 'Đăng nhập / Đăng ký', 'Menu': 'Menu', 'Home': 'Trang chủ', 'Back': 'Quay lại',
  'Welcome back': 'Chào mừng trở lại', 'Create account': 'Tạo tài khoản', 'Log in': 'Đăng nhập', 'Sign up': 'Đăng ký',
  'Full name (e.g. Minh Anh Nguyen)': 'Họ và tên (vd: Nguyễn Minh Anh)', 'Password': 'Mật khẩu', 'Email address': 'Địa chỉ email',
  'Click to log out': 'Bấm để đăng xuất', 'Breadcrumb': 'Đường dẫn',

  /* ----- Banner trang chủ ----- */
  'daily trips across Vietnam': 'chuyến mỗi ngày khắp Việt Nam', 'Book your Vietnam coach': 'Đặt vé xe khách Việt Nam',
  'ticket in': 'chỉ trong', '60 seconds': '60 giây',
  'Fast, affordable intercity travel across all 63 provinces on verified, premium Vietnamese coach & limousine operators. Instant QR e-tickets, flexible cancellation.':
    'Đi lại liên tỉnh nhanh chóng, giá hợp lý khắp 63 tỉnh thành cùng các nhà xe khách và limousine uy tín đã được xác minh. Vé điện tử QR tức thì, hủy vé linh hoạt.',
  'Provinces': 'Tỉnh thành', 'App rating': 'Điểm ứng dụng', 'Happy riders': 'Khách hài lòng',
  'E-ticket ready': 'Vé điện tử đã sẵn sàng', 'Seat 1C · QR sent': 'Ghế 1C · Đã gửi mã QR', 'Free Wi-Fi onboard': 'Wi-Fi miễn phí trên xe',
  'Limousine & sleeper': 'Limousine & giường nằm', 'H Coach Vietnam luxury intercity bus illustration': 'Minh họa xe khách liên tỉnh H Coach',

  /* ----- Ô tìm kiếm ----- */
  'From': 'Điểm đi', 'To': 'Điểm đến', 'Departure': 'Ngày đi', 'Return (optional)': 'Ngày về (không bắt buộc)', 'Passengers': 'Hành khách',
  'Search Trips': 'Tìm chuyến', 'Swap cities': 'Đổi chiều', 'Select city': 'Chọn thành phố',
  'Where from?': 'Bạn đi từ đâu?', 'Where to?': 'Bạn muốn đến đâu?', 'Choose from 63 provinces & cities': 'Chọn trong 63 tỉnh thành',
  'Search city, province or “Sai Gon”…': 'Tìm thành phố, tỉnh hoặc “Sài Gòn”…', 'Popular destinations': 'Điểm đến phổ biến',
  'All 63 provinces & cities': 'Tất cả 63 tỉnh thành', 'No matching province': 'Không tìm thấy tỉnh thành',
  'Try “Sai Gon”, “Da Lat” or “Ha Noi”': 'Thử gõ “Sài Gòn”, “Đà Lạt” hoặc “Hà Nội”',
  'Add date': 'Chọn ngày', 'One way': 'Một chiều', 'Today': 'Hôm nay', 'Tomorrow': 'Ngày mai', '+2 days': '+2 ngày',
  'Pick your travel day': 'Chọn ngày khởi hành', 'Optional': 'Không bắt buộc', 'Previous month': 'Tháng trước', 'Next month': 'Tháng sau',
  'January': 'Tháng 1', 'February': 'Tháng 2', 'March': 'Tháng 3', 'April': 'Tháng 4', 'May': 'Tháng 5', 'June': 'Tháng 6',
  'July': 'Tháng 7', 'August': 'Tháng 8', 'September': 'Tháng 9', 'October': 'Tháng 10', 'November': 'Tháng 11', 'December': 'Tháng 12',
  'Mo': 'T2', 'Tu': 'T3', 'We': 'T4', 'Th': 'T5', 'Fr': 'T6', 'Sa': 'T7', 'Su': 'CN',

  /* ----- Tuyến phổ biến ----- */
  'Trending routes': 'Tuyến đang hot', 'Popular routes in': 'Tuyến đường phổ biến tại', 'Vietnam': 'Việt Nam',
  'Thousands of daily departures on Vietnam’s most-traveled corridors': 'Hàng nghìn chuyến mỗi ngày trên những tuyến đông khách nhất Việt Nam',
  'View all routes': 'Xem tất cả tuyến', '★ Most Popular': '★ Phổ biến nhất', 'Most Popular': 'Phổ biến nhất', 'Hot Deal': 'Giá sốc',

  /* ----- Vì sao chọn H Coach ----- */
  'Why H Coach': 'Vì sao chọn H Coach', 'Why travelers choose': 'Vì sao hành khách chọn',
  'We make intercity travel across Vietnam feel effortless': 'Chúng tôi giúp việc đi lại liên tỉnh khắp Việt Nam thật nhẹ nhàng',
  'Instant e-ticket': 'Vé điện tử tức thì', 'Book and receive your QR ticket in seconds. No printing needed — just show your phone.': 'Đặt và nhận vé QR chỉ trong vài giây. Không cần in vé — chỉ cần đưa điện thoại.',
  'Verified operators': 'Nhà xe đã xác minh', 'Every Vietnamese coach partner is vetted for safety, licensing, and real rider reviews.': 'Mọi nhà xe đối tác đều được kiểm tra về an toàn, giấy phép và đánh giá thực tế của hành khách.',
  'Free cancellation': 'Hủy vé miễn phí', 'Cancel up to 24 hours before departure for a full refund, no questions asked.': 'Hủy trước giờ khởi hành 24 tiếng để được hoàn tiền 100%, không cần lý do.',
  '24/7 support': 'Hỗ trợ 24/7', 'Our bilingual support team is online around the clock for every step of your trip.': 'Đội ngũ hỗ trợ song ngữ luôn trực tuyến suốt ngày đêm, đồng hành cùng bạn trong mọi chặng đường.',
  'QR in seconds': 'QR trong vài giây', 'Safety vetted': 'Kiểm định an toàn', 'Full refund': 'Hoàn tiền 100%', 'Online 24/7': 'Trực tuyến 24/7',

  /* ----- Ưu đãi ----- */
  'Flash sale': 'Giảm giá chớp nhoáng', 'Current': 'Ưu đãi', 'deals': 'đang có', 'Click any promo code to copy and apply at checkout': 'Bấm vào mã để sao chép và dùng khi thanh toán',
  'Flash offers live · Ends soon': 'Ưu đãi đang diễn ra · Sắp kết thúc', '20% off your first booking': 'Giảm 20% cho lần đặt vé đầu tiên',
  'New to H Coach Vietnam? Save instantly on any intercity route.': 'Lần đầu dùng H Coach? Tiết kiệm ngay trên mọi tuyến liên tỉnh.',
  '15% off weekend Limousine travel': 'Giảm 15% xe Limousine cuối tuần', 'Travel Fri–Sun on any VIP Limousine coach nationwide.': 'Áp dụng thứ Sáu – Chủ nhật cho mọi xe Limousine VIP toàn quốc.',
  '50,000₫ off Ho Chi Minh City → Da Lat': 'Giảm 50.000₫ tuyến TP.HCM → Đà Lạt', 'Limited seats on our most-traveled highland corridor.': 'Số ghế có hạn trên tuyến cao nguyên đông khách nhất.',
  'OFF': 'GIẢM', '₫ OFF': '₫ GIẢM', '🔥 Hurry!': '🔥 Nhanh tay!', 'Copy': 'Sao chép', 'Copy code': 'Sao chép mã',
  'Weekend flash sale': 'Giảm giá cuối tuần',

  /* ----- Cách đặt vé ----- */
  'Easy as 1-2-3': 'Dễ như 1-2-3', 'How it': 'Đặt vé', 'works': 'thật dễ', 'Three simple steps from search to boarding': 'Ba bước đơn giản từ tìm chuyến đến lên xe',
  'Step 01': 'Bước 01', 'Step 02': 'Bước 02', 'Step 03': 'Bước 03',
  'Search your trip': 'Tìm chuyến xe', 'Enter your Vietnam route across 63 provinces, departure date, and passenger count.': 'Nhập tuyến đường trong 63 tỉnh thành, ngày đi và số hành khách.',
  'Choose your seat': 'Chọn ghế', 'Pick your preferred berth or recliner on the interactive lower or upper deck seat map.': 'Chọn giường hoặc ghế ngả yêu thích trên sơ đồ tầng dưới hoặc tầng trên.',
  'Pay and go': 'Thanh toán và lên đường', 'Pay securely via Card, MoMo, ZaloPay, VietQR, or Apple/Google Pay for an instant QR ticket.': 'Thanh toán an toàn bằng thẻ, MoMo, ZaloPay, VietQR hoặc Apple/Google Pay để nhận vé QR ngay.',
  'Card': 'Thẻ',

  /* ----- Nhận xét & đối tác ----- */
  'Rider stories': 'Câu chuyện hành khách', 'What riders': 'Hành khách', 'say': 'nói gì',
  'Stories from travelers across Vietnam — from the Mekong Delta to the northern mountains': 'Chia sẻ từ hành khách khắp Việt Nam — từ miền Tây sông nước đến núi rừng Tây Bắc',
  'Based on': 'Dựa trên', 'verified Vietnam trip reviews': 'đánh giá chuyến đi đã xác minh', 'Rider reviews': 'Đánh giá của hành khách',
  'Booked a sleeper coach from Ho Chi Minh City to Da Lat in under a minute. Picked my lower-deck berth, paid via VietQR, and boarded smoothly with the QR e-ticket!':
    'Đặt xe giường nằm từ TP.HCM đi Đà Lạt chưa tới một phút. Chọn giường tầng dưới, trả bằng VietQR và lên xe suôn sẻ với vé QR!',
  'Took the Sao Viet VIP Limousine from Hanoi to Sa Pa. Spacious reclining seats, fast Wi-Fi, USB charging at every seat, and a super smooth ride up the mountain.':
    'Đi Limousine VIP Sao Việt từ Hà Nội lên Sa Pa. Ghế ngả rộng rãi, Wi-Fi nhanh, ghế nào cũng có cổng sạc USB, xe chạy đèo cực êm.',
  'Transparent VND pricing with zero hidden fees. My Da Nang to Hue trip departed right on schedule and the driver was courteous and professional.':
    'Giá VND minh bạch, không phí ẩn. Chuyến Đà Nẵng – Huế khởi hành đúng giờ, tài xế lịch sự và chuyên nghiệp.',
  'Loved how easy it was to compare Phuong Trang and Thanh Buoi coaches to Nha Trang. The interactive seat map made choosing window seats effortless.':
    'Rất thích việc so sánh xe Phương Trang và Thành Bưởi đi Nha Trang quá dễ. Sơ đồ ghế giúp chọn ghế cạnh cửa sổ chẳng tốn công.',
  'I commute weekly between Ho Chi Minh City and Can Tho. Instant e-tickets and reliable departure times make H Coach my go-to booking platform.':
    'Tuần nào tôi cũng đi lại giữa TP.HCM và Cần Thơ. Vé điện tử tức thì và giờ chạy đúng hẹn khiến H Coach thành lựa chọn số một của tôi.',
  'Had to reschedule my Hanoi to Ha Long trip last minute—free cancellation over 24 hours before departure worked seamlessly. Great customer support!':
    'Phải đổi chuyến Hà Nội – Hạ Long vào phút chót — hủy miễn phí trước 24 tiếng diễn ra rất suôn sẻ. Chăm sóc khách hàng tuyệt vời!',
  'Our verified Vietnam operator partners': 'Nhà xe đối tác đã xác minh',

  /* ----- Banner app & footer ----- */
  'Now on iOS & Android': 'Đã có trên iOS & Android', 'Travel smarter with the': 'Đi lại thông minh hơn với', 'H Coach app': 'ứng dụng H Coach',
  "Manage bookings offline, track your coach live along Vietnam's highways, and unlock exclusive app-only fares on iOS and Android.":
    'Quản lý vé ngay cả khi ngoại tuyến, theo dõi xe trực tiếp trên mọi cung đường và nhận giá ưu đãi chỉ có trên ứng dụng iOS và Android.',
  'Offline QR tickets': 'Vé QR ngoại tuyến', 'Live coach tracking': 'Theo dõi xe trực tiếp', 'App-only fares': 'Giá riêng trên app',
  'Download on the': 'Tải về trên', 'Get it on': 'Tải trên', 'My trip': 'Chuyến của tôi', 'Live': 'Trực tiếp', 'Departs': 'Khởi hành',
  'Seat': 'Ghế', 'Deck': 'Tầng', 'Lower': 'Dưới', 'Coach arrives in': 'Xe đến sau', 'Ticket confirmed': 'Đã xác nhận vé',
  'Departure reminder set': 'Đã đặt nhắc giờ khởi hành', 'Scan to download': 'Quét để tải app',
  'Get travel deals in your inbox': 'Nhận ưu đãi du lịch qua email', 'Flash sales, new routes and holiday travel tips — once or twice a month.': 'Giảm giá chớp nhoáng, tuyến mới và mẹo đi lại dịp lễ — một hai lần mỗi tháng.',
  'Your email address': 'Địa chỉ email của bạn', 'Email address placeholder': 'Địa chỉ email', 'Subscribe': 'Đăng ký',
  "Vietnam's friendliest intercity coach booking platform.": 'Nền tảng đặt vé xe khách liên tỉnh thân thiện nhất Việt Nam.',
  'Secure payments': 'Thanh toán an toàn', 'Company': 'Công ty', 'Support': 'Hỗ trợ', 'Legal': 'Pháp lý',
  'About us': 'Về chúng tôi', 'Careers': 'Tuyển dụng', 'Press': 'Báo chí', 'Travel blog': 'Blog du lịch',
  '24/7 Hotline: 1900 6868': 'Tổng đài 24/7: 1900 6868', 'Help center': 'Trung tâm trợ giúp', 'Safety standards': 'Tiêu chuẩn an toàn', 'Accessibility': 'Hỗ trợ tiếp cận',
  'Privacy policy': 'Chính sách bảo mật', 'Terms of service': 'Điều khoản dịch vụ', 'Refund policy': 'Chính sách hoàn tiền',
  '© 2026 H Coach Vietnam. All rights reserved.': '© 2026 H Coach Việt Nam. Bảo lưu mọi quyền.', 'English (VN) — VND (₫)': 'Tiếng Việt — VND (₫)',

  /* ----- Kết quả tìm kiếm ----- */
  'Modify search': 'Sửa tìm kiếm', 'Filter': 'Bộ lọc', 'Filters': 'Bộ lọc', 'Bus type': 'Loại xe', 'Seater': 'Ghế ngồi', 'Sleeper': 'Giường nằm', 'VIP Limousine': 'Limousine VIP',
  'Max price': 'Giá tối đa', 'Amenities': 'Tiện ích', 'Wi-Fi': 'Wi-Fi', 'Power outlets': 'Ổ cắm sạc', 'Restroom': 'Nhà vệ sinh', 'Extra legroom': 'Chỗ để chân rộng', 'Coffee': 'Cà phê',
  'Reset filters': 'Xóa bộ lọc', 'Cheapest': 'Rẻ nhất', 'Earliest': 'Sớm nhất', 'Highest rated': 'Đánh giá cao nhất',
  'Best price': 'Giá tốt nhất', '★ Top rated': '★ Đánh giá cao', 'Top rated': 'Đánh giá cao', 'per person': 'mỗi khách', 'Select Seats': 'Chọn ghế',
  'More details': 'Xem chi tiết', 'Less details': 'Thu gọn', 'Pickup point': 'Điểm đón', 'Drop-off point': 'Điểm trả', 'Cancellation policy': 'Chính sách hủy vé',
  'Free cancellation up to 24h before departure. 50% refund within 24h.': 'Hủy miễn phí trước giờ khởi hành 24 tiếng. Hoàn 50% nếu hủy trong vòng 24 tiếng.',
  'No trips match your filters': 'Không có chuyến phù hợp bộ lọc', 'Try raising the max price or choosing another bus type.': 'Thử tăng giá tối đa hoặc chọn loại xe khác.',
  'Clear filters': 'Xóa bộ lọc', 'Apply filters (': 'Áp dụng bộ lọc (', 'trips': 'chuyến', 'trip': 'chuyến', 'found': 'tìm thấy',

  /* ----- Chọn ghế & thanh tiến trình ----- */
  'Seats': 'Ghế', 'Details': 'Thông tin', 'Payment': 'Thanh toán', 'Done': 'Hoàn tất',
  'Back to results': 'Về kết quả tìm kiếm', 'Back to seats': 'Về chọn ghế', 'Back to details': 'Về thông tin hành khách',
  'Choose your seats': 'Chọn ghế của bạn', 'Tap to select one or more seats (up to 9). Tap again to remove.': 'Bấm để chọn một hoặc nhiều ghế (tối đa 9). Bấm lần nữa để bỏ chọn.',
  'Lower deck': 'Tầng dưới', 'Upper deck': 'Tầng trên', 'Main cabin': 'Khoang chính', 'Available': 'Còn trống', 'Selected': 'Đã chọn', 'Booked': 'Đã có người',
  'Driver': 'Tài xế', 'Door': 'Cửa', 'Aisle': 'Lối đi', 'Rear': 'Đuôi xe',
  'Booking summary': 'Tóm tắt đặt vé', 'Selected seats': 'Ghế đã chọn', 'Pick a seat on the map to continue': 'Chọn ghế trên sơ đồ để tiếp tục',
  'Fare per seat': 'Giá mỗi ghế', 'Subtotal': 'Tạm tính', 'Continue': 'Tiếp tục', 'Free cancellation up to 24h before departure': 'Hủy miễn phí trước giờ khởi hành 24 tiếng',

  /* ----- Thông tin hành khách ----- */
  "Who's travelling?": 'Ai sẽ đi chuyến này?', "We'll send your QR e-ticket and trip updates to these details.": 'Chúng tôi sẽ gửi vé QR và thông báo chuyến đi tới thông tin này.',
  'Full name': 'Họ và tên', 'e.g. Minh Anh Nguyen': 'vd: Nguyễn Minh Anh', 'Phone number (+84)': 'Số điện thoại (+84)',
  'Secure checkout': 'Thanh toán bảo mật', 'Instant QR e-ticket': 'Vé QR tức thì', 'Free cancellation 24h': 'Hủy miễn phí 24h',
  'Have a promo code?': 'Bạn có mã giảm giá?', "Pick one of today's deals or type your own code.": 'Chọn một ưu đãi hôm nay hoặc nhập mã của bạn.',
  'Enter code': 'Nhập mã', 'Apply': 'Áp dụng', 'Remove': 'Gỡ bỏ', 'Continue to payment': 'Tiếp tục thanh toán',
  'Trip summary': 'Tóm tắt chuyến đi', 'Taxes & fees are shown on the next step.': 'Thuế và phí sẽ hiển thị ở bước tiếp theo.',

  /* ----- Thanh toán ----- */
  'How would you like to pay?': 'Bạn muốn thanh toán bằng cách nào?', 'Choose a payment method — your QR e-ticket is issued as soon as payment succeeds.': 'Chọn phương thức thanh toán — vé QR được phát hành ngay khi thanh toán thành công.',
  'Credit / Debit card': 'Thẻ tín dụng / ghi nợ', 'Visa, Mastercard, Napas': 'Visa, Mastercard, Napas', 'MoMo / ZaloPay': 'MoMo / ZaloPay', 'Instant 1-tap e-wallet': 'Ví điện tử một chạm',
  'VietQR Bank Transfer': 'Chuyển khoản VietQR', 'Scan with any VN bank app': 'Quét bằng mọi ứng dụng ngân hàng VN', 'Apple Pay / Google Pay': 'Apple Pay / Google Pay', 'Touch ID or Face ID': 'Touch ID hoặc Face ID',
  'Card holder': 'Chủ thẻ', 'Expires': 'Hết hạn', 'YOUR NAME': 'TÊN CỦA BẠN', 'Your CVV is never shown or stored on this card preview.': 'Mã CVV không bao giờ hiển thị hay được lưu trên thẻ minh họa này.',
  'Cardholder name': 'Tên chủ thẻ', 'Card number': 'Số thẻ', 'Expiry': 'Ngày hết hạn', 'MM / YY': 'MM / YY', 'CARD': 'THẺ',
  'Scan VietQR for instant bank transfer': 'Quét VietQR để chuyển khoản ngay', 'Amount': 'Số tiền', '· Supported by 40+ Vietnamese banks.': '· Hỗ trợ hơn 40 ngân hàng Việt Nam.',
  'Open your banking app': 'Mở ứng dụng ngân hàng', 'Choose “Scan QR” and point at the code': 'Chọn “Quét QR” và hướng camera vào mã', 'Confirm the amount — your ticket arrives instantly': 'Xác nhận số tiền — vé được gửi ngay lập tức',
  'Pay with MoMo / ZaloPay': 'Thanh toán bằng MoMo / ZaloPay', 'Pay with Apple Pay / Google Pay': 'Thanh toán bằng Apple Pay / Google Pay',
  'Press the pay button below and confirm the payment of': 'Bấm nút thanh toán bên dưới và xác nhận khoản thanh toán', 'in your e-wallet app.': 'trong ứng dụng ví điện tử.', 'in your device wallet.': 'trong ví trên thiết bị.',
  "I agree to H Coach Vietnam's": 'Tôi đồng ý với', 'Terms of Service': 'Điều khoản dịch vụ', 'Privacy Policy': 'Chính sách bảo mật', '&': 'và',
  'and confirm the passenger details are accurate.': 'của H Coach Việt Nam và xác nhận thông tin hành khách là chính xác.',
  'Processing payment…': 'Đang xử lý thanh toán…', '256-bit SSL encryption · PCI DSS compliant': 'Mã hóa SSL 256-bit · Tuân thủ PCI DSS',
  'Price breakdown': 'Chi tiết giá', 'VAT & service fees (8%)': 'VAT & phí dịch vụ (8%)', 'Total': 'Tổng cộng', 'Paying with': 'Thanh toán bằng',

  /* ----- Xác nhận & chuyến của tôi ----- */
  'Booking confirmed!': 'Đặt vé thành công!', 'Your e-ticket has been sent to': 'Vé điện tử đã được gửi tới', 'Booking ID': 'Mã đặt vé', 'Copy booking ID': 'Sao chép mã đặt vé',
  'Coach Vietnam': 'Coach Việt Nam', 'Confirmed': 'Đã xác nhận', 'Passenger': 'Hành khách', 'Departure date': 'Ngày khởi hành', 'Operator': 'Nhà xe', 'Total paid': 'Đã thanh toán',
  'Show this QR code at boarding': 'Đưa mã QR này khi lên xe', 'Download': 'Tải về', 'Share': 'Chia sẻ', 'Back to Home': 'Về trang chủ', 'Back to home': 'Về trang chủ', 'View My Trips': 'Xem chuyến của tôi',
  'Before you go': 'Trước khi lên đường', 'Arrive at the pick-up point 20–30 minutes before departure.': 'Có mặt tại điểm đón trước giờ khởi hành 20–30 phút.',
  'Have your QR e-ticket ready on your phone — no printing needed.': 'Chuẩn bị sẵn vé QR trên điện thoại — không cần in vé.',
  'Need to change plans? Our 24/7 team is in the': 'Cần đổi kế hoạch? Đội hỗ trợ 24/7 luôn sẵn sàng tại',
  'Your journeys': 'Hành trình của bạn', 'All your H Coach Vietnam bookings & QR e-tickets in one place': 'Mọi vé đã đặt và vé QR của bạn ở cùng một nơi',
  'upcoming': 'sắp đi', 'completed': 'đã đi', 'cancelled': 'đã hủy', 'Upcoming': 'Sắp đi', 'Completed': 'Đã đi', 'Cancelled': 'Đã hủy',
  'View e-ticket': 'Xem vé điện tử', 'Cancel trip': 'Hủy chuyến', 'Download E-Ticket': 'Tải vé điện tử',
  "You'll receive a full refund since your trip is more than 24h away. This action cannot be undone.": 'Bạn sẽ được hoàn tiền 100% vì chuyến đi còn hơn 24 tiếng nữa. Thao tác này không thể hoàn tác.',
  'Keep booking': 'Giữ vé', 'Yes, cancel': 'Đồng ý hủy', 'No cancelled trips': 'Chưa có chuyến đã hủy', 'No upcoming trips': 'Chưa có chuyến sắp đi', 'No completed trips': 'Chưa có chuyến đã đi',
  'Ready to explore Vietnam on your next intercity journey?': 'Sẵn sàng khám phá Việt Nam trong chuyến đi tiếp theo?', 'Browse routes': 'Xem các tuyến',

  /* ----- Khung trang thông tin ----- */
  'Ready for your next trip?': 'Sẵn sàng cho chuyến đi tiếp theo?', 'Compare coaches across 63 provinces and book your seat in about a minute.': 'So sánh nhà xe khắp 63 tỉnh thành và đặt ghế chỉ trong khoảng một phút.',
  'Find a coach': 'Tìm chuyến xe', 'Get help': 'Nhận trợ giúp', 'Read story': 'Đọc bài', 'Read release': 'Đọc thông cáo',

  /* About */
  'About H Coach': 'Về H Coach', 'Our story': 'Câu chuyện của chúng tôi',
  'We are making intercity travel across Vietnam simple, transparent and a little bit delightful.': 'Chúng tôi đang làm cho việc đi lại liên tỉnh khắp Việt Nam trở nên đơn giản, minh bạch và thú vị hơn một chút.',
  'Who we are': 'Chúng tôi là ai', 'From counter queues to one-minute bookings': 'Từ xếp hàng ở quầy đến đặt vé trong một phút',
  'H Coach started with a simple frustration: booking a bus between two Vietnamese cities meant phone calls, cash at the counter and hoping a seat was still there when you arrived.':
    'H Coach bắt đầu từ một nỗi bực mình rất đơn giản: muốn đặt xe giữa hai thành phố là phải gọi điện, trả tiền mặt ở quầy và cầu mong khi đến nơi vẫn còn ghế.',
  'Today we bring coach and limousine operators from all 63 provinces into one place — with live seat maps, clear VND prices and instant QR e-tickets — so planning a trip home for Tết or a weekend in Đà Lạt takes about a minute.':
    'Ngày nay chúng tôi đưa các nhà xe khách và limousine của cả 63 tỉnh thành về một nơi — với sơ đồ ghế trực tiếp, giá VND rõ ràng và vé QR tức thì — để việc lên kế hoạch về quê ăn Tết hay đi Đà Lạt cuối tuần chỉ mất khoảng một phút.',
  'Provinces connected': 'Tỉnh thành kết nối', 'Daily trips': 'Chuyến mỗi ngày',
  'What we believe': 'Điều chúng tôi tin', 'The values behind every booking': 'Giá trị đằng sau mỗi lần đặt vé',
  'Honest pricing': 'Giá trung thực', 'The price you see is the price you pay. No hidden fees at checkout.': 'Giá bạn thấy là giá bạn trả. Không phí ẩn khi thanh toán.',
  'Safety first': 'An toàn là trên hết', 'Every operator is checked before they can sell a single seat.': 'Mọi nhà xe đều được kiểm tra trước khi bán bất kỳ ghế nào.',
  'Real humans, 24/7': 'Người thật, 24/7', 'A bilingual support team that picks up — day, night and holidays.': 'Đội hỗ trợ song ngữ luôn nghe máy — ngày, đêm và cả ngày lễ.',
  'Proudly local': 'Tự hào Việt Nam', 'Built in Vietnam, for travel across Vietnam and the people who love it.': 'Xây dựng tại Việt Nam, cho những chuyến đi khắp Việt Nam và những người yêu mảnh đất này.',
  'Our journey': 'Chặng đường của chúng tôi', 'Milestones along the road': 'Những cột mốc trên đường',
  'The first route': 'Tuyến đầu tiên', 'Launched with a handful of operators on the Ho Chi Minh City – Đà Lạt corridor.': 'Ra mắt với vài nhà xe trên tuyến TP.HCM – Đà Lạt.',
  'North meets South': 'Nối liền Bắc Nam', 'Added Hà Nội departures to Sa Pa, Hạ Long and Hải Phòng.': 'Bổ sung chuyến từ Hà Nội đi Sa Pa, Hạ Long và Hải Phòng.',
  'Live seat maps': 'Sơ đồ ghế trực tiếp', 'Introduced interactive lower / upper deck seat selection and QR e-tickets.': 'Ra mắt chọn ghế tầng dưới / tầng trên và vé điện tử QR.',
  'All 63 provinces': 'Đủ 63 tỉnh thành', 'Coach and limousine trips bookable nationwide, in one app.': 'Đặt xe khách và limousine trên toàn quốc, chỉ trong một ứng dụng.',

  /* Careers */
  'Join the team': 'Gia nhập đội ngũ', 'Help millions of travelers get home, get away and get going — one smooth booking at a time.': 'Giúp hàng triệu hành khách về nhà, đi chơi và lên đường — bằng từng lần đặt vé suôn sẻ.',
  'Perks for people who keep Vietnam moving': 'Phúc lợi cho những người giữ cho Việt Nam luôn chuyển động',
  'Free travel credits': 'Tín dụng đi lại miễn phí', 'Explore Vietnam on us with yearly coach credits.': 'Khám phá Việt Nam với tín dụng đi xe hằng năm do công ty tặng.',
  'Flexible hours': 'Giờ làm linh hoạt', 'Hybrid working and core hours that fit real life.': 'Làm việc kết hợp và giờ làm cốt lõi phù hợp cuộc sống.',
  'Health cover': 'Bảo hiểm sức khỏe', 'Private health insurance for you and your family.': 'Bảo hiểm sức khỏe tư nhân cho bạn và gia đình.',
  'Learning budget': 'Ngân sách học tập', 'Courses, books and conferences to keep growing.': 'Khóa học, sách và hội thảo để không ngừng phát triển.',
  'Great office coffee': 'Cà phê văn phòng tuyệt hảo', 'Vietnamese phin coffee, every single morning.': 'Cà phê phin Việt Nam, sáng nào cũng có.',
  'Team trips': 'Du lịch cùng đội', 'Twice-yearly team getaways — by coach, of course.': 'Hai chuyến đi chơi cùng đội mỗi năm — tất nhiên là bằng xe khách.',
  'Open roles': 'Vị trí đang tuyển', 'Apply now': 'Ứng tuyển ngay',
  'Senior Frontend Engineer': 'Kỹ sư Frontend cấp cao', 'Backend Engineer (Payments)': 'Kỹ sư Backend (Thanh toán)', 'Product Designer': 'Nhà thiết kế sản phẩm',
  'Operator Partnerships Manager': 'Quản lý quan hệ nhà xe', 'Customer Support Specialist (EN/VI)': 'Chuyên viên chăm sóc khách hàng (Anh/Việt)', 'Data Analyst': 'Chuyên viên phân tích dữ liệu',
  'Engineering': 'Kỹ thuật', 'Design': 'Thiết kế', 'Partnerships': 'Đối tác', 'Data': 'Dữ liệu',
  'Full-time': 'Toàn thời gian', 'Shift-based': 'Theo ca', 'Hybrid · HCMC': 'Kết hợp · TP.HCM', 'Remote · Vietnam': 'Từ xa · Việt Nam', 'Hà Nội': 'Hà Nội', 'Đà Nẵng': 'Đà Nẵng',

  /* Press */
  'Press & media': 'Báo chí & truyền thông', 'Newsroom': 'Tin tức', 'Company announcements, brand assets and how to reach our communications team.': 'Thông báo của công ty, tài nguyên thương hiệu và cách liên hệ bộ phận truyền thông.',
  'Latest news': 'Tin mới nhất', 'Company announcements': 'Thông báo của công ty', 'Product': 'Sản phẩm', 'Holidays': 'Mùa lễ',
  'H Coach brings live seat maps to every sleeper route': 'H Coach đưa sơ đồ ghế trực tiếp lên mọi tuyến giường nằm', 'Riders can now pick lower or upper berths on all sleeper coaches before they pay.': 'Hành khách giờ có thể chọn giường tầng dưới hoặc tầng trên trên mọi xe giường nằm trước khi thanh toán.',
  'Coach booking now available in all 63 provinces': 'Đặt vé xe khách đã có mặt tại 63 tỉnh thành', 'With new partners in the Central Highlands and Mekong Delta, H Coach now covers the whole country.': 'Với các đối tác mới ở Tây Nguyên và miền Tây, H Coach nay đã phủ khắp cả nước.',
  'New limousine partners join for the summer season': 'Thêm nhà xe limousine mới cho mùa hè', 'More VIP limousine departures on popular beach and highland routes.': 'Thêm nhiều chuyến limousine VIP trên các tuyến biển và cao nguyên được yêu thích.',
  'Extra departures added for the Tết travel season': 'Tăng chuyến phục vụ mùa Tết', 'Additional trips and early-booking reminders to help families get home.': 'Thêm chuyến và nhắc đặt vé sớm để các gia đình kịp về quê.',
  'Brand assets': 'Tài nguyên thương hiệu', 'Colors that move': 'Những sắc màu chuyển động', 'Click a swatch to copy its color code.': 'Bấm vào ô màu để sao chép mã màu.',
  'H Coach Orange': 'Cam H Coach', 'Highway Navy': 'Xanh xa lộ', 'Night Sky': 'Bầu trời đêm', 'Rice Paper': 'Bánh tráng',
  'Media enquiries': 'Liên hệ báo chí', 'Writing a story about travel in Vietnam? Our communications team is happy to help with data, interviews and images.': 'Bạn đang viết bài về du lịch Việt Nam? Bộ phận truyền thông sẵn lòng hỗ trợ số liệu, phỏng vấn và hình ảnh.',
  'Contact press team': 'Liên hệ bộ phận báo chí',

  /* Blog */
  'Stories & guides': 'Câu chuyện & cẩm nang', 'Route guides, packing tips and local favorites from Vietnam’s most-loved coach corridors.': 'Cẩm nang tuyến đường, mẹo chuẩn bị hành lý và những điều thú vị trên các tuyến xe khách được yêu thích nhất Việt Nam.',
  'All': 'Tất cả', 'Route guides': 'Cẩm nang tuyến', 'Beach escapes': 'Đi biển', 'Culture': 'Văn hóa', 'Travel tips': 'Mẹo đi lại',
  'Back to all stories': 'Về tất cả bài viết', 'Take this trip': 'Đi chuyến này', 'See departures': 'Xem các chuyến', 'Quick tips': 'Mẹo nhanh',
  'Keep exploring': 'Khám phá thêm', 'More stories from the road': 'Thêm câu chuyện trên đường', 'No stories in this category yet.': 'Chưa có bài viết trong mục này.',
  'A cool-weather weekend in Đà Lạt by sleeper coach': 'Cuối tuần se lạnh ở Đà Lạt bằng xe giường nằm',
  'Leave Saigon after dinner, wake up to pine forests and misty lakes. Here is how to plan the perfect two days.': 'Rời Sài Gòn sau bữa tối, thức dậy giữa rừng thông và hồ sương. Đây là cách lên kế hoạch cho hai ngày trọn vẹn.',
  'The overnight sleeper from Ho Chi Minh City to Đà Lạt is one of the easiest weekend escapes in the south. You board after dinner, recline in your berth, and roll into the highlands around sunrise — just in time for a hot coffee by Xuân Hương Lake.':
    'Chuyến giường nằm đêm từ TP.HCM lên Đà Lạt là một trong những cách trốn phố cuối tuần dễ nhất ở phía Nam. Bạn lên xe sau bữa tối, ngả lưng trên giường và tới cao nguyên lúc bình minh — vừa kịp một ly cà phê nóng bên hồ Xuân Hương.',
  'Pick a lower-deck berth if you prefer less sway on the mountain passes, and bring a light jacket: mornings in Đà Lạt can drop well below what you are used to in the city.':
    'Hãy chọn giường tầng dưới nếu bạn muốn ít chao đảo khi qua đèo, và mang theo áo khoác mỏng: buổi sáng ở Đà Lạt lạnh hơn nhiều so với thành phố.',
  'Spend day one wandering the night market, flower gardens and hillside cafés. On day two, head out early to the waterfalls and coffee farms before catching an afternoon coach back.':
    'Ngày đầu dạo chợ đêm, vườn hoa và các quán cà phê trên đồi. Ngày thứ hai đi sớm tới thác nước và đồi cà phê trước khi bắt xe chiều trở về.',
  'Book Friday night departures early — they fill up fast.': 'Đặt sớm chuyến tối thứ Sáu — rất nhanh hết chỗ.', 'Choose a lower berth for a smoother ride on the passes.': 'Chọn giường tầng dưới để qua đèo êm hơn.', 'Pack layers; highland evenings are chilly.': 'Mang nhiều lớp áo; buổi tối trên cao nguyên khá lạnh.',
  'Hà Nội to Sa Pa: rice terraces, clouds and mountain air': 'Hà Nội – Sa Pa: ruộng bậc thang, mây trời và khí núi',
  'The new expressway makes Sa Pa an easy trip from the capital. Here is what to know before you go.': 'Cao tốc mới giúp đi Sa Pa từ thủ đô thật dễ dàng. Đây là những điều cần biết trước khi đi.',
  'Limousine and sleeper coaches now link Hà Nội and Sa Pa in about five and a half hours, most of it on a smooth expressway before the final climb into the mountains.':
    'Xe limousine và giường nằm giờ nối Hà Nội với Sa Pa trong khoảng năm tiếng rưỡi, phần lớn trên cao tốc êm ái trước đoạn leo dốc cuối cùng vào núi.',
  'The best months for green terraces are late summer, while autumn brings golden harvest colors. Winter can be foggy and cold, but the cloud-filled valleys are magical.':
    'Ruộng bậc thang xanh đẹp nhất vào cuối hè, còn mùa thu mang sắc vàng mùa gặt. Mùa đông có thể nhiều sương và lạnh, nhưng thung lũng ngập mây thì đẹp như mơ.',
  'Plan at least two nights so you have time for a village trek and a slow morning watching the clouds lift off the peaks.': 'Hãy ở ít nhất hai đêm để có thời gian đi bộ qua các bản làng và thong thả ngắm mây tan trên đỉnh núi.',
  'Morning departures give you daylight views on the climb.': 'Đi chuyến sáng để ngắm cảnh lúc leo đèo.', 'Bring good walking shoes for trekking.': 'Mang giày đi bộ tốt để trekking.', 'Weather changes fast — keep a rain layer handy.': 'Thời tiết thay đổi nhanh — luôn mang theo áo mưa.',
  'Sun, sea and seafood: the Nha Trang coastal run': 'Nắng, biển và hải sản: chuyến xe ven biển Nha Trang',
  'Swap the airport queue for a comfortable coach along the coast and arrive right in the city center.': 'Thay vì xếp hàng ở sân bay, hãy chọn xe khách êm ái dọc bờ biển và xuống ngay trung tâm thành phố.',
  'Nha Trang is a favorite for long weekends, and coaches drop you close to the beachfront — no airport transfers needed.': 'Nha Trang là điểm đến quen thuộc dịp cuối tuần dài, và xe khách đưa bạn đến gần bãi biển — không cần di chuyển từ sân bay.',
  'Day departures follow the coastline for part of the way, so grab a window seat on the left side for sea views as you approach the city.': 'Chuyến ban ngày chạy dọc bờ biển một đoạn, nên hãy chọn ghế cạnh cửa sổ bên trái để ngắm biển khi gần đến thành phố.',
  'Once there, island-hop around the bay, try fresh grilled seafood by the water and finish with a sunset walk along the promenade.': 'Đến nơi, hãy đi tham quan các đảo trong vịnh, thưởng thức hải sản nướng bên bờ biển và kết thúc bằng một buổi dạo bộ ngắm hoàng hôn.',
  'Left-side window seats catch the best coastal views.': 'Ghế cửa sổ bên trái ngắm biển đẹp nhất.', 'Overnight trips save a hotel night.': 'Đi chuyến đêm để tiết kiệm một đêm khách sạn.', 'Carry sunscreen and a refillable water bottle.': 'Mang kem chống nắng và bình nước cá nhân.',
  'Đà Nẵng to Huế: a short ride into imperial history': 'Đà Nẵng – Huế: chuyến xe ngắn về miền cố đô',
  'Just over two hours from the beach to the citadel — perfect for a day trip or a slow overnight stay.': 'Chỉ hơn hai tiếng từ biển đến Đại Nội — hoàn hảo cho chuyến đi trong ngày hoặc nghỉ lại một đêm.',
  'The Đà Nẵng – Huế route is one of the most scenic short trips in Vietnam, winding past lagoons and mountains before reaching the former imperial capital.': 'Tuyến Đà Nẵng – Huế là một trong những chuyến đi ngắn đẹp nhất Việt Nam, uốn lượn qua đầm phá và núi non trước khi tới cố đô.',
  'In Huế, spend a morning inside the citadel, then take a slow boat on the Perfume River to visit royal tombs and pagodas.': 'Ở Huế, hãy dành một buổi sáng trong Đại Nội, rồi đi thuyền chậm trên sông Hương thăm lăng tẩm và chùa chiền.',
  'Food lovers should not leave without trying bún bò Huế and the city’s delicate royal-style cakes.': 'Người mê ẩm thực đừng rời đi mà chưa thử bún bò Huế và các loại bánh cung đình tinh tế.',
  'Start early to beat the midday heat at the citadel.': 'Đi sớm để tránh nắng trưa ở Đại Nội.', 'Combine with Hội An for a three-city loop.': 'Kết hợp với Hội An thành hành trình ba thành phố.', 'Dress modestly when visiting temples.': 'Ăn mặc kín đáo khi vào chùa chiền.',
  'Floating markets and slow river life in Cần Thơ': 'Chợ nổi và nhịp sống sông nước ở Cần Thơ',
  'Three and a half hours from Saigon, the heart of the Mekong Delta wakes up before sunrise.': 'Cách Sài Gòn ba tiếng rưỡi, trái tim miền Tây thức giấc từ trước bình minh.',
  'Cần Thơ is the gateway to the Mekong Delta. An afternoon coach from Ho Chi Minh City gets you there in time for dinner by the river.': 'Cần Thơ là cửa ngõ miền Tây. Đi xe chiều từ TP.HCM là kịp ăn tối bên bờ sông.',
  'Set your alarm early: the floating markets are busiest just after dawn, when boats piled with fruit and vegetables gather on the water.': 'Hãy đặt báo thức sớm: chợ nổi đông nhất ngay sau bình minh, khi những chiếc ghe chở đầy trái cây, rau củ tụ họp trên sông.',
  'Afterwards, cycle through orchards and canals, and stop for a bowl of hủ tiếu at a riverside stall.': 'Sau đó, đạp xe qua vườn trái cây và kênh rạch, rồi dừng lại ăn tô hủ tiếu ở quán ven sông.',
  'Book a boat tour the night before.': 'Đặt tour thuyền từ tối hôm trước.', 'Bring small cash for market snacks.': 'Mang tiền lẻ để mua đồ ăn ở chợ.', 'Afternoon coaches avoid the morning city traffic.': 'Đi xe chiều để tránh kẹt xe buổi sáng.',
  'Hà Nội to Hải Phòng: the quickest coastal getaway in the north': 'Hà Nội – Hải Phòng: chuyến ra biển nhanh nhất miền Bắc',
  'Under two hours on the expressway — and a gateway to Cát Bà and Hạ Long Bay.': 'Chưa đầy hai tiếng trên cao tốc — và là cửa ngõ đến Cát Bà, vịnh Hạ Long.',
  'Thanks to the expressway, Hải Phòng is now an easy hop from the capital, with frequent limousine departures throughout the day.': 'Nhờ cao tốc, Hải Phòng giờ chỉ cách thủ đô một quãng ngắn, với nhiều chuyến limousine suốt cả ngày.',
  'The port city is known for its street food — try bánh đa cua, a hearty crab noodle soup — and its flame-tree-lined boulevards.': 'Thành phố cảng nổi tiếng với ẩm thực đường phố — hãy thử bánh đa cua đậm đà — và những con đường rợp bóng phượng đỏ.',
  'From Hải Phòng you can continue by ferry to Cát Bà Island and the quieter corners of Lan Hạ Bay.': 'Từ Hải Phòng bạn có thể đi phà ra đảo Cát Bà và những góc yên bình của vịnh Lan Hạ.',
  'Limousines run frequently — no need to book days ahead on weekdays.': 'Limousine chạy liên tục — ngày thường không cần đặt trước nhiều ngày.', 'Pair with a Cát Bà ferry for a longer trip.': 'Kết hợp đi phà Cát Bà cho chuyến đi dài hơn.', 'Try local seafood near the harbor.': 'Thử hải sản địa phương gần bến cảng.',

  /* Help center */
  'We’re here 24/7': 'Luôn sẵn sàng 24/7', 'Find quick answers about bookings, payments, changes and your trip — or talk to our team any time.': 'Tìm câu trả lời nhanh về đặt vé, thanh toán, đổi vé và chuyến đi — hoặc trò chuyện với đội ngũ bất cứ lúc nào.',
  'Search for answers — e.g. refund, luggage, payment': 'Tìm câu trả lời — vd: hoàn tiền, hành lý, thanh toán', 'Search help articles': 'Tìm bài trợ giúp',
  'Booking': 'Đặt vé', 'Payments': 'Thanh toán', 'Changes & refunds': 'Đổi vé & hoàn tiền', 'On the trip': 'Trong chuyến đi',
  'How do I book a coach ticket?': 'Làm sao để đặt vé xe khách?', 'Search your route and date on the home page, choose a trip, pick your seats on the seat map, enter passenger details and pay. Your QR e-ticket arrives instantly.': 'Tìm tuyến và ngày đi ở trang chủ, chọn chuyến, chọn ghế trên sơ đồ, nhập thông tin hành khách và thanh toán. Vé QR được gửi ngay lập tức.',
  'Can I book seats for several people?': 'Tôi có thể đặt ghế cho nhiều người không?', 'Yes. Select up to 9 seats in one booking — the total updates automatically as you add seats.': 'Có. Bạn chọn tối đa 9 ghế trong một lần đặt — tổng tiền tự cập nhật khi thêm ghế.',
  'Do I need to print my ticket?': 'Tôi có cần in vé không?', 'No. Just show the QR e-ticket on your phone when you board.': 'Không. Chỉ cần đưa vé QR trên điện thoại khi lên xe.',
  'Which payment methods are accepted?': 'Chấp nhận những phương thức thanh toán nào?', 'Bank cards, MoMo, ZaloPay, VietQR and Apple Pay / Google Pay, depending on your device.': 'Thẻ ngân hàng, MoMo, ZaloPay, VietQR và Apple Pay / Google Pay tùy thiết bị.',
  'Are prices shown in VND?': 'Giá có hiển thị bằng VND không?', 'Yes. All prices are shown in Vietnamese đồng, with taxes and fees displayed before you pay.': 'Có. Mọi giá đều tính bằng đồng Việt Nam, thuế và phí được hiển thị trước khi thanh toán.',
  'How do promo codes work?': 'Mã giảm giá dùng thế nào?', 'Enter the code on the passenger details step. The discount is applied before payment.': 'Nhập mã ở bước thông tin hành khách. Giảm giá được trừ trước khi thanh toán.',
  'Can I cancel my booking?': 'Tôi có thể hủy vé không?', 'Most trips can be cancelled for a full refund up to 24 hours before departure. See our Refund policy for details.': 'Phần lớn chuyến có thể hủy và hoàn tiền 100% trước giờ khởi hành 24 tiếng. Xem Chính sách hoàn tiền để biết chi tiết.',
  'How long does a refund take?': 'Hoàn tiền mất bao lâu?', 'Refunds are usually returned to your original payment method within 3–5 business days.': 'Tiền thường được hoàn về phương thức thanh toán ban đầu trong 3–5 ngày làm việc.',
  'Can I change my travel date?': 'Tôi có thể đổi ngày đi không?', 'Many operators allow date changes. Open My Trips, select your booking and follow the change options.': 'Nhiều nhà xe cho phép đổi ngày. Mở Chuyến của tôi, chọn vé và làm theo hướng dẫn đổi vé.',
  'How early should I arrive?': 'Tôi nên đến sớm bao lâu?', 'We recommend arriving at the pick-up point 20–30 minutes before departure.': 'Bạn nên có mặt tại điểm đón trước giờ khởi hành 20–30 phút.',
  'How much luggage can I bring?': 'Tôi được mang bao nhiêu hành lý?', 'Allowances vary by operator. Most include one large bag and one carry-on per passenger.': 'Tùy nhà xe. Thông thường mỗi khách được một vali lớn và một túi xách tay.',
  'What if my coach is late?': 'Nếu xe đến trễ thì sao?', 'Contact our 24/7 hotline and we will check the latest status with the operator for you.': 'Hãy gọi tổng đài 24/7, chúng tôi sẽ kiểm tra tình trạng mới nhất với nhà xe cho bạn.',
  'No answers match your search. Try another word or contact us below.': 'Không có câu trả lời phù hợp. Hãy thử từ khác hoặc liên hệ chúng tôi bên dưới.',
  'Still need help?': 'Vẫn cần trợ giúp?', 'Talk to a real person, any time': 'Trò chuyện với người thật, bất cứ lúc nào',
  '24/7 Hotline': 'Tổng đài 24/7', 'Day, night and public holidays.': 'Ngày, đêm và cả ngày lễ.', 'Live chat': 'Chat trực tuyến', 'Average reply in under 2 minutes.': 'Phản hồi trung bình dưới 2 phút.',
  'Start chat': 'Bắt đầu chat', 'Email support': 'Hỗ trợ qua email', 'We reply within 24 hours.': 'Chúng tôi phản hồi trong vòng 24 giờ.', 'Send a message': 'Gửi tin nhắn',

  /* Safety */
  'Ride with confidence': 'Yên tâm trên mọi chuyến xe', 'How we vet operators, what we expect on every trip, and how to travel safely with H Coach.': 'Cách chúng tôi kiểm tra nhà xe, yêu cầu cho mỗi chuyến đi và cách đi lại an toàn cùng H Coach.',
  'Our standards': 'Tiêu chuẩn của chúng tôi', 'What every operator must meet': 'Điều mọi nhà xe phải đáp ứng',
  'Licensed operators only': 'Chỉ nhà xe có giấy phép', 'We check business and transport licenses before an operator can list trips.': 'Chúng tôi kiểm tra giấy phép kinh doanh và vận tải trước khi nhà xe được đăng chuyến.',
  'Vehicle checks': 'Kiểm tra phương tiện', 'Operators must keep vehicles inspected and maintained to national standards.': 'Nhà xe phải đăng kiểm và bảo dưỡng xe theo tiêu chuẩn quốc gia.',
  'Trained drivers': 'Tài xế được đào tạo', 'Drivers hold the right license class and follow rest-time rules on long routes.': 'Tài xế có bằng lái đúng hạng và tuân thủ quy định nghỉ ngơi trên tuyến dài.',
  'Trip tracking': 'Theo dõi chuyến đi', 'Live trip status helps riders and families know where the coach is.': 'Trạng thái chuyến trực tiếp giúp hành khách và người thân biết xe đang ở đâu.',
  '24/7 incident line': 'Đường dây sự cố 24/7', 'Report a problem any time and our team will act on it straight away.': 'Báo sự cố bất cứ lúc nào và đội ngũ sẽ xử lý ngay lập tức.',
  'Rider feedback': 'Phản hồi của hành khách', 'Reviews after every trip help us spot issues and hold operators to account.': 'Đánh giá sau mỗi chuyến giúp chúng tôi phát hiện vấn đề và yêu cầu nhà xe chịu trách nhiệm.',
  'Travel smart': 'Đi lại thông minh', 'Simple tips for a safe journey': 'Mẹo đơn giản cho chuyến đi an toàn',
  'Keep valuables and documents in your carry-on bag.': 'Giữ đồ giá trị và giấy tờ trong túi xách tay.', 'Wear your seat belt whenever one is available.': 'Thắt dây an toàn khi xe có trang bị.',
  'Share your trip details with a friend or family member.': 'Chia sẻ thông tin chuyến đi với bạn bè hoặc người thân.', 'Check the plate number matches your e-ticket before boarding.': 'Kiểm tra biển số xe khớp với vé điện tử trước khi lên xe.',
  'Contact our hotline straight away if anything feels wrong.': 'Gọi ngay tổng đài nếu thấy có điều gì bất thường.',
  'Report a safety concern': 'Báo cáo vấn đề an toàn', 'If something on your trip doesn’t feel right, tell us straight away. Our incident team is available 24/7.': 'Nếu có điều gì không ổn trong chuyến đi, hãy báo ngay cho chúng tôi. Đội xử lý sự cố trực 24/7.',
  'Contact support': 'Liên hệ hỗ trợ',

  /* Accessibility */
  'Travel for everyone': 'Đi lại cho mọi người', 'Our commitment to making booking and travelling with H Coach work for every rider.': 'Cam kết của chúng tôi để mọi hành khách đều có thể đặt vé và đi lại cùng H Coach.',
  'Our commitment': 'Cam kết của chúng tôi', 'Travel should work for everyone': 'Ai cũng xứng đáng được đi lại dễ dàng',
  'We want every rider to be able to search, book and travel with confidence. We design our website and app with accessibility in mind and keep improving based on feedback.': 'Chúng tôi muốn mọi hành khách đều có thể tìm chuyến, đặt vé và đi lại tự tin. Website và ứng dụng được thiết kế chú trọng khả năng tiếp cận và liên tục cải thiện dựa trên góp ý.',
  'If you need help booking or have specific travel needs — such as extra assistance boarding — contact our team before your trip and we will work with the operator to help.': 'Nếu bạn cần hỗ trợ đặt vé hoặc có nhu cầu đặc biệt — như cần giúp đỡ khi lên xe — hãy liên hệ trước chuyến đi, chúng tôi sẽ phối hợp với nhà xe để hỗ trợ.',
  'Need assistance?': 'Cần hỗ trợ?', 'Our support team can book on your behalf and pass special requests to the operator.': 'Đội hỗ trợ có thể đặt vé giúp bạn và chuyển yêu cầu đặc biệt đến nhà xe.', 'Contact us': 'Liên hệ chúng tôi',
  'What we do': 'Chúng tôi làm gì', 'Accessibility features': 'Tính năng hỗ trợ tiếp cận',
  'Keyboard friendly': 'Thân thiện với bàn phím', 'Main booking steps can be completed with a keyboard alone.': 'Các bước đặt vé chính có thể hoàn tất chỉ bằng bàn phím.',
  'Clear language': 'Ngôn ngữ rõ ràng', 'Short, plain wording in English and Vietnamese.': 'Câu chữ ngắn gọn, dễ hiểu bằng tiếng Anh và tiếng Việt.',
  'Works on any screen': 'Hiển thị tốt trên mọi màn hình', 'Layouts adapt from small phones to large desktop monitors.': 'Bố cục tự điều chỉnh từ điện thoại nhỏ đến màn hình máy tính lớn.',
  'Readable contrast': 'Độ tương phản dễ đọc', 'We aim for strong color contrast on text and controls.': 'Chúng tôi hướng tới độ tương phản màu rõ ràng cho chữ và nút bấm.',

  /* Legal */
  'What information we collect, why we collect it, and the choices you have.': 'Chúng tôi thu thập thông tin gì, vì sao thu thập và bạn có những lựa chọn nào.',
  'The rules that apply when you search, book and travel with H Coach.': 'Các quy định áp dụng khi bạn tìm chuyến, đặt vé và đi lại cùng H Coach.',
  'How cancellations, changes and refunds work — in plain language.': 'Cách hủy vé, đổi vé và hoàn tiền — giải thích dễ hiểu.',
  'Sample policy text for demonstration. Please have it reviewed by a qualified legal advisor before publishing.': 'Nội dung chính sách mẫu để minh họa. Vui lòng nhờ chuyên gia pháp lý rà soát trước khi công bố.',
  'On this page': 'Trong trang này',
  'Information we collect': 'Thông tin chúng tôi thu thập', 'When you book, we collect the details needed to issue your ticket, such as your name, phone number, email address and passenger details.': 'Khi bạn đặt vé, chúng tôi thu thập thông tin cần thiết để xuất vé, như họ tên, số điện thoại, email và thông tin hành khách.',
  'We also collect basic technical information — like device type and app version — to keep the service working well.': 'Chúng tôi cũng thu thập thông tin kỹ thuật cơ bản — như loại thiết bị và phiên bản ứng dụng — để dịch vụ hoạt động ổn định.',
  'How we use it': 'Cách chúng tôi sử dụng', 'To issue tickets, send trip updates, provide customer support, prevent fraud and improve our service.': 'Để xuất vé, gửi cập nhật chuyến đi, hỗ trợ khách hàng, phòng chống gian lận và cải thiện dịch vụ.',
  'We share passenger details with the coach operator only as needed to carry out your trip.': 'Chúng tôi chỉ chia sẻ thông tin hành khách với nhà xe ở mức cần thiết để thực hiện chuyến đi.',
  'Your choices': 'Lựa chọn của bạn', 'You can update your details in your account, opt out of marketing messages at any time, and ask us to access or delete your personal data.': 'Bạn có thể cập nhật thông tin trong tài khoản, từ chối nhận tin tiếp thị bất cứ lúc nào và yêu cầu truy cập hoặc xóa dữ liệu cá nhân.',
  'Keeping data safe': 'Bảo vệ dữ liệu', 'We use encryption and access controls to protect your information and keep it only for as long as needed.': 'Chúng tôi dùng mã hóa và kiểm soát truy cập để bảo vệ thông tin, chỉ lưu giữ trong thời gian cần thiết.',
  'Contact': 'Liên hệ', 'Questions about privacy? Reach our team through the Help center.': 'Có câu hỏi về quyền riêng tư? Hãy liên hệ đội ngũ qua Trung tâm trợ giúp.',
  'Using H Coach': 'Sử dụng H Coach', 'H Coach is a booking platform that connects riders with independent coach and limousine operators. The operator is responsible for carrying out the trip.': 'H Coach là nền tảng đặt vé kết nối hành khách với các nhà xe khách và limousine độc lập. Nhà xe chịu trách nhiệm thực hiện chuyến đi.',
  'Bookings and tickets': 'Đặt vé và vé', 'A booking is confirmed once payment succeeds and your e-ticket is issued. Please check names, dates and routes before paying.': 'Vé được xác nhận khi thanh toán thành công và vé điện tử được phát hành. Vui lòng kiểm tra tên, ngày và tuyến trước khi thanh toán.',
  'Prices and payment': 'Giá và thanh toán', 'Prices are shown in VND and include applicable taxes and fees shown at checkout.': 'Giá hiển thị bằng VND, đã gồm các loại thuế và phí hiển thị khi thanh toán.',
  'Changes and cancellations': 'Đổi và hủy vé', 'Changes and refunds follow our Refund policy and any specific rules shown for your trip.': 'Việc đổi vé và hoàn tiền tuân theo Chính sách hoàn tiền và quy định riêng hiển thị cho chuyến đi.',
  'Rider conduct': 'Ứng xử của hành khách', 'Please follow operator and driver instructions, and treat staff and fellow passengers with respect.': 'Vui lòng làm theo hướng dẫn của nhà xe, tài xế và tôn trọng nhân viên cũng như hành khách khác.',
  'Liability': 'Trách nhiệm', 'We work hard to keep information accurate, but schedules can change due to traffic, weather or operator decisions.': 'Chúng tôi luôn cố gắng giữ thông tin chính xác, nhưng lịch trình có thể thay đổi do giao thông, thời tiết hoặc quyết định của nhà xe.',
  'Overview': 'Tổng quan', 'Most trips booked on H Coach can be cancelled online from My Trips. The amount refunded depends on how close to departure you cancel.': 'Phần lớn chuyến đặt trên H Coach có thể hủy trực tuyến trong Chuyến của tôi. Số tiền hoàn lại tùy thuộc thời điểm hủy so với giờ khởi hành.',
  'Refund timing': 'Thời gian hoàn tiền', 'Approved refunds go back to your original payment method, usually within 3–5 business days.': 'Khoản hoàn tiền được duyệt sẽ trả về phương thức thanh toán ban đầu, thường trong 3–5 ngày làm việc.',
  'Operator cancellations': 'Nhà xe hủy chuyến', 'If an operator cancels your trip, you will receive a full refund or be offered an alternative departure.': 'Nếu nhà xe hủy chuyến, bạn sẽ được hoàn tiền 100% hoặc được đề xuất chuyến thay thế.',
  'Promo codes': 'Mã giảm giá', 'Discounts from promo codes are not refunded as cash; the refund is based on the amount you actually paid.': 'Phần giảm giá từ mã khuyến mãi không được hoàn thành tiền mặt; số tiền hoàn dựa trên số bạn đã thực trả.',
  'More than 24 hours before departure': 'Trước giờ khởi hành hơn 24 tiếng', '6 – 24 hours before departure': 'Trước giờ khởi hành 6 – 24 tiếng',
  'Less than 6 hours / no-show': 'Dưới 6 tiếng / không đến', 'Not refundable': 'Không hoàn tiền',

  /* ----- Thông báo (toast) ----- */
  'Full press release coming soon.': 'Bản thông cáo đầy đủ sẽ sớm ra mắt.',
  'H Coach for Android — Google Play link copied!': 'Đã sao chép liên kết H Coach trên Google Play!',
  'H Coach for iOS — App Store link copied!': 'Đã sao chép liên kết H Coach trên App Store!',
  'Invalid promo code. Try FIRSTRIDE, WEEKEND15, or DALAT50K.': 'Mã giảm giá không hợp lệ. Thử FIRSTRIDE, WEEKEND15 hoặc DALAT50K.',
  'Live chat is opening… a support agent will join shortly.': 'Đang mở chat… nhân viên hỗ trợ sẽ tham gia ngay.',
  'Please agree to the Terms of Service.': 'Vui lòng đồng ý với Điều khoản dịch vụ.',
  'Please select a departure date.': 'Vui lòng chọn ngày đi.',
  'Please select both origin and destination.': 'Vui lòng chọn cả điểm đi và điểm đến.',
  'Promo code removed.': 'Đã gỡ mã giảm giá.',
  'Return date cleared — it was before your new departure date.': 'Đã xóa ngày về vì trước ngày đi mới.',
  'Signed out successfully.': 'Đã đăng xuất.',
  'Support form coming soon — please use the hotline or live chat for now.': 'Biểu mẫu hỗ trợ sắp ra mắt — vui lòng dùng tổng đài hoặc chat trực tuyến.',
  'Thanks for subscribing! Watch your inbox for the next flash sale.': 'Cảm ơn bạn đã đăng ký! Hãy chờ email cho đợt giảm giá tiếp theo.',
  'Thanks! Our press team will get back to you shortly.': 'Cảm ơn! Bộ phận báo chí sẽ sớm phản hồi bạn.',
  'Ticket details copied to clipboard!': 'Đã sao chép thông tin vé!',
  'Switched to English.': 'Đã chuyển sang tiếng Anh.',

  /* ----- Cửa sổ chọn ngôn ngữ ----- */
  'Confirm password': 'Nhập lại mật khẩu', 'Show password': 'Hiện mật khẩu', 'Hide password': 'Ẩn mật khẩu',
  'Passwords do not match.': 'Mật khẩu nhập lại không khớp.',
  'All destinations': 'Tất cả điểm đến', 'Places we travel to': 'Những nơi chúng tôi đến', 'We do not run this route yet.': 'Chúng tôi chưa chạy tuyến này.',
  'Searching for trips…': 'Đang tìm chuyến…', 'This only takes a moment.': 'Chỉ mất một chút.', 'Could not load trips': 'Không tải được chuyến', 'Try again': 'Thử lại',
  'No trips on this date': 'Không có chuyến vào ngày này', 'Tickets are open for the next 14 days. Try another date.': 'Vé mở bán trong 14 ngày tới. Hãy thử ngày khác.',
  'Loading seats…': 'Đang tải sơ đồ ghế…', 'Could not load the seat map': 'Không tải được sơ đồ ghế', 'Loading your trips…': 'Đang tải vé của bạn…',
  'You can cancel online any time before departure.': 'Bạn có thể hủy trực tuyến bất cứ lúc nào trước giờ khởi hành.', 'Cancel online any time before departure': 'Hủy trực tuyến trước giờ khởi hành', 'Cancel before departure': 'Hủy trước giờ chạy',
  'Keep this email: you need it with your booking code to find or cancel the ticket.': 'Hãy giữ email này: cần cùng mã đặt vé để tra cứu hoặc hủy vé.',
  'Keep your booking ID. You need it with this email to find or cancel the ticket:': 'Hãy giữ mã đặt vé. Cần cùng email này để tra cứu hoặc hủy vé:',
  'Demo payment: no money is taken and card details are not sent anywhere': 'Thanh toán mô phỏng: không trừ tiền và không gửi thông tin thẻ đi đâu',
  'Please enter the cardholder name.': 'Vui lòng nhập tên chủ thẻ.', 'Please enter a 16-digit card number.': 'Vui lòng nhập số thẻ 16 chữ số.', 'Please enter a valid expiry date.': 'Vui lòng nhập ngày hết hạn hợp lệ.', 'Please enter the CVV.': 'Vui lòng nhập mã CVV.',
  'Booking code (e.g. HC-12345)': 'Mã đặt vé (vd: HC-12345)', 'Email used for the booking': 'Email đã dùng để đặt', 'Find booking': 'Tra cứu vé',
  'Your seats will be released. This action cannot be undone.': 'Ghế sẽ được trả lại. Không thể hoàn tác.', 'Discount applied': 'Đã áp dụng giảm giá',
  '10% off your first ride': 'Giảm 10% chuyến đầu tiên', '15% off fares of 300,000₫ or more': 'Giảm 15% cho vé từ 300.000₫', '15% off bigger fares': 'Giảm 15% cho vé lớn',
  'Valid on any trip with a fare of 300,000₫ or more.': 'Áp dụng cho chuyến có giá vé từ 300.000₫.', '20% off Tết 2027 travel': 'Giảm 20% dịp Tết 2027', 'Usable from 20 January to 20 February 2027.': 'Dùng từ 20/1 đến 20/2/2027.',
  'New riders': 'Khách mới', 'Limited offer': 'Ưu đãi có hạn', 'Tết season': 'Mùa Tết', 'Easy cancellation': 'Hủy vé dễ dàng', 'Cancel online any time before your coach departs.': 'Hủy trực tuyến bất cứ lúc nào trước khi xe chạy.', 'Online': 'Trực tuyến',
  'Please wait…': 'Vui lòng đợi…', 'Phone number (optional)': 'Số điện thoại (không bắt buộc)',
  'At least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol.': 'Ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký hiệu.',
  'Check your email': 'Kiểm tra email của bạn', 'We sent a verification link to': 'Chúng tôi đã gửi liên kết xác minh tới', '. Open it to activate your account.': '. Hãy mở liên kết để kích hoạt tài khoản.',
  'Resend verification link': 'Gửi lại liên kết xác minh', 'Back to log in': 'Quay lại đăng nhập',
  'A new verification link has been sent.': 'Đã gửi liên kết xác minh mới.', 'Email verified. You can now log in.': 'Đã xác minh email. Bạn có thể đăng nhập.',
  'Wrong email or password': 'Sai email hoặc mật khẩu', 'An account with this email already exists': 'Email này đã được đăng ký',
  'Please verify your email first. Check your inbox for the link': 'Vui lòng xác minh email trước. Hãy kiểm tra hộp thư.',
  'Cannot reach the server. Please try again in a moment.': 'Không kết nối được máy chủ. Vui lòng thử lại.',
  'Language': 'Ngôn ngữ', 'Choose your language': 'Chọn ngôn ngữ', 'The whole site will switch instantly. You can change it again any time.': 'Toàn bộ trang sẽ chuyển ngay lập tức. Bạn có thể đổi lại bất cứ lúc nào.',
  'Prices stay in VND (₫)': 'Giá vẫn hiển thị bằng VND (₫)', 'Close': 'Đóng'
};
