// Назначение роли: npm run set-role -- user@mail.ru admin

const store = require('../src/store');

const email = String(process.argv[2] ?? '').trim().toLowerCase();
const role = process.argv[3] ?? 'admin';

if (!email || !['admin', 'user'].includes(role)) {
  console.error('Использование: npm run set-role -- <email> <admin|user>');
  process.exit(1);
}
if (!store.setRole(email, role)) {
  console.error(`Пользователь ${email} не найден. Сначала зарегистрируйте его на сайте.`);
  process.exit(1);
}
console.log(`Пользователю ${email} назначена роль ${role}`);
