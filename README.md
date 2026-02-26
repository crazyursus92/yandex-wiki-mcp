# Yandex Wiki MCP Server

MCP-сервер для работы с [Yandex Wiki API](https://yandex.ru/support/wiki/en/api-ref/about) — чтение и редактирование wiki-страниц, управление динамическими таблицами.

## Возможности

### Страницы
- Получение страниц по slug или ID (с поддержкой ревизий)
- Создание страниц (page, wysiwyg, grid, cloud_page, template)
- Обновление заголовка и контента (с поддержкой 3-way merge)
- Удаление страниц (с токеном восстановления)
- Клонирование страниц
- Добавление контента (в начало/конец страницы, в секцию, по якорю)
- Получение ресурсов страницы (вложения, таблицы, документы)

### Динамические таблицы (Grids)
- Создание, получение, обновление, удаление таблиц
- Добавление/удаление строк и колонок
- Обновление ячеек
- Перемещение строк и колонок
- Клонирование таблиц
- Фильтрация и сортировка данных

## Требования

- Node.js 18+
- OAuth-токен Yandex или IAM-токен
- ID организации (Yandex 360 или Yandex Cloud)

## Установка

```bash
git clone <repository-url>
cd yandex-wiki-mcp
npm install
```

## Настройка

Скопируйте `.env.example` в `.env` и заполните:

```bash
cp .env.example .env
```

| Переменная | Описание |
|-----------|----------|
| `YANDEX_WIKI_TOKEN` | OAuth-токен ([получить токен](https://oauth.yandex.ru/authorize?response_type=token&client_id=4e3be0b101cd4fcdb263141ff8e54565)) |
| `YANDEX_WIKI_IAM_TOKEN` | IAM-токен (только для Yandex Cloud) |
| `YANDEX_WIKI_ORG_ID` | ID организации Yandex 360 for Business |
| `YANDEX_WIKI_CLOUD_ORG_ID` | ID организации Yandex Cloud |
| `YANDEX_WIKI_BASE_URL` | Базовый URL API (по умолчанию: `https://api.wiki.yandex.net`) |

Необходимо указать один из токенов и один из ID организации.

## Запуск

```bash
# Разработка
npm run serve

# Продакшн
npm run build
npm start
```

## Подключение к Claude Code

В `~/.claude/settings.json`:

```json
{
  "mcpServers": {
    "yandex-wiki": {
      "command": "node",
      "args": ["/path/to/yandex-wiki-mcp/dist/server.js"],
      "env": {
        "YANDEX_WIKI_TOKEN": "your-token",
        "YANDEX_WIKI_ORG_ID": "your-org-id"
      }
    }
  }
}
```

## Доступные инструменты

### Страницы (9 инструментов)
| Инструмент | Описание |
|-----------|----------|
| `page_get_by_slug` | Получить страницу по slug |
| `page_get_by_id` | Получить страницу по ID |
| `page_create` | Создать страницу |
| `page_update` | Обновить страницу |
| `page_delete` | Удалить страницу |
| `page_clone` | Клонировать страницу |
| `page_append_content` | Добавить контент к странице |
| `page_get_grids` | Получить таблицы страницы |
| `page_get_resources` | Получить ресурсы страницы |

### Динамические таблицы (12 инструментов)
| Инструмент | Описание |
|-----------|----------|
| `grid_create` | Создать таблицу |
| `grid_get` | Получить таблицу |
| `grid_update` | Обновить заголовок/сортировку |
| `grid_delete` | Удалить таблицу |
| `grid_add_rows` | Добавить строки |
| `grid_remove_rows` | Удалить строки |
| `grid_add_columns` | Добавить колонки |
| `grid_remove_columns` | Удалить колонки |
| `grid_update_cells` | Обновить ячейки |
| `grid_move_rows` | Переместить строки |
| `grid_move_columns` | Переместить колонки |
| `grid_clone` | Клонировать таблицу |

## Технологии

- TypeScript 5.9
- MCP SDK (@modelcontextprotocol/sdk)
- Zod 4 (валидация параметров)
