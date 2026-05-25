# work_log

Простой журнал работ на строительном объекте.

## Стек

- Frontend: React + TypeScript + Vite
- Backend: NestJS
- DB: PostgreSQL
- ORM: Drizzle
- Docker Compose: одна команда поднимает БД, API и веб-приложение.

## Что реализовано

- список записей журнала
- фильтр по датам
- сортировка по дате
- добавление записи
- редактирование существующей записи
- удаление записи
- справочник видов работ в отдельной таблице
- список пользователей и должностей в отдельной таблице
- автоматическое создание таблиц и заполнение мок-данными при старте API

## Запуск

Из корня проекта:

docker-compose up --build

После запуска:

- Web: http://localhost:5173
- API: http://localhost:3001
- Health: http://localhost:3001/health

## API
GET    /health
GET    /work-types
GET    /users
GET    /work-logs?dateFrom=2026-05-01&dateTo=2026-05-31&sort=desc
POST   /work-logs
PATCH  /work-logs/:id
DELETE /work-logs/:id

## Пример POST /work-logs

json:

{
  "workDate": "2026-05-24",
  "workTypeId": 1,
  "quantity": 24,
  "unit": "м²",
  "userId": 1,
  "comment": "Секция А, 2 этаж"
}

## Полезные команды

docker-compose down

docker-compose down -v

Команда `docker-compose down -v` удалит volume PostgreSQL и при следующем запуске база заново заполнится мок-данными
