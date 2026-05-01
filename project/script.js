const transactionForm = document.getElementById('transaction-form');
const titleInput = document.getElementById('title');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const transactionList = document.getElementById('transaction-list');
const categorySummary = document.getElementById('category-summary');
const clearAllBtn = document.getElementById('clear-all');

const STORAGE_KEY = 'expenseTrackerTransactions';
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function calculateSummary() {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expense;

  incomeEl.textContent = formatCurrency(income);
  expenseEl.textContent = formatCurrency(expense);
  balanceEl.textContent = formatCurrency(balance);
}

function createTransactionItem(transaction) {
  const li = document.createElement('li');
  li.className = 'transaction-item';

  const info = document.createElement('div');
  info.className = 'transaction-info';

  const title = document.createElement('span');
  title.className = 'transaction-title';
  title.textContent = transaction.title;

  const meta = document.createElement('div');
  meta.className = 'transaction-meta';
  meta.innerHTML = `${transaction.category} • ${transaction.type} • ${new Date(transaction.date).toLocaleDateString()}`;

  info.append(title, meta);

  const value = document.createElement('span');
  value.className = `transaction-value ${transaction.type}`;
  value.textContent = transaction.type === 'income' ? `+ ${formatCurrency(transaction.amount)}` : `- ${formatCurrency(transaction.amount)}`;

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => deleteTransaction(transaction.id));

  const rightSide = document.createElement('div');
  rightSide.append(value, deleteBtn);

  li.append(info, rightSide);
  return li;
}

function renderTransactions() {
  transactionList.innerHTML = '';

  if (!transactions.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'No transactions yet. Add your first income or expense.';
    transactionList.append(empty);
    return;
  }

  transactions
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((transaction) => {
      transactionList.append(createTransactionItem(transaction));
    });
}

function renderCategorySummary() {
  categorySummary.innerHTML = '';
  const categoryTotals = transactions.reduce((acc, transaction) => {
    const key = transaction.category;
    acc[key] = (acc[key] || 0) + (transaction.type === 'expense' ? transaction.amount : 0);
    return acc;
  }, {});

  const totalExpense = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);

  if (!totalExpense) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = 'Expense summary appears here as you add categories.';
    categorySummary.append(empty);
    return;
  }

  Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .forEach(([category, amount]) => {
      const percent = totalExpense ? Math.round((amount / totalExpense) * 100) : 0;
      const bar = document.createElement('div');
      bar.className = 'category-bar';

      const label = document.createElement('span');
      label.className = 'category-label';
      label.textContent = `${category} — ${formatCurrency(amount)} (${percent}%)`;

      const track = document.createElement('div');
      track.className = 'category-track';
      const fill = document.createElement('div');
      fill.className = 'category-fill';
      fill.style.width = `${percent}%`;
      track.append(fill);

      bar.append(label, track);
      categorySummary.append(bar);
    });
}

function updateUI() {
  calculateSummary();
  renderTransactions();
  renderCategorySummary();
}

function addTransaction(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;

  if (!title || !amount || amount <= 0) {
    alert('Please enter a valid title and amount greater than zero.');
    return;
  }

  const transaction = {
    id: Date.now().toString(),
    title,
    amount,
    type,
    category,
    date: new Date().toISOString(),
  };

  transactions.push(transaction);
  saveTransactions();
  updateUI();
  transactionForm.reset();
  typeInput.value = 'income';
  categoryInput.value = 'General';
}

function deleteTransaction(id) {
  transactions = transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  updateUI();
}

function clearAllTransactions() {
  if (!transactions.length) return;
  const confirmed = confirm('Clear all transactions? This cannot be undone.');
  if (!confirmed) return;
  transactions = [];
  saveTransactions();
  updateUI();
}

transactionForm.addEventListener('submit', addTransaction);
clearAllBtn.addEventListener('click', clearAllTransactions);

updateUI();
