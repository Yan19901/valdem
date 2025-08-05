# Руководство по развертыванию ValDem

Это руководство описывает процесс развертывания интернет-магазина ValDem на VPS с использованием Docker, nginx и PM2.

## Предварительные требования

- VPS с Ubuntu 20.04+ или Debian 11+
- Доменное имя (например, valdem.ru)
- SSL сертификат (можно получить через Let's Encrypt)
- Минимум 2GB RAM, 20GB дисковое пространство

## 1. Подготовка сервера

### Обновление системы
```bash
sudo apt update && sudo apt upgrade -y
```

### Установка Docker
```bash
# Установка Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Установка Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### Установка Node.js и PM2
```bash
# Установка Node.js через NodeSource
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Установка PM2 глобально
sudo npm install -g pm2
```

### Установка nginx
```bash
sudo apt install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

## 2. Клонирование и настройка проекта

### Клонирование репозитория
```bash
cd /var/www
sudo git clone https://github.com/yourusername/valdem.git
sudo chown -R $USER:$USER /var/www/valdem
cd valdem
```

### Настройка переменных окружения
```bash
# Создание .env файла
cp .env.example .env

# Редактирование переменных окружения
nano .env
```

Пример `.env` файла:
```env
# База данных
DATABASE_URL="mysql://valdem_user:secure_password@localhost:3306/valdem_db"

# Секретные ключи
NEXTAUTH_SECRET="your-super-secret-key-here"
NEXTAUTH_URL="https://valdem.ru"

# Админ-панель
ADMIN_PASSWORD="your-secure-admin-password"

# Окружение
NODE_ENV="production"
PORT=3000

# Email (если используется)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Платежи (если используется)
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Мониторинг
SENTRY_DSN="https://your-sentry-dsn"
```

## 3. Настройка базы данных с Docker

### Создание docker-compose.yml для базы данных
```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: valdem_mysql
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: valdem_db
      MYSQL_USER: valdem_user
      MYSQL_PASSWORD: secure_password
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./mysql/init:/docker-entrypoint-initdb.d
    command: --default-authentication-plugin=mysql_native_password

  redis:
    image: redis:7-alpine
    container_name: valdem_redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  mysql_data:
  redis_data:
```

### Запуск базы данных
```bash
docker-compose up -d
```

## 4. Сборка и развертывание приложения

### Установка зависимостей и сборка
```bash
npm install
npm run build
```

### Настройка PM2
Создайте файл `ecosystem.config.js`:
```javascript
module.exports = {
  apps: [
    {
      name: 'valdem',
      script: 'npm',
      args: 'start',
      cwd: '/var/www/valdem',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: '/var/log/pm2/valdem-error.log',
      out_file: '/var/log/pm2/valdem-out.log',
      log_file: '/var/log/pm2/valdem.log',
      time: true,
      max_restarts: 10,
      min_uptime: '10s',
      max_memory_restart: '500M'
    }
  ]
}
```

### Запуск через PM2
```bash
# Создание директории для логов
sudo mkdir -p /var/log/pm2
sudo chown -R $USER:$USER /var/log/pm2

# Запуск приложения
pm2 start ecosystem.config.js

# Сохранение конфигурации PM2
pm2 save
pm2 startup

# Выполните команду, которую выдаст pm2 startup
```

## 5. Настройка nginx

### Создание конфигурации nginx
```bash
sudo nano /etc/nginx/sites-available/valdem.ru
```

Содержимое файла:
```nginx
# Кэширование статических файлов
proxy_cache_path /var/cache/nginx/valdem levels=1:2 keys_zone=valdem_cache:10m max_size=1g inactive=60m use_temp_path=off;

# Ограничение запросов
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;

server {
    listen 80;
    server_name valdem.ru www.valdem.ru;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name valdem.ru www.valdem.ru;

    # SSL конфигурация
    ssl_certificate /etc/letsencrypt/live/valdem.ru/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/valdem.ru/privkey.pem;
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:50m;
    ssl_session_tickets off;

    # Современные SSL настройки
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # HSTS
    add_header Strict-Transport-Security "max-age=63072000" always;

    # Безопасность
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";

    # Gzip сжатие
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;

    # Основной проксирование к Next.js
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # API роуты с ограничением запросов
    location /api/ {
        limit_req zone=api burst=20 delay=10;
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Особые ограничения для админки
    location /api/admin/auth {
        limit_req zone=login burst=5 delay=3;
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check
    location /api/health {
        proxy_pass http://localhost:3000;
        access_log off;
    }

    # Next.js статические файлы с долгим кэшированием
    location /_next/static/ {
        proxy_pass http://localhost:3000;
        proxy_cache valdem_cache;
        proxy_cache_valid 200 1y;
        proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
        add_header Cache-Control "public, immutable, max-age=31536000";
        add_header X-Cache-Status $upstream_cache_status;
    }

    # Изображения и медиа файлы
    location ~* \.(jpg|jpeg|png|gif|ico|svg|webp)$ {
        proxy_pass http://localhost:3000;
        proxy_cache valdem_cache;
        proxy_cache_valid 200 30d;
        add_header Cache-Control "public, max-age=2592000";
        add_header X-Cache-Status $upstream_cache_status;
    }

    # Ограничение размера файлов для загрузки
    client_max_body_size 10M;

    # Логирование
    access_log /var/log/nginx/valdem_access.log;
    error_log /var/log/nginx/valdem_error.log;
}
```

### Активация сайта
```bash
sudo ln -s /etc/nginx/sites-available/valdem.ru /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 6. Получение SSL сертификата

### Установка Certbot
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### Получение сертификата
```bash
sudo certbot --nginx -d valdem.ru -d www.valdem.ru
```

### Автоматическое обновление
```bash
sudo crontab -e
# Добавить строку:
# 0 12 * * * /usr/bin/certbot renew --quiet
```

## 7. Настройка мониторинга

### Создание скрипта мониторинга
```bash
nano /var/www/valdem/monitor.sh
```

```bash
#!/bin/bash

# Проверка здоровья приложения
HEALTH_URL="https://valdem.ru/api/health"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ $STATUS -ne 200 ]; then
    echo "$(date): Health check failed with status $STATUS" >> /var/log/valdem/monitor.log
    # Перезапуск приложения
    pm2 restart valdem
    
    # Отправка уведомления (настройте под ваш сервис)
    # curl -X POST "https://api.telegram.org/bot$BOT_TOKEN/sendMessage" \
    #      -d "chat_id=$CHAT_ID&text=ValDem application restarted due to health check failure"
fi
```

```bash
chmod +x /var/www/valdem/monitor.sh

# Добавление в cron для проверки каждые 5 минут
crontab -e
# */5 * * * * /var/www/valdem/monitor.sh
```

## 8. Резервное копирование

### Создание скрипта бэкапа
```bash
nano /var/www/valdem/backup.sh
```

```bash
#!/bin/bash

BACKUP_DIR="/var/backups/valdem"
DATE=$(date +%Y%m%d_%H%M%S)

# Создание директории для бэкапов
mkdir -p $BACKUP_DIR

# Бэкап базы данных
docker exec valdem_mysql mysqldump -u valdem_user -psecure_password valdem_db > $BACKUP_DIR/db_backup_$DATE.sql

# Бэкап загруженных файлов (если есть)
tar -czf $BACKUP_DIR/uploads_backup_$DATE.tar.gz /var/www/valdem/public/uploads

# Очистка старых бэкапов (старше 7 дней)
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "$(date): Backup completed" >> /var/log/valdem/backup.log
```

```bash
chmod +x /var/www/valdem/backup.sh

# Ежедневный бэкап в 2:00
crontab -e
# 0 2 * * * /var/www/valdem/backup.sh
```

## 9. Обновление приложения

### Создание скрипта обновления
```bash
nano /var/www/valdem/deploy.sh
```

```bash
#!/bin/bash

cd /var/www/valdem

# Получение обновлений из git
git fetch origin
git reset --hard origin/main

# Установка/обновление зависимостей
npm ci --production

# Сборка приложения
npm run build

# Перезапуск через PM2
pm2 restart valdem

# Проверка статуса
pm2 status

echo "$(date): Deployment completed" >> /var/log/valdem/deploy.log
```

```bash
chmod +x /var/www/valdem/deploy.sh
```

## 10. Полезные команды для администрирования

### PM2 команды
```bash
# Просмотр статуса
pm2 status

# Просмотр логов
pm2 logs valdem

# Перезапуск
pm2 restart valdem

# Остановка
pm2 stop valdem

# Мониторинг ресурсов
pm2 monit
```

### Docker команды
```bash
# Просмотр запущенных контейнеров
docker ps

# Логи базы данных
docker logs valdem_mysql

# Подключение к базе данных
docker exec -it valdem_mysql mysql -u valdem_user -p valdem_db
```

### nginx команды
```bash
# Проверка конфигурации
sudo nginx -t

# Перезагрузка конфигурации
sudo systemctl reload nginx

# Просмотр логов
sudo tail -f /var/log/nginx/valdem_access.log
sudo tail -f /var/log/nginx/valdem_error.log
```

## 11. Troubleshooting

### Проблемы с подключением к базе данных
```bash
# Проверка состояния контейнера
docker ps
docker logs valdem_mysql

# Проверка подключения
docker exec -it valdem_mysql mysql -u valdem_user -p
```

### Проблемы с PM2
```bash
# Полная перезагрузка PM2
pm2 kill
pm2 start ecosystem.config.js

# Очистка логов
pm2 flush
```

### Проблемы с SSL
```bash
# Проверка сертификата
sudo certbot certificates

# Тестовое обновление
sudo certbot renew --dry-run
```

## 12. Безопасность

### Настройка firewall
```bash
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw allow 3306  # только если нужен внешний доступ к БД
```

### Обновления безопасности
```bash
# Настройка автоматических обновлений безопасности
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

### Мониторинг логов
```bash
# Установка fail2ban для защиты от брутфорса
sudo apt install fail2ban

# Создание jail для nginx
sudo nano /etc/fail2ban/jail.local
```

Добавьте конфигурацию:
```ini
[nginx-http-auth]
enabled = true
filter = nginx-http-auth
logpath = /var/log/nginx/valdem_error.log
maxretry = 3
bantime = 3600

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
logpath = /var/log/nginx/valdem_error.log
maxretry = 10
bantime = 600
```

---

Этот документ покрывает полный процесс развертывания. Для продакшн-среды рекомендуется также настроить:
- Мониторинг с помощью Prometheus/Grafana
- Централизованное логирование (ELK Stack)
- CDN для статических файлов
- Множественные серверы с балансировщиком нагрузки