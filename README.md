# CENT.GG

An independent English-language CEnT-S preparation workspace. Stage 1 delivers the landing page, dashboard, mock catalogue, timed simulator and a question-by-question results review.

## Run locally

Use Node.js 24.13 or later in the 24.x LTS line and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For an optimized build, use `npm run build` and `npm start`. Run `npm run typecheck` for a standalone TypeScript check.

## Docker — показ на экзамене

Открой Docker Desktop и дождись запуска движка. В терминале PowerShell в VS Code выполни команды по одной. Для показа достаточно Docker Desktop и папки проекта. Зависимости и Node.js устанавливаются внутри образа.

```powershell
Set-Location E:\cent-gg
docker compose config
docker compose build
docker image ls cent-gg
docker compose up -d
docker compose ps
docker compose logs --tail 20 web
```

1. `config` проверяет и выводит итоговую конфигурацию. `build` собирает образ по [Dockerfile](Dockerfile). Команда `image ls` показывает его тег, ID и размер. Надпись `CACHED` означает, что Docker повторно использовал готовый результат шага.
2. `up -d` создаёт и запускает сервис в фоне. В выводе `ps` покажи статус и проброс порта. В `logs` найди сообщение о готовности Next.js. Параметр `--tail 20` ограничивает вывод последними 20 строками.
3. Открой [каталог экзаменов](http://127.0.0.1:8080/mock-exams). Выбери **Quick Check → Exam details → Begin exam**, отметь ответ и дождись сохранения. Обнови вкладку и покажи выбранный вариант.
4. В терминале выполни команды ниже. Первая покажет каталог через REST API, вторая выполнит команду внутри работающего контейнера и выведет пользователя процесса. Ожидается `node`.

```powershell
Invoke-RestMethod http://127.0.0.1:8080/api/exams
docker compose exec web whoami
```

Для демонстрации тома сначала задай дату экзамена в Dashboard. Затем пересоздай контейнер и обнови [Dashboard](http://127.0.0.1:8080/dashboard) в том же браузере. Дата сохранится. Для доступа к истории важна cookie браузера.

```powershell
docker compose down
docker compose up -d
docker compose ps
```

После показа выполни `docker compose down`. Эта команда удаляет контейнер и сеть проекта. Образ и именованный том сохраняются. Флаг `-v` удаляет также том с базой. Для простой паузы и продолжения используй `docker compose stop` и `docker compose start`.

### Объяснение Dockerfile

| Инструкция | Что она делает в CENT.GG |
| --- | --- |
| `FROM node:24-bookworm-slim AS build` | Начинает этап сборки с облегчённого образа Debian Bookworm с Node.js 24. Имя этапа используется при копировании файлов. |
| `WORKDIR /app` | Создаёт рабочую папку, если требуется, и задаёт её для дальнейших команд этапа. |
| `COPY package.json package-lock.json ./` | Копирует описание зависимостей и зафиксированные версии. Изменение кода страницы позволяет повторно использовать слой установки пакетов. |
| `RUN npm ci --no-audit --no-fund` | Во время сборки ставит зависимости по lock-файлу. Флаги отключают автоматический аудит при установке и сообщения о финансировании. |
| `COPY . .` | Копирует файлы из контекста сборки в рабочую папку. [.dockerignore](.dockerignore) исключает локальные зависимости Windows, сборки, пользовательскую БД и файлы окружения. |
| `ENV CENT_STANDALONE=1 NEXT_TELEMETRY_DISABLED=1` | Включает режим standalone через [next.config.ts](next.config.ts) и отключает телеметрию сборки. |
| `RUN npm run build` | Вызывает скрипт из package.json. Next.js собирает приложение и создаёт сервер для запуска. |
| `FROM … AS runtime` | Начинает чистый этап для запуска. В итоговый образ попадают выбранные файлы первого этапа. Это уменьшает размер образа. |
| `ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000` | Включает рабочий режим. Сервер слушает порт 3000 на всех сетевых интерфейсах контейнера, в том числе доступном через Docker. |
| `ENV CENT_DB_PATH=…` | Определяет путь к SQLite внутри подключённого тома. |
| `COPY --from=build` | Переносит сервер и его зависимости, статические файлы, картинки и исходный банк заданий. При первом открытии пустой базы приложение загружает задания из seed.json. |
| `RUN mkdir -p … && chown node:node …` | Создаёт каталог базы и передаёт его пользователю и группе node. Вторая команда выполняется после успеха первой. |
| `USER node` | Запускает приложение с правами обычного пользователя. |
| `EXPOSE 3000` | Документирует внутренний порт. Публикацию порта задаёт Compose. |
| `CMD ["node", "server.js"]` | Команда запуска по умолчанию. Массив задаёт программу и аргумент без дополнительной оболочки. |

### Объяснение compose.yaml

| Поле | Зачем оно нужно |
| --- | --- |
| `services.web` | Описывает один сервис с именем web. Next.js обслуживает страницы и API. SQLite работает в том же процессе. |
| `build: .` | Берёт текущую папку проекта как контекст сборки и использует Dockerfile из неё. |
| `image: cent-gg:local` | Задаёт имя образа cent-gg и тег local. |
| `127.0.0.1:8080:3000` | Docker принимает подключения на этом компьютере по порту 8080 и направляет их в порт 3000 контейнера. |
| `volumes` | Верхний уровень объявляет именованный том study-data. Внутри web указано, куда подключить его в контейнере — /app/storage. |

### Короткие ответы преподавателю

- **Что такое образ?** Набор слоёв файловой системы и параметров запуска. Из одного образа можно создать несколько контейнеров.
- **Что такое контейнер?** Экземпляр образа со своим изменяемым слоем, сетевым окружением и состоянием. При запуске Docker выполняет основной процесс. Когда он завершается, контейнер останавливается.
- **Чем контейнер отличается от виртуальной машины?** Контейнеры используют общее ядро ОС. У каждой виртуальной машины своё ядро. Здесь Docker Desktop запускает Linux-контейнеры внутри Linux-среды на Windows.
- **Зачем Compose, если есть Dockerfile?** Dockerfile описывает сборку образа. Compose хранит конфигурацию запуска сервисов, их портов, сети и томов.
- **Чем RUN отличается от CMD?** RUN выполняется при сборке, CMD задаёт команду по умолчанию при старте контейнера.
- **Чем том отличается от bind mount?** Именованным томом управляет Docker. При bind mount подключают конкретную папку или файл компьютера.
- **Что делать после правки кода?** Выполнить `docker compose up -d --build`. Команда соберёт образ и обновит сервис. Простой перезапуск использует прежний образ.
- **Как показать сборку без Compose?** После `docker compose down` можно выполнить команды ниже. Ключ `-t` задаёт имя и тег, точка задаёт контекст, `-p` публикует порт, `--rm` удаляет демонстрационный контейнер после остановки. Этот разовый запуск использует отдельную временную базу.

```powershell
docker build -t cent-gg:local .
docker run --rm -d --name cent-demo -p 127.0.0.1:8080:3000 cent-gg:local
docker logs cent-demo
docker stop cent-demo
```

## Verify the release

```sh
npm run build
npm test
```

The Playwright suite starts the production build on port 3127 with a new temporary SQLite file. Windows uses installed Microsoft Edge by default. On Linux/macOS install the browser with `npx playwright install chromium`. Set `CENT_BROWSER_CHANNEL` to select another installed Playwright channel.

## Try the rehearsal

Open Mock exams, choose the short Quick check or the full rehearsal, and confirm the start. Each section has its own clock. Leaving the page saves the current position while the clock continues. Reopen the dashboard in the same browser to resume. After submission, review the raw practice score and explanations. The landing page uses a clearly labelled sample workspace. The personal dashboard uses your own attempts.

The local stage uses Node's built-in SQLite driver and an anonymous HttpOnly cookie. Set `CENT_DB_PATH` to choose a persistent database file. By default the app creates `.local/cent.sqlite` on first use. Exam definitions, timings, rules, scoring and original questions are initialized from `data/seed.json`; the running simulator reads the database. A new database imports the seed once. Existing attempts retain their snapshots across edits to the catalogue.

| Rehearsal | Questions | Sections | Time |
| --- | ---: | ---: | ---: |
| Quick Check | 6 | 3 | 12 minutes |
| Full Rehearsal | 65 | 6 | 140 minutes |

The two rehearsals use separate questions. Clearing the workspace cookie disconnects the browser from its history. The theme preference is the only value stored in localStorage.

## Content

CENT.GG is independent of CISIA. All practice items are original demonstrations. The full mock follows the [current CISIA syllabus](https://cisiaonline.it/en/cent/cent-s/structure-and-syllabus), checked on 25 November 2026. Review results show raw practice scores. Official normalisation is performed by CISIA.

See [ROADMAP.md](ROADMAP.md) for delivery status and [ARCHITECTURE.md](ARCHITECTURE.md) for the planned FastAPI and PostgreSQL implementation.
