# GeoDB Explorer

Учебное SPA-приложение на **Angular 20** — справочник стран, регионов и городов мира
на основе открытого [GeoDB Cities API](https://rapidapi.com/wirefreethought/api/geodb-cities) (RapidAPI).

Проект сделан во время стажировки frontend-разработчиком.

## Возможности

- **Страны** — список с поиском по названию и пагинацией; карточка страны с вкладками
  «Регионы», «Города», «Места».
- **Регионы** — карточка региона с административными единицами и городами.
- **Города** — список с поиском и фильтром по странам; карточка города с текущим местным
  временем (обновляется каждую секунду) и вкладками «Места» и «Города рядом»
  (фильтр по радиусу 1–100 км).
- **Вложенная маршрутизация**: страна → регион → города / единицы, город → места / соседние города.
- **Ограничение частоты запросов**: бесплатный тариф API допускает примерно один запрос в секунду,
  поэтому все запросы проходят через очередь (`RequestLimiter`), которая выдерживает паузу
  1,5 с между ними.

## Стек

| | |
|---|---|
| Фреймворк | Angular 20 (standalone-компоненты, zoneless change detection, новый control flow `@for`) |
| Язык | TypeScript 5.8 |
| Данные | `HttpClient`, RxJS (`concatMap`, `timer`, `BehaviorSubject`, `async` pipe) |
| Формы | Reactive Forms (`FormControl`) — поиск и фильтры |
| Стили | Tailwind CSS 4 |
| Даты и время | Luxon |
| Тесты | Karma + Jasmine |

## Структура

```
src/app/
├── components/          # страницы: home, countries, cities и их вложенные карточки
├── sharedComponents/    # переиспользуемые: dataList (таблица + поиск + пагинация),
│                        #   filter (по странам), distanceFilter (радиус), time (местное время)
├── services/            # CityService, CountryService, PlaceService — обёртки над API
│   ├── geoDbApi.ts      #   базовый URL и заголовки RapidAPI
│   ├── requestGuard.service.ts  # очередь запросов с ограничением частоты
│   └── dataSharing.service.ts   # обмен данными между компонентами
└── view_models/         # модели: City, Country, Region, Division, Place
```

## Запуск

Нужны [Node.js](https://nodejs.org/) 20+ и бесплатный ключ GeoDB Cities API на
[RapidAPI](https://rapidapi.com/wirefreethought/api/geodb-cities).

```bash
npm install

# создайте файл с ключом (он в .gitignore и не попадёт в репозиторий)
cp src/environments/environment.example.ts src/environments/environment.ts
# откройте environment.ts и вставьте свой ключ вместо YOUR_RAPIDAPI_KEY

npm start
```

Приложение откроется на `http://localhost:4200/`.

Другие команды: `npm run build` — продакшн-сборка в `dist/`, `npm test` — юнит-тесты.
