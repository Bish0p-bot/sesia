const authSection = document.getElementById('auth-section');
const deniedSection = document.getElementById('denied-section');
const form = document.getElementById('auth-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const errorText = document.getElementById('auth-error');
const submitBtn = document.getElementById('submit-btn');
const toggleBtn = document.getElementById('toggle-btn');

let isRegister = false;

// Администратор попадает на страницу управления, остальные видят «Нет доступа»
function showUser(user) {
  if (user?.role === 'admin') {
    location.replace('admin.html');
    return;
  }
  authSection.hidden = Boolean(user);
  deniedSection.hidden = !user;
  document.getElementById('denied-email').textContent = user?.email ?? '';
}

// Переключение между входом и регистрацией
toggleBtn.addEventListener('click', () => {
  isRegister = !isRegister;
  document.getElementById('form-title').textContent = isRegister ? 'Регистрация' : 'Вход';
  submitBtn.textContent = isRegister ? 'Зарегистрироваться' : 'Войти';
  toggleBtn.textContent = isRegister
    ? 'Уже есть аккаунт? Войти'
    : 'Нет аккаунта? Зарегистрироваться';
  passwordInput.autocomplete = isRegister ? 'new-password' : 'current-password';
  showError(errorText, '');
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  showError(errorText, '');
  submitBtn.disabled = true;
  try {
    const user = await api('POST', isRegister ? '/api/register' : '/api/login', {
      email: emailInput.value,
      password: passwordInput.value,
    });
    form.reset();
    showUser(user);
  } catch (error) {
    showError(errorText, error.message);
  } finally {
    submitBtn.disabled = false;
  }
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  await api('POST', '/api/logout');
  showUser(null);
});

// При открытии страницы проверяем, выполнен ли вход
api('GET', '/api/me')
  .then(showUser)
  .catch((error) => {
    showUser(null);
    showError(errorText, error.message);
  });
