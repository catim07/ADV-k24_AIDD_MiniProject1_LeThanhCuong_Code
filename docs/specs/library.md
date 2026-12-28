# Spec: Hệ thống quản lý thư viện sách dòng lệnh

Người duyệt: Lê Thành Cường · Trạng thái: đã duyệt

## User story
Là thủ thư câu lạc bộ Đọc sách (chị Ngọc), mình muốn quản lý việc xem sách, mượn, trả, theo dõi phiếu quá hạn, tìm sách theo chủ đề/tác giả (không phân biệt dấu, hoa thường) và xem danh sách sách từng bạn đọc đang giữ ngay trên dòng lệnh, để trả lời nhanh cho các bạn và không bỏ sót sách quá hạn.

## Tiêu chí chấp nhận
Chạy ở thư mục `library` qua `scripts/try.js` (hôm nay mặc định là `2026-12-18`, chạy trên bản sao dữ liệu).

1. Xem danh sách sách: `node scripts/try.js books` → in đủ 8 dòng `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.

2. Mượn sách hợp lệ (nhận cả chữ thường): `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.

3. Mượn sách cập nhật số bản còn: `node scripts/try.js borrow S03 BD05 + books` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.

4. Lỗi mượn thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.

5. Lỗi mượn không có sách: `node scripts/try.js borrow S99 BD01` → `Không có sách S99` → mã thoát 1.

6. Lỗi mượn không có bạn đọc: `node scripts/try.js borrow S01 BD09` → `Không có bạn đọc BD09` → mã thoát 1.

7. Lỗi mượn khi bạn đọc có sách quá hạn: `node scripts/try.js borrow S05 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.

8. Lỗi mượn khi bạn đọc đang giữ 3 cuốn: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.

9. Lỗi mượn khi sách hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.

10. Trả sách đúng hạn: `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.

11. Trả sách trễ hạn: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.

12. Lỗi trả phiếu không tồn tại: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.

13. Lỗi trả phiếu đã trả: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.

14. Xem phiếu quá hạn (hạn sớm trước): `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.

15. Tìm sách theo chủ đề / tác giả không dấu, không phân biệt hoa thường: `node scripts/try.js search "lap trinh"` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.

16. Tìm sách chữ `đ` gõ thành `d` và theo tên tác giả: `node scripts/try.js search "do hoang yen"` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.

17. Tìm sách không có kết quả: `node scripts/try.js search "machine learning"` → `Không tìm thấy sách cho từ khóa "machine learning"` → mã thoát 0.

18. Lỗi tìm sách thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

19. Xem sách bạn đọc đang giữ (có sách quá hạn): `node scripts/try.js reader bd04` → `BD04 | Trần Gia Khang | đang mượn 1 cuốn` và `PM003 | S04 | Cơ sở dữ liệu | hạn 10/12/2026 | quá hạn 8 ngày` → mã thoát 0.

20. Xem sách bạn đọc đang giữ 3 cuốn (xếp hạn sớm trước): `node scripts/try.js reader BD03` → `BD03 | Lê Bảo Ngọc | đang mượn 3 cuốn`, `PM004 | S03 | Mạng máy tính nhập môn | hạn 24/12/2026`, `PM005 | S06 | Git cho người mới | hạn 25/12/2026`, `PM006 | S08 | Toán rời rạc | hạn 29/12/2026` → mã thoát 0.

21. Xem bạn đọc không còn giữ sách (sau khi trả hết): `node scripts/try.js return PM002 + reader BD01` → `BD01 | Phạm Thu Trang | không có sách đang mượn` → mã thoát 0.

22. Lỗi xem bạn đọc không tồn tại: `node scripts/try.js reader BD09` → `Không có bạn đọc BD09` → mã thoát 1.

23. Lỗi xem bạn đọc thiếu mã: `node scripts/try.js reader` → `Cách dùng: node src/app.js reader <mã bạn đọc>` → mã thoát 1.

## Ngoài phạm vi
- Thêm, sửa, xóa đầu sách hoặc thông tin bạn đọc qua dòng lệnh (thủ thư tự sửa tệp `data/`).
- Phân trang, sắp xếp tùy chỉnh theo nhiều cột.
- Tự động gửi email/tin nhắn nhắc quá hạn.
- Hệ thống đăng nhập, phân quyền, phạt tiền trễ hạn.
- Cơ sở dữ liệu SQL hoặc gói npm ngoài.

