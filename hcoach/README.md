# H Coach Vietnam

Website đặt vé xe khách liên tỉnh và xe limousine trên 63 tỉnh thành Việt Nam.

## Tính năng

- Tìm chuyến theo điểm đi, điểm đến và ngày đi
- Sơ đồ ghế theo thời gian thực
- Nhập thông tin hành khách và thanh toán
- Vé điện tử có mã QR
- Quản lý chuyến đi của tôi
- Hỗ trợ tiếng Việt và tiếng Anh

## Cấu trúc thư mục

```
index.html        Trang chính, nạp toàn bộ CSS và JS
css/              Giao diện, chia theo từng phần (base, header, seat map...)
js/data/          Dữ liệu tỉnh thành, bến xe, tuyến đường, bản dịch
js/core/          Trạng thái, icon, i18n, sinh chuyến và ghế
js/components/    Header, chọn thành phố, chọn ngày
js/screens/       Các màn hình: trang chủ, kết quả, chọn ghế, thanh toán...
js/16-actions.js  Xử lý sự kiện
js/17-main.js     Render và khởi chạy ứng dụng
```

## Chạy dự án

Không cần cài đặt. Mở `index.html` bằng trình duyệt, hoặc chạy một server tĩnh:

```bash
npx serve .
```
