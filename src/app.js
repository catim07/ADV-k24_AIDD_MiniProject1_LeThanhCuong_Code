// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');
const {
  normalizeCode,
  foldText,
  availableCopies,
  formatBookLine,
  nextLoanCode,
  getOverdueLoans,
} = require('./library');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo chủ đề hoặc tác giả',
  '  node src/app.js reader <mã bạn đọc>             xem sách bạn đọc đang giữ',
];

function handleBooks() {
  const books = readData('books');
  const loans = readData('loans');
  return { code: 0, lines: books.map((book) => formatBookLine(book, loans)) };
}

function handleBorrow(args) {
  const bookInput = normalizeCode(args[0]);
  const readerInput = normalizeCode(args[1]);
  if (!bookInput.raw || !readerInput.raw) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const book = books.find((item) => item.code.toUpperCase() === bookInput.key);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${bookInput.raw}`] };
  }

  const readers = readData('readers');
  const reader = readers.find((item) => item.code.toUpperCase() === readerInput.key);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${readerInput.raw}`] };
  }

  const loans = readData('loans');
  const currentDate = today();

  const readerOverdue = getOverdueLoans(loans, currentDate).some((loan) => loan.reader === reader.code);
  if (readerOverdue) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  const readerActiveCount = loans.filter((loan) => loan.reader === reader.code && loan.return_date === null).length;
  if (readerActiveCount >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const loanCode = nextLoanCode(loans);
  const dueDate = addDays(currentDate, 14);
  loans.push({
    code: loanCode,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${loanCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

function handleReturn(args) {
  const loanInput = normalizeCode(args[0]);
  if (!loanInput.raw) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = loans.find((item) => item.code.toUpperCase() === loanInput.key);
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${loanInput.raw}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentDate = today();
  loan.return_date = currentDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, currentDate);
  const lateNote = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateNote}`],
  };
}

function handleOverdue() {
  const loans = readData('loans');
  const currentDate = today();
  const overdueLoans = getOverdueLoans(loans, currentDate);
  if (overdueLoans.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }
  return {
    code: 0,
    lines: overdueLoans.map((loan) => {
      const lateDays = daysBetween(loan.due_date, currentDate);
      return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
    }),
  };
}

function handleSearch(args) {
  const rawQuery = args.join(' ').trim();
  const foldedQuery = foldText(rawQuery);
  if (!foldedQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const books = readData('books');
  const loans = readData('loans');
  const matches = books.filter(
    (book) => foldText(book.name).includes(foldedQuery) || foldText(book.author).includes(foldedQuery),
  );
  if (matches.length === 0) {
    return { code: 0, lines: [`Không tìm thấy sách cho từ khóa "${rawQuery}"`] };
  }
  return { code: 0, lines: matches.map((book) => formatBookLine(book, loans)) };
}

function handleReader(args) {
  const readerInput = normalizeCode(args[0]);
  if (!readerInput.raw) {
    return { code: 1, errors: ['Cách dùng: node src/app.js reader <mã bạn đọc>'] };
  }

  const readers = readData('readers');
  const reader = readers.find((item) => item.code.toUpperCase() === readerInput.key);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${readerInput.raw}`] };
  }

  const books = readData('books');
  const bookMap = new Map(books.map((book) => [book.code, book]));
  const loans = readData('loans');
  const currentDate = today();
  const activeLoans = loans
    .filter((loan) => loan.reader === reader.code && loan.return_date === null)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (activeLoans.length === 0) {
    return { code: 0, lines: [`${reader.code} | ${reader.name} | không có sách đang mượn`] };
  }

  const header = `${reader.code} | ${reader.name} | đang mượn ${activeLoans.length} cuốn`;
  const loanLines = activeLoans.map((loan) => {
    const book = bookMap.get(loan.book);
    const bookName = book ? book.name : loan.book;
    const lateDays = daysBetween(loan.due_date, currentDate);
    const overdueNote = lateDays > 0 ? ` | quá hạn ${lateDays} ngày` : '';
    return `${loan.code} | ${loan.book} | ${bookName} | hạn ${formatDate(loan.due_date)}${overdueNote}`;
  });
  return { code: 0, lines: [header, ...loanLines] };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const [command, ...args] = params;
  if (command === 'books') return handleBooks();
  if (command === 'borrow') return handleBorrow(args);
  if (command === 'return') return handleReturn(args);
  if (command === 'overdue') return handleOverdue();
  if (command === 'search') return handleSearch(args);
  if (command === 'reader') return handleReader(args);
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
