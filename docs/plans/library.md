# Plan: Triển khai hệ thống quản lý thư viện sách

**Spec:** `docs/specs/library.md`
**Contract:** `docs/contract.md`

---

### Task 1: Tạo các hàm dùng chung trong `src/library.js`

**Files:**
- Create: `src/library.js`

**Interfaces:**
- Consumes: `src/dates.js` (`daysBetween`, `formatDate`).
- Produces: `normalizeCode`, `foldText`, `availableCopies`, `formatBookLine`, `nextLoanCode`, `getOverdueLoans`.

- [ ] **Step 1:** Viết `src/library.js` theo CommonJS với 6 hàm nghiệp vụ dùng chung.
- [ ] **Step 2:** Kiểm bằng lệnh Node:

Run: `node -e "const L=require('./src/library'); const {readData}=require('./src/store'); const b=readData('books'), l=readData('loans'); console.log(L.foldText('  Đỗ  Hoàng Yến '), L.nextLoanCode(l), L.availableCopies(b[2], l), L.getOverdueLoans(l,'2026-12-18').map(x=>x.code).join(','))"`
Expected: `do hoang yen PM010 2 PM003,PM009`

- [ ] **Step 3:** Dừng để đọc diff (không commit).

---

### Task 2: Cài đặt lệnh `books` trong `src/app.js`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `formatBookLine` (`src/library.js`, Task 1).
- Produces: lệnh `books` in đủ 8 dòng theo thứ tự `data/books.json`, mã thoát `0`.

- [ ] **Step 1:** Viết `handleBooks()` và nối vào `run()`.
- [ ] **Step 2:** Kiểm lệnh `books`:

Run: `node scripts/try.js books`
Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` đến `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, `mã thoát 0`.

- [ ] **Step 3:** Dừng để đọc diff (không commit).

---

### Task 3: Cài đặt lệnh `borrow` trong `src/app.js`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today`, `addDays`, `formatDate` (`src/dates.js`), `normalizeCode`, `availableCopies`, `nextLoanCode`, `getOverdueLoans` (`src/library.js`, Task 1).
- Produces: lệnh `borrow <mã sách> <mã bạn đọc>` kiểm đủ 6 lỗi đúng thứ tự.

- [ ] **Step 1:** Viết `handleBorrow(args)` và nối vào `run()`.
- [ ] **Step 2:** Kiểm trường hợp hợp lệ, cập nhật số bản và 6 trường hợp lỗi:

Run: `node scripts/try.js borrow s03 bd05`
Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.

Run: `node scripts/try.js borrow S03 BD05 + books`
Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` và `mã thoát 0`.

Run: `node scripts/try.js borrow S01`
Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`.

Run: `node scripts/try.js borrow S99 BD01`
Expected: `Không có sách S99` và `mã thoát 1`.

Run: `node scripts/try.js borrow S01 BD09`
Expected: `Không có bạn đọc BD09` và `mã thoát 1`.

Run: `node scripts/try.js borrow S05 BD04`
Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`.

Run: `node scripts/try.js borrow S03 BD03`
Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`.

Run: `node scripts/try.js borrow S02 BD05`
Expected: `Sách S02 đã hết bản` và `mã thoát 1`.

- [ ] **Step 3:** Dừng để đọc diff (không commit).

---

### Task 4: Cài đặt lệnh `return` trong `src/app.js`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`), `normalizeCode` (`src/library.js`, Task 1).
- Produces: lệnh `return <mã phiếu>` ghi `return_date` là `today()`, in kèm `(trễ N ngày)` nếu trả trễ.

- [ ] **Step 1:** Viết `handleReturn(args)` và nối vào `run()`.
- [ ] **Step 2:** Kiểm trả đúng hạn, trả trễ hạn và các trường hợp lỗi:

Run: `node scripts/try.js return PM004`
Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`.

Run: `node scripts/try.js return PM003`
Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`.

Run: `node scripts/try.js return PM999`
Expected: `Không có phiếu PM999` và `mã thoát 1`.

Run: `node scripts/try.js return PM001`
Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`.

- [ ] **Step 3:** Dừng để đọc diff (không commit).

---

### Task 5: Cài đặt lệnh `overdue` trong `src/app.js`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`), `getOverdueLoans` (`src/library.js`, Task 1).
- Produces: lệnh `overdue` in các phiếu quá hạn xếp hạn sớm trước hoặc `Không có phiếu quá hạn`.

- [ ] **Step 1:** Viết `handleOverdue()` và nối vào `run()`.
- [ ] **Step 2:** Kiểm lệnh `overdue` và bộ test hợp đồng:

Run: `node scripts/try.js overdue`
Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` và `mã thoát 0`.

Run: `npm test`
Expected: `18/18` ca hợp đồng qua (`# fail 0`), mã thoát `0`.

- [ ] **Step 3:** Dừng để đọc diff (không commit).

---

### Task 6: Cài đặt lệnh `search` và `reader`, cập nhật `AGENTS.md` và viết `test/extra.test.js`

**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Create: `test/extra.test.js`

**Interfaces:**
- Consumes: `readData` (`src/store.js`), `today`, `daysBetween`, `formatDate` (`src/dates.js`), `normalizeCode`, `foldText`, `formatBookLine` (`src/library.js`, Task 1).
- Produces: lệnh `search <từ khóa>`, lệnh `reader <mã bạn đọc>`, cập nhật `USAGE`, và bộ test `test/extra.test.js`.

- [ ] **Step 1:** Viết `handleSearch(args)`, `handleReader(args)`, cập nhật `USAGE`, `AGENTS.md` và tạo `test/extra.test.js`.
- [ ] **Step 2:** Kiểm tiêu chí `search`, `reader` và toàn bộ `npm test`:

Run: `node scripts/try.js search "lap trinh"`
Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`.

Run: `node scripts/try.js search "do hoang yen"`
Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` và `mã thoát 0`.

Run: `node scripts/try.js search "machine learning"`
Expected: `Không tìm thấy sách cho từ khóa "machine learning"` và `mã thoát 0`.

Run: `node scripts/try.js search`
Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`.

Run: `node scripts/try.js reader bd04`
Expected: `BD04 | Trần Gia Khang | đang mượn 1 cuốn`, `PM003 | S04 | Cơ sở dữ liệu | hạn 10/12/2026 | quá hạn 8 ngày` và `mã thoát 0`.

Run: `node scripts/try.js reader BD03`
Expected: `BD03 | Lê Bảo Ngọc | đang mượn 3 cuốn` kèm `PM004`, `PM005`, `PM006` và `mã thoát 0`.

Run: `node scripts/try.js return PM002 + reader BD01`
Expected: `BD01 | Phạm Thu Trang | không có sách đang mượn` và `mã thoát 0`.

Run: `node scripts/try.js reader BD09`
Expected: `Không có bạn đọc BD09` và `mã thoát 1`.

Run: `node scripts/try.js reader`
Expected: `Cách dùng: node src/app.js reader <mã bạn đọc>` và `mã thoát 1`.

Run: `npm test`
Expected: `27/27` test qua (`# fail 0`), mã thoát `0`.

- [ ] **Step 3:** Dừng để đọc diff (không commit).

