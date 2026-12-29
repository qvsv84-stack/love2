# Lưu ý dự án
- Web tĩnh, không có bước build. Mỗi tab là một file JS; `tabs.js` (`show()`) chuyển các tab chính, các tab phiếu tự chèn nút vào `#nav`.
- Trong `luong.js`, hàm `app()` được chuyển thành chuỗi để chạy trong iframe: không dùng biến/hàm bên ngoài, chỉ lấy qua `parent.TinhLuong`.
- Sửa file JS/CSS thì tăng `?v=` trong `index.html`; mỗi lần deploy tăng `CACHE_VERSION` trong `sw.js`.
- `chung.js` nạp đầu tiên: `esc`, `ls`, `toast`, `loadZip` và phần dùng chung của hai phiếu A4 (`thoivu.js`, `dangkynghiphep.js`).
- Giao diện: màu và kích thước chung ở đầu `css/app.css`; `lich.html`, `ns.html`, `luong.js` có bản sao màu (chạy trong iframe), đổi thì đổi cả bốn. Biểu tượng lấy từ `Chung.icon()`, không dùng emoji.
- Đăng nhập và quyền: `taikhoan.js` (nạp sau `chung.js`), đồng bộ: `sync.js`. Dữ liệu chung ở bảng `app_store`, khoá bắt đầu bằng `luong` chỉ Quản lý xem; biểu mẫu riêng từng người ở `bieu_mau`. Thêm khoá localStorage cần đồng bộ thì khai báo trong `taikhoan.js`.
- Không ghi localStorage lúc mở trang khi nội dung chưa đổi (sẽ đè dữ liệu trên mạng).
- Vật tư: `vattu-nhanh.js` đọc chữ gõ tay và tìm món (không đụng giao diện), nạp trước `vattu.js`. Đơn giá nằm trong dữ liệu `de-xuat-vat-tu-v1`, không ghi vào mã nguồn vì ai cũng xem được.
- SQL ở `supabase/migrations`: 01, 02 đã chạy; 03 chỉ chạy khi người dùng duyệt. Không ghi Supabase hay triển khai khi chưa được duyệt.
