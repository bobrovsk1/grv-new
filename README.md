# GRV / GruzReis

Frontend для логистического сервиса GruzReis. Сейчас проект подготовлен к работе в двух режимах:

- `Mock API` - локальные заглушки с реалистичными тестовыми данными.
- `Real API` - POST-запросы к backend, когда появится `baseURL`.

## Запуск

```bash
npm install
npm run dev
npm run build
```

Локальный dev-сервер Vite обычно доступен на `http://127.0.0.1:5173/`.

## Env

Создайте `.env` или `.env.local`:

```bash
VITE_USE_MOCK_API=true
VITE_API_BASE_URL=https://backend.example.com
VITE_SOCKET_URL=https://backend.example.com
```

Если `VITE_USE_MOCK_API=true` или `VITE_API_BASE_URL` не задан, frontend использует mock API.

## Подключение real backend

Единая точка входа находится в `src/api/client.ts`. Все методы вызывают:

```ts
request(methodName, payload)
```

Формат запроса:

```json
{ "token": "...", "param": "value" }
```

Формат ответа:

```json
{ "success": true, "data": {} }
```

Когда backend будет доступен:

1. Установить `VITE_USE_MOCK_API=false`.
2. Указать `VITE_API_BASE_URL`.
3. Проверить соответствие путей: сейчас клиент отправляет POST на `/{methodName}`.
4. При необходимости адаптировать только `src/api/client.ts`, не страницы.

## Реализованные API-методы

Авторизация:
`authorization`, `check_registration`, `check_phone`, `check_sms`, `save_password`, `restore_password`.

Грузы заказчика:
`get_cargos`, `get_cargo_archives`, `set_cargo`, `publish_cargo`, `set_document`, `del_document`, `set_inv`, `cancel_offer`.

Работа водителя:
`get_works`, `get_work_archives`, `set_offer`, `del_offer`, `set_status`.

Кабинет и финансы:
`get_balance`, `get_transactions`, `get_agreement`, `set_agreement`, `create_payment_sbp`, `create_invoice`.

Профиль и документы:
`set_user`, `set_passport`, `get_passport`, `set_transport`, `get_transport`, `set_company`, `get_company`, `get_pdf1`, `get_inv_pdf`.

Чат:
`get_chats`, `get_messages`, `send_message`.

AI:
`ai_message`, `ai_analyze_cargo`.

## Что работает в mock-режиме

- вход и регистрация;
- активные грузы заказчика;
- создание и редактирование груза;
- публикация груза;
- просмотр и отмена откликов;
- выставление mock-счета;
- документы по грузу;
- архив грузов;
- доступные грузы водителя;
- отклик и отзыв отклика;
- рейсы в работе и смена статуса;
- архив рейсов;
- профиль, паспорт, транспорт, компания;
- баланс и история транзакций;
- договор оферты;
- создание СБП-платежа;
- mock PDF заявки и счета;
- список чатов, история сообщений и отправка сообщения;
- AI-чат и анализ груза.

## UI-структура

Переиспользуемые компоненты вынесены в `src/ui`:

- `Button`
- `Input`
- `Modal`
- `Card`
- `StatusBadge`
- `Tabs`
- `EmptyState`
- `Loader`
- `ErrorBlock`

Базовая дизайн-система находится в `src/ui/ui.css`: цвета, отступы, радиусы, тени и адаптивная сетка. После передачи референса визуал можно переносить через этот слой и локальные page-компоненты.

## Checklist ручной проверки

- [ ] `npm install`
- [ ] `npm run dev`
- [ ] `npm run build`
- [ ] mock-вход: `+79990000000` и любой пароль
- [ ] регистрация: код `1111`, любой пароль
- [ ] создание груза
- [ ] публикация груза
- [ ] отклик водителя
- [ ] выставление счета
- [ ] чат и отправка сообщения
- [ ] баланс и транзакции
- [ ] профиль, паспорт, транспорт, компания
- [ ] генерация mock PDF
- [ ] AI-запрос

## Осталось после появления backend

- сверить реальные названия полей в payload/data;
- проверить авторизацию token и обработку 401/403;
- заменить mock PDF на реальную ссылку или файл;
- добавить e2e-тесты на реальные сценарии;
- перенести визуальный стиль с будущего референса.
