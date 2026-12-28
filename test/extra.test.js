// Kiểm thử tự động cho hai lệnh mở rộng: search và reader (tiêu chí 15–22 của docs/specs/library.md).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function lines(text) {
  const d = String(text || '').replace(/\r\n/g, '\n').split('\n').map((x) => x.trimEnd());
  while (d.length && d[d.length - 1] === '') d.pop();
  return d;
}

function runChain(commandList, today = '2026-12-18') {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-extra-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: today };
  try {
    let r;
    for (const command of commandList) {
      r = spawnSync(process.execPath, [APP, ...command], { encoding: 'utf8', env, timeout: 20000 });
    }
    return { code: r.status, output: lines(r.stdout), errors: lines(r.stderr) };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('search: tìm theo chủ đề không dấu, không phân biệt hoa thường', () => {
  const r = runChain([['search', 'lap trinh']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2']);
});

test('search: đổi đ thành d và tìm theo tên tác giả', () => {
  const r = runChain([['search', 'do hoang yen']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1']);
});

test('search: không phân biệt chữ hoa và khoảng trắng thừa', () => {
  const r = runChain([['search', '  MẠNG   máy tính ']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3']);
});

test('search: không tìm thấy sách khớp', () => {
  const r = runChain([['search', 'machine learning']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['Không tìm thấy sách cho từ khóa "machine learning"']);
});

test('search: thiếu từ khóa hoặc chỉ khoảng trắng báo lỗi', () => {
  const r1 = runChain([['search']]);
  assert.strictEqual(r1.code, 1);
  assert.deepStrictEqual(r1.output, []);
  assert.deepStrictEqual(r1.errors, ['Cách dùng: node src/app.js search <từ khóa>']);

  const r2 = runChain([['search', '   ']]);
  assert.strictEqual(r2.code, 1);
  assert.deepStrictEqual(r2.errors, ['Cách dùng: node src/app.js search <từ khóa>']);
});

test('reader: xem bạn đọc có sách quá hạn (không phân biệt hoa thường)', () => {
  const r = runChain([['reader', 'bd04']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, [
    'BD04 | Trần Gia Khang | đang mượn 1 cuốn',
    'PM003 | S04 | Cơ sở dữ liệu | hạn 10/12/2026 | quá hạn 8 ngày',
  ]);
});

test('reader: xem bạn đọc đang giữ 3 cuốn xếp hạn sớm trước', () => {
  const r = runChain([['reader', 'BD03']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, [
    'BD03 | Lê Bảo Ngọc | đang mượn 3 cuốn',
    'PM004 | S03 | Mạng máy tính nhập môn | hạn 24/12/2026',
    'PM005 | S06 | Git cho người mới | hạn 25/12/2026',
    'PM006 | S08 | Toán rời rạc | hạn 29/12/2026',
  ]);
});

test('reader: xem bạn đọc không còn giữ sách sau khi trả hết', () => {
  const r = runChain([['return', 'PM002'], ['reader', 'BD01']]);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.output, ['BD01 | Phạm Thu Trang | không có sách đang mượn']);
});

test('reader: báo lỗi khi không có bạn đọc hoặc thiếu mã', () => {
  const r1 = runChain([['reader', 'BD09']]);
  assert.strictEqual(r1.code, 1);
  assert.deepStrictEqual(r1.output, []);
  assert.deepStrictEqual(r1.errors, ['Không có bạn đọc BD09']);

  const r2 = runChain([['reader']]);
  assert.strictEqual(r2.code, 1);
  assert.deepStrictEqual(r2.errors, ['Cách dùng: node src/app.js reader <mã bạn đọc>']);
});

