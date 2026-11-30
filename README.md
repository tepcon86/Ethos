# Ethos website (HTML, Concept V1)

Mở `index.html` bằng trình duyệt (Chrome/Safari). Không cần cài đặt gì.

- Font: SVN-Circular nếu máy đã cài; nếu không, trang dùng Plus Jakarta Sans (Google Fonts) làm font thay thế.
  Khi đưa lên host, thêm file webfont SVN-Circular vào `assets/fonts/` và khai báo `url(...)` trong `@font-face` ở `assets/css/style.css`.
- Màu: biến `--ink #182c30`, `--green #5f8573`, `--gold #d5a055`, `--gold-d #927145`, `--rust #b64631`, `--sand #f3efe9` (đầu file CSS).
- Header: 3 banner tự chuyển 5 giây, crossfade + zoom-out nhẹ (đổi `DUR` trong `assets/js/main.js`).
- Cuộn mượt bằng Lenis (đã đóng gói sẵn trong `assets/js/vendor`). Người dùng bật "giảm chuyển động" sẽ thấy trang tĩnh.
- Desktop co giãn theo khung 1680px của Figma; dưới 1100px chuyển sang bố cục xếp chồng cho tablet/mobile.
