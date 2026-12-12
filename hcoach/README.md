# H Coach Vietnam

Website đặt vé xe khách liên tỉnh và xe limousine giữa TP. Hồ Chí Minh và 12 điểm đến.

## Tính năng

- Tìm chuyến theo điểm đi, điểm đến và ngày đi
- Sơ đồ ghế theo thời gian thực
- Nhập thông tin hành khách và thanh toán (mô phỏng, không trừ tiền)
- Vé điện tử có mã QR
- Quản lý chuyến đi của tôi
- Hỗ trợ tiếng Việt và tiếng Anh

## Cấu trúc thư mục

```
index.html        Trang chính, nạp toàn bộ CSS và JS
css/              Giao diện, chia theo từng phần (base, header, seat map...)
js/data/          Dữ liệu tỉnh thành, bến xe, tuyến đường, bản dịch
js/core/          Trạng thái, icon, i18n, gọi API backend (đăng nhập, tìm chuyến, đặt vé)
js/components/    Header, chọn thành phố, chọn ngày
js/screens/       Các màn hình: trang chủ, kết quả, chọn ghế, thanh toán...
js/16-actions.js  Xử lý sự kiện
js/17-main.js     Render và khởi chạy ứng dụng
```

## Chạy dự án

Đăng nhập và đăng ký cần backend: chạy `bus-ticket-booking` (cổng 8081), rồi chạy một server tĩnh
cho thư mục này (mở thẳng `index.html` thì không gọi được API):

```bash
npx serve . -l 3000
```

Mở http://localhost:3000. Để link xác minh email trỏ về đây, đặt
`APP_PUBLIC_URL=http://localhost:3000` trong `bus-ticket-booking/.env`. Khi chưa có email thật,
link xuất hiện trong log backend ở dòng `[dev mail]`.
