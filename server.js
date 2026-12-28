const path = require('path');
const express = require('express');
const store = require('./src/store');
const auth = require('./src/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(auth.loadUser);

// ---------- Регистрация, вход, выход ----------

app.post('/api/register', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Введите корректный email' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Пароль должен быть не короче 6 символов' });
  }
  if (store.findUserByEmail(email)) {
    return res.status(409).json({ error: 'Пользователь с таким email уже есть' });
  }

  // Новый пользователь всегда получает роль user
  const user = store.addUser({
    email,
    passwordHash: auth.hashPassword(password),
    role: 'user',
  });
  auth.startSession(req, res, user);
  res.status(201).json({ email: user.email, role: user.role });
});

app.post('/api/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const user = store.findUserByEmail(email);

  if (!user || !auth.checkPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Неверный email или пароль' });
  }
  auth.startSession(req, res, user);
  res.json({ email: user.email, role: user.role });
});

app.post('/api/logout', (req, res) => {
  auth.endSession(req, res);
  res.json({ ok: true });
});

// Кто сейчас вошёл (null, если никто)
app.get('/api/me', (req, res) => {
  res.json(req.user ? { email: req.user.email, role: req.user.role } : null);
});

// ---------- Расходы (только для администратора) ----------

app.use('/api/expenses', auth.requireAdmin);

app.get('/api/expenses', (req, res) => {
  res.json(store.listExpenses());
});

app.post('/api/expenses', (req, res) => {
  const { error, expense } = parseExpense(req.body);
  if (error) return res.status(400).json({ error });
  res.status(201).json(store.addExpense(expense));
});

app.put('/api/expenses/:id', (req, res) => {
  const { error, expense } = parseExpense(req.body);
  if (error) return res.status(400).json({ error });

  const updated = store.updateExpense(req.params.id, expense);
  if (!updated) return res.status(404).json({ error: 'Запись не найдена' });
  res.json(updated);
});

app.delete('/api/expenses/:id', (req, res) => {
  if (!store.deleteExpense(req.params.id)) {
    return res.status(404).json({ error: 'Запись не найдена' });
  }
  res.json({ ok: true });
});

// Проверка полей записи «Расход»
function parseExpense(body) {
  const title = String(body?.title ?? '').trim();
  const category = String(body?.category ?? '').trim();
  const amount = Number(body?.amount);
  const date = String(body?.date ?? '');

  if (!title) return { error: 'Укажите название' };
  if (!category) return { error: 'Укажите категорию' };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: 'Сумма должна быть больше нуля' };
  }
  if (!isValidDate(date)) return { error: 'Укажите корректную дату' };

  return { expense: { title, category, amount, date } };
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// ---------- Страницы ----------

// Страницу администратора сервер отдаёт только администратору
app.use((req, res, next) => {
  let page;
  try {
    page = path.posix.normalize(decodeURIComponent(req.path));
  } catch {
    return res.sendStatus(400);
  }
  if (page !== '/admin.html') return next();

  res.set('Cache-Control', 'no-store');
  if (req.user?.role !== 'admin') return res.redirect('/');
  next();
});

app.use(express.static(path.join(__dirname, 'public'), { cacheControl: false }));

// ---------- Ошибки ----------

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: status >= 500 ? 'Ошибка сервера' : 'Некорректный запрос',
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});
