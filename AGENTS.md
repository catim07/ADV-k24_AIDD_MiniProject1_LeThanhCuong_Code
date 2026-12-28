# AGENTS.md - Thư viện sách (Node thuần, chạy bằng dòng lệnh)

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Thử app trên bản sao dữ liệu (hôm nay là 18/12/2026): `node scripts/try.js books`
- Tìm sách theo chủ đề/tác giả: `node scripts/try.js search "lap trinh"`
- Xem sách bạn đọc đang giữ: `node scripts/try.js reader bd04`
- Cú pháp chạy trực tiếp: `node src/app.js <lệnh> ...` (lệnh ghi dữ liệu thì thử qua `scripts/try.js`)

## Cấu trúc thư mục
- `src/app.js`: xử lý các lệnh, hàm `run`
- `src/library.js`: các hàm nghiệp vụ dùng chung (`normalizeCode`, `foldText`, `availableCopies`, `formatBookLine`, `nextLoanCode`, `getOverdueLoans`)
- `src/store.js`: đọc và ghi dữ liệu
- `src/dates.js`: xử lý ngày, hôm nay
- `data/`: dữ liệu thật (`data/books.json`, `data/loans.json`, `data/readers.json`)
- `docs/contract.md`: hợp đồng 4 lệnh `books`, `borrow`, `return`, `overdue`
- `docs/specs/`: spec đã duyệt
- `docs/plans/`: plan theo từng task
- `test/contract.test.js`: test hợp đồng có sẵn

## Quy ước code
- Đọc và ghi dữ liệu chỉ qua `readData`, `writeData`
- Lấy ngày hôm nay chỉ qua `today()`, không gọi `new Date()` để lấy hôm nay
- Câu in ra, câu lỗi và mã thoát đúng từng chữ theo `docs/contract.md`, rồi đến spec đã duyệt
- Lệnh báo lỗi thì không ghi gì vào dữ liệu
- Đọc mã có sẵn trong `src/` trước khi thêm hàm mới, dùng lại nếu đã có
- Chỉ dùng mô-đun có sẵn của Node

## Không được làm
- Không sửa tay bất kỳ tệp nào trong `data/`
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`
- Không sửa spec đã duyệt
- Không cài gói npm
- Không chạy `git add`, `git commit`
- Không làm quá task được giao

