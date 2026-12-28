// Локальная замена Firebase Authentication: пароли, сессии, проверка роли.

const crypto = require('crypto');
const store = require('./store');

const COOKIE = 'session';

// Сессии хранятся в памяти: после перезапуска сервера нужно войти снова
const sessions = new Map(); // токен -> id пользователя

// Пароль хранится не открытым текстом, а в виде «соль:хеш»
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function checkPassword(password, passwordHash) {
  const [salt, hash] = passwordHash.split(':');
  const actual = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(actual, Buffer.from(hash, 'hex'));
}

function getToken(req) {
  const cookies = (req.headers.cookie ?? '').split(';').map((item) => item.trim());
  const cookie = cookies.find((item) => item.startsWith(`${COOKIE}=`));
  return cookie?.slice(COOKIE.length + 1);
}

function startSession(req, res, user) {
  sessions.delete(getToken(req));
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, user.id);
  // httpOnly: скрипты на странице не могут прочитать cookie
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax' });
}

function endSession(req, res) {
  sessions.delete(getToken(req));
  res.clearCookie(COOKIE);
}

// Определяет пользователя по cookie. Роль каждый раз берётся из базы
function loadUser(req, res, next) {
  const userId = sessions.get(getToken(req));
  req.user = userId ? store.findUserById(userId) : undefined;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Войдите в систему' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Нет доступа' });
  next();
}

module.exports = {
  hashPassword,
  checkPassword,
  startSession,
  endSession,
  loadUser,
  requireAdmin,
};
