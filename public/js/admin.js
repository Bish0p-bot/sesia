const rows = document.getElementById('rows');
const emptyText = document.getElementById('empty');
const totalText = document.getElementById('total');
const pageError = document.getElementById('page-error');
const searchInput = document.getElementById('search');
const modal = document.getElementById('modal');
const form = document.getElementById('expense-form');
const formError = document.getElementById('form-error');

const money = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' });

let expenses = [];
let editingId = null; // id изменяемой записи или null при добавлении

// Если сессия закончилась или роль сняли, возвращаемся на страницу входа
function handleError(error, element) {
  if (error.status === 401 || error.status === 403) {
    location.replace('/');
    return;
  }
  showError(element, error.message);
}

// ---------- Список ----------

async function loadExpenses() {
  try {
    expenses = await api('GET', '/api/expenses');
    showError(pageError, '');
    render();
  } catch (error) {
    handleError(error, pageError);
  }
}

function formatDate(date) {
  return date.split('-').reverse().join('.');
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const found = expenses.filter((item) =>
    [item.title, item.category, String(item.amount), formatDate(item.date)]
      .some((value) => value.toLowerCase().includes(query))
  );

  rows.replaceChildren(...found.map(createRow));
  totalText.textContent = money.format(found.reduce((sum, item) => sum + item.amount, 0));
  emptyText.hidden = found.length > 0;
  emptyText.textContent = query ? 'Ничего не найдено' : 'Записей пока нет';
}

function createRow(expense) {
  const row = document.createElement('tr');
  row.append(
    createCell(expense.title, 'px-5 py-3 font-medium'),
    createCell(expense.category, 'px-5 py-3'),
    createCell(money.format(expense.amount), 'px-5 py-3 text-right whitespace-nowrap tabular-nums'),
    createCell(formatDate(expense.date), 'px-5 py-3 whitespace-nowrap tabular-nums')
  );

  const actions = document.createElement('div');
  actions.className = 'flex justify-end gap-2';
  actions.append(
    createButton('Изменить', 'btn btn-accent text-sm', () => openModal(expense)),
    createButton('Удалить', 'btn btn-danger text-sm', () => removeExpense(expense))
  );
  const cell = createCell('', 'px-5 py-3');
  cell.append(actions);
  row.append(cell);
  return row;
}

// textContent, а не innerHTML: введённый текст не выполнится как код
function createCell(text, className) {
  const cell = document.createElement('td');
  cell.className = className;
  cell.textContent = text;
  return cell;
}

function createButton(text, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = text;
  button.addEventListener('click', onClick);
  return button;
}

// ---------- Добавление и изменение ----------

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function openModal(expense) {
  editingId = expense?.id ?? null;
  document.getElementById('modal-title').textContent = expense ? 'Изменить запись' : 'Новая запись';
  form.elements.title.value = expense?.title ?? '';
  form.elements.category.value = expense?.category ?? '';
  form.elements.amount.value = expense?.amount ?? '';
  form.elements.date.value = expense?.date ?? today();
  showError(formError, '');
  modal.showModal();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = {
    title: form.elements.title.value,
    category: form.elements.category.value,
    amount: form.elements.amount.value,
    date: form.elements.date.value,
  };
  try {
    if (editingId) {
      await api('PUT', `/api/expenses/${editingId}`, data);
    } else {
      await api('POST', '/api/expenses', data);
    }
    modal.close();
    await loadExpenses();
  } catch (error) {
    handleError(error, formError);
  }
});

// ---------- Удаление ----------

async function removeExpense(expense) {
  if (!confirm(`Удалить запись «${expense.title}»?`)) return;
  try {
    await api('DELETE', `/api/expenses/${expense.id}`);
    await loadExpenses();
  } catch (error) {
    handleError(error, pageError);
  }
}

// ---------- Кнопки ----------

searchInput.addEventListener('input', render);
document.getElementById('add-btn').addEventListener('click', () => openModal());
document.getElementById('cancel-btn').addEventListener('click', () => modal.close());
document.getElementById('logout-btn').addEventListener('click', async () => {
  try {
    await api('POST', '/api/logout');
    location.replace('/');
  } catch (error) {
    handleError(error, pageError);
  }
});

loadExpenses();
