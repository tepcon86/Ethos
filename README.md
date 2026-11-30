# Ethos website (HTML, Concept V1)

Mở `index.html` bằng trình duyệt (Chrome/Safari). Không cần cài đặt hay build gì; đẩy nguyên thư mục lên GitHub Pages hoặc host tĩnh bất kỳ là chạy.

## Webfont SVN-Circular (cần làm khi deploy)
Font thương hiệu là **SVN-Circular**. Bản này chưa kèm file font (cần giấy phép), nên:
- Máy nào đã cài SVN-Circular thì trang dùng luôn; máy khác tự dùng **Plus Jakarta Sans** (Google Fonts) làm font thay thế.
- Khi deploy, để mọi người đều thấy đúng font thương hiệu: bỏ file webfont (`.woff2`) của SVN-Circular vào `assets/fonts/`, rồi thêm `url("../fonts/<tên-file>.woff2") format("woff2")` vào các khai báo `@font-face` (4 độ đậm 300/400/500/700) ở đầu `assets/css/style.css`.

## Ghi chú kỹ thuật
- Màu (đầu file CSS): `--ink #182c30`, `--green #5f8573`, `--gold #d5a055`, `--gold-d #927145`, `--rust #b64631`, `--sand #f3efe9`.
- Pattern thương hiệu: trích từ Brand Guidelines tr.33, nhúng sẵn trong biến `--pat` của CSS (lớp `.pat`), tô màu và độ mờ bằng `--pat-c`, `--pat-o`.
- Button chuẩn: `.btn-rust` (quan trọng nhất), `.btn-ink` (cấp 1, nền sáng), `.btn-white` (nền đậm); mọi nút bo tròn hoàn toàn, cao 48px.
- Header: 3 banner tự chuyển 5 giây (đổi `DUR` trong `assets/js/main.js`).
- Cuộn mượt bằng Lenis (đóng gói sẵn trong `assets/js/vendor`). Người dùng bật "giảm chuyển động" sẽ thấy trang tĩnh.
- Desktop co giãn theo khung 1680px của Figma, lề hai bên 64px; dưới 1100px chuyển sang bố cục xếp chồng cho tablet/mobile.
- Số liệu (2017, 120+ gia đình, 20+ chương trình, 5 nơi hiện diện) lấy từ Creative Brief. Một số nội dung minh họa (tên đối tác, câu chuyện gia đình, mức "Từ 250.000 EUR", ngày tháng) chưa được xác nhận, cần khách duyệt trước khi chạy thật.
