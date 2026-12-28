// Локальное хранилище вместо Cloud Firestore.
// Коллекции users и expenses лежат в файле data/db.json.
// Файл читается при каждом обращении, поэтому роль можно поменять
// вручную прямо в нём, не перезапуская сервер.

const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const DB_FILE = path.join(__dirname, '..', 'data', 'db.json');

function read() {
  if (!fs.existsSync(DB_FILE)) return { users: [], expenses: [] };
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function write(db) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  // Сначала временный файл, потом замена: база не испортится при сбое
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

// ---------- users ----------

function findUserByEmail(email) {
  return read().users.find((user) => user.email === email);
}

function findUserById(id) {
  return read().users.find((user) => user.id === id);
}

function addUser(data) {
  const db = read();
  const user = { id: randomUUID(), ...data, createdAt: new Date().toISOString() };
  db.users.push(user);
  write(db);
  return user;
}

function setRole(email, role) {
  const db = read();
  const user = db.users.find((item) => item.email === email);
  if (!user) return false;
  user.role = role;
  write(db);
  return true;
}

// ---------- expenses ----------

function listExpenses() {
  // Новые расходы сверху
  return read().expenses.sort((a, b) => b.date.localeCompare(a.date));
}

function addExpense(data) {
  const db = read();
  const expense = { id: randomUUID(), ...data };
  db.expenses.push(expense);
  write(db);
  return expense;
}

function updateExpense(id, data) {
  const db = read();
  const expense = db.expenses.find((item) => item.id === id);
  if (!expense) return null;
  Object.assign(expense, data);
  write(db);
  return expense;
}

function deleteExpense(id) {
  const db = read();
  const index = db.expenses.findIndex((item) => item.id === id);
  if (index === -1) return false;
  db.expenses.splice(index, 1);
  write(db);
  return true;
}

module.exports = {
  findUserByEmail,
  findUserById,
  addUser,
  setRole,
  listExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
};
