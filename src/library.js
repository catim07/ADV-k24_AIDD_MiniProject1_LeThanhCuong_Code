// Hàm nghiệp vụ dùng chung cho thư viện sách.
function normalizeCode(raw) {
  const trimmed = String(raw ?? '').trim();
  return { raw: trimmed, key: trimmed.toUpperCase() };
}

function foldText(text) {
  return String(text ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function availableCopies(book, loans) {
  const activeCount = loans.filter((loan) => loan.book === book.code && loan.return_date === null).length;
  return book.copies - activeCount;
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

function nextLoanCode(loans) {
  const maxNumber = loans.reduce((max, loan) => {
    const num = Number(String(loan.code).replace(/\D+/g, ''));
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);
  return `PM${String(maxNumber + 1).padStart(3, '0')}`;
}

function getOverdueLoans(loans, currentDate) {
  return loans
    .filter((loan) => loan.return_date === null && loan.due_date < currentDate)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
}

module.exports = {
  normalizeCode,
  foldText,
  availableCopies,
  formatBookLine,
  nextLoanCode,
  getOverdueLoans,
};

