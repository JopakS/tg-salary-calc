# Зарплатный калькулятор (Telegram Mini App)

Кроссплатформенный зарплатный калькулятор для iOS и Android с интерактивным календарём смен в нативном стиле Apple HIG (iOS). Работает полностью на клиенте (**Zero-Backend**): настройки и смены синхронизируются между устройствами через `Telegram.WebApp.CloudStorage`, с автоматическим фолбэком на `localStorage` при открытии в обычном браузере.

## Стек

- React + TypeScript + Vite + Tailwind CSS
- Telegram WebApp SDK (`https://telegram.org/js/telegram-web-app.js`)
- `CloudStorage` (ключи `salary_settings` и `shifts_YYYY_MM` до 4096 байт) + `localStorage`

## Локальная сборка

```bash
npm install
npm run build
```

Готовая статика появится в папке `dist/`.

## Деплой и подключение к Telegram-боту

### Вариант A: Vercel (самый быстрый)
1. Залейте проект в репозиторий на GitHub (или установите Vercel CLI: `npm i -g vercel`).
2. Зайдите на [vercel.com](https://vercel.com), нажмите **Add New Project** → выберите репозиторий.
3. Vercel автоматически определит Vite (`Build Command: npm run build`, `Output Directory: dist`). Нажмите **Deploy** и скопируйте выданный HTTPS-адрес.

### Вариант B: GitHub Pages
1. В проекте уже настроено `base: './'` в `vite.config.ts`, поэтому приложение корректно работает из подкаталога `https://<user>.github.io/<repo>/`.
2. Соберите проект (`npm run build`) и опубликуйте содержимое `dist/` в ветку `gh-pages` (или настройте GitHub Actions workflow на публикацию папки `dist`).

### Подключение к Telegram
1. Откройте `@BotFather` в Telegram → выберите бота (или создайте нового командой `/newbot`).
2. Настройте кнопку меню: `/setmenubutton` → выберите бота → вставьте HTTPS-URL задеплоенного приложения.
3. Либо создайте Mini App командой `/newapp` и привяжите её к боту.
