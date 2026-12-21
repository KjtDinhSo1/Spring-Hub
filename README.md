# Spring Hub

Web quản lý chiến sĩ và hoạt động Chiến dịch Xuân Tình Nguyện 2027, gồm giao diện Ban Chỉ Huy và giao diện chiến sĩ.

- **Ban Chỉ Huy:** đăng hoạt động (có ngày bắt đầu – kết thúc), duyệt đơn, điểm danh theo ngày và theo ca, thống kê, xuất Excel, phân công nhiệm vụ, gửi thông báo, đánh giá và giấy chứng nhận.
- **Chiến sĩ:** đăng ký hoạt động, tự chọn ca trực quyên góp (mở 20:00 tối hôm trước, khoá 12:00 trưa hôm đó), xem lịch sử và số hoạt động đã tham gia, cập nhật tiến độ nhiệm vụ, nhận thông báo và nhắc lịch lúc 21:00 tối hôm trước.

## Chạy thử

Web tĩnh, không cần cài đặt. Mở bằng một máy chủ tĩnh bất kỳ, ví dụ:

```
python -m http.server 5173
```

rồi vào `http://localhost:5173`.

Tài khoản demo (mật khẩu `123456`): `bch` (Ban Chỉ Huy), `52301001` (chiến sĩ).

Dữ liệu lưu trong `localStorage` của trình duyệt; chưa có máy chủ nên chưa gửi email tự động. Biểu đồ dùng Chart.js, file Excel dùng xlsx-js-style (tải từ CDN).

Quy ước giao diện: xem [DESIGN.md](DESIGN.md).
