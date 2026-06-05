# Điện thoại Store - Demo

Ứng dụng web tĩnh demo bán điện thoại (HTML/CSS/JS). Không có backend; dữ liệu giỏ hàng lưu trong `localStorage`.

Chạy nhanh:

1. Mở file `index.html` bằng trình duyệt (kéo thả hoặc `File > Open` trong trình duyệt).
2. Duyệt sản phẩm, xem chi tiết, thêm vào giỏ, và thực hiện thanh toán mô phỏng.

Chạy backend (Node.js):

1. Cài đặt phụ thuộc:

```bash
npm install
```

2. Chạy server trong môi trường phát triển (yêu cầu `nodemon`):

```bash
npm run dev
```

3. Mở trình duyệt: `http://localhost:3000`

Admin:

- Mở `http://localhost:3000/admin.html` để vào giao diện quản trị. Mật khẩu mặc định: `admin123` (hoặc đặt biến môi trường `ADMIN_PASS`).

Gợi ý phát triển tiếp:
- Bảo mật API với JWT hoặc sessions.
- Thêm validation, hình ảnh tối ưu, và upload lên CDN.

