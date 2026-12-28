# Домашний бюджет

Веб-приложение для учёта расходов. Экзаменационный билет № 19.

Стек: Node.js, Express, HTML, Tailwind CSS.

## Запуск

```bash
npm install
npm start
```

Приложение откроется на http://localhost:3000. В GitHub Codespaces ссылка есть на вкладке **Ports**, порт 3000.

## Как назначить администратора

1. Зарегистрируйтесь на сайте. Новый пользователь получает роль `user` и видит «Нет доступа».
2. Откройте `data/db.json`, найдите пользователя в `users` и замените `"role": "user"` на `"role": "admin"`. То же самое делает команда:

   ```bash
   npm run set-role -- user@mail.ru admin
   ```

3. Обновите страницу: откроется панель управления.

## Замена Firebase

Firebase в среде запуска недоступен, поэтому его функции выполняет сервер:

| В билете | В проекте |
| --- | --- |
| Firebase Authentication | `src/auth.js`: хеши паролей (scrypt) и сессии в cookie |
| Cloud Firestore | `src/store.js`: коллекции `users` и `expenses` в `data/db.json` |
| Назначение роли в консоли Firebase | правка `data/db.json` или `npm run set-role` |

Файл `data/db.json` создаётся при первой регистрации и не попадает в Git.

## Структура

```
server.js            сервер Express: API и раздача папки public
src/auth.js          пароли, сессии, проверка роли
src/store.js         хранилище данных
src/input.css        исходные стили Tailwind и палитра билета
scripts/set-role.js  назначение роли
public/index.html    вход и регистрация
public/admin.html    панель управления
public/js/           скрипты страниц
public/css/style.css собранные стили
public/fonts/        шрифт Inter
```

## Стили

Готовый `style.css` лежит в репозитории. После изменения классов или палитры пересоберите его:

```bash
npm run build:css
```

## Docker

```bash
docker build -t home-budget .
docker run -p 3000:3000 home-budget
```
