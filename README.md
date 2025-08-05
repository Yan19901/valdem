# ValDem - Премиальная женская одежда

ValDem - это интернет-магазин премиальной женской одежды, созданный с использованием современных веб-технологий.

## 🚀 Технологии

- **Next.js 15.4.5** - React фреймворк с App Router
- **TypeScript** - типизированный JavaScript
- **Tailwind CSS 3.4.11** - utility-first CSS framework
- **MySQL 8.0** - реляционная база данных
- **Prisma** - современный ORM для Node.js
- **Docker** - контейнеризация для разработки

## 📁 Структура проекта

```
valdem/
├── src/
│   ├── app/                 # Next.js App Router страницы
│   │   ├── admin/          # Админ панель
│   │   ├── api/            # API маршруты
│   │   ├── globals.css     # Глобальные стили
│   │   ├── layout.tsx      # Основной лейаут
│   │   └── page.tsx        # Главная страница
│   ├── components/         # React компоненты
│   ├── lib/               # Утилиты и хелперы
│   └── store/             # Состояние приложения
├── prisma/
│   ├── schema.prisma      # Схема базы данных
│   └── seed.ts           # Начальные данные
├── docker-compose.dev.yml # Docker конфигурация
└── README.md
```

## 🛠 Установка и запуск

### 1. Клонировать репозиторий
```bash
git clone https://github.com/yourusername/valdem.git
cd valdem
```

### 2. Установить зависимости
```bash
npm install
```

### 3. Настроить базу данных
```bash
# Запустить MySQL в Docker
docker compose -f docker-compose.dev.yml up -d

# Применить схему базы данных
npm run db:push

# Заполнить начальными данными
npm run db:seed
```

### 4. Настроить переменные окружения
Создать файл `.env` на основе `.env.example`:
```env
DATABASE_URL="mysql://valdem:password@localhost:3307/valdem"
ADMIN_PASSWORD="valdem2024admin"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 5. Запустить проект
```bash
npm run dev
```

Сайт будет доступен по адресу http://localhost:3000

## 📊 База данных

Проект включает полную схему базы данных с:
- **10 категорий** товаров (Жакеты, Пальто, Платья, и др.)
- **24 премиальных товара** с реалистичными данными
- **Варианты товаров** с размерами и цветами
- **Систему заказов** с полной информацией о покупателях

## 🔧 Команды разработки

```bash
# Разработка
npm run dev              # Запуск dev сервера
npm run build           # Сборка для продакшена
npm start              # Запуск production сервера

# База данных
npm run db:push        # Применить схему к БД
npm run db:seed        # Заполнить тестовыми данными
npm run db:studio      # Открыть Prisma Studio

# Код
npm run lint           # Проверка ESLint
npm run type-check     # Проверка TypeScript
```

## 🎨 Особенности

- **Адаптивный дизайн** для всех устройств
- **SEO оптимизация** с meta тегами и Open Graph
- **Админ панель** для управления товарами и заказами
- **Система аутентификации** для администраторов
- **API маршруты** для интеграции с внешними сервисами
- **TypeScript** для безопасности типов
- **Современный UI** с анимациями и переходами

## 🚀 Развертывание

Подробные инструкции по развертыванию см. в файле `DEPLOYMENT.md`.

## 📄 Лицензия

MIT License - см. файл [LICENSE](LICENSE)

## 👥 Команда

Проект создан для демонстрации современных веб-технологий в e-commerce.