# Pixset Studio Website — Обновления для Byte Blaster (v1.0.4)

Эта папка содержит готовые файлы для репозитория сайта `Pixset-Studio/pixset-studio.github.io`, приведённые к единому стилю с игрой и оформлением витрины достижений Hearthhold.

## Состав папки `Site/`

- `byte-blaster/assets/ach-atlas.webp` — текстурный атлас первых 50 иконок достижений Byte Blaster (сетка 10x5).
- `byte-blaster/assets/bb-achievements.js` — витрина 100 достижений Byte Blaster (`ByteBlasterAchievements.mountShowcase`), полностью повторяющая формат `Hearthhold`: общая сводка с процентом, счётчики рангов (Бронза / Серебро / Золото), 8 вкладок категорий, фильтры статуса и ранга, даты открытия и прогресс-бары (RU/EN, SVG-иконки без эмодзи).
- `byte-blaster/assets/site.css` — добавлены стили `.h-ico`, `.ico-svg` и `.hh-ach-*` / `.bb-ach-emblem` для витрины достижений в тёмной неоновой теме.
- `byte-blaster/account/index.html` — вкладка «Достижения» с витриной 100 достижений, вкладка «Сохранения» с выгрузкой/загрузкой в облако и экспортом/импортом локального JSON-бэкапа, публикация прогресса на сайт, блок гостевых локальных достижений.
- `u/index.html` — публичный профиль игрока Pixset Studio: подключён `bb-achievements.js`, витрина достижений Byte Blaster встраивается в карточку игры аналогично Hearthhold.
- `account/index.html` — единый личный кабинет Pixset Studio: подключён `bb-achievements.js` и запасное чтение локальных достижений Byte Blaster из `localStorage`.
- `byte-blaster/index.html` — актуализация под v1.0.4 (110 уровней, 11 миров, 100 достижений, 3 режима Чёрной дыры, выбор сложности), ссылка на витрину достижений, все эмодзи заменены на SVG-иконки.
- `byte-blaster/updates/index.html` — добавлен релиз **v1.0.4 (текущая)** с описанием для игроков на RU и EN, убраны эмодзи.
- `byte-blaster/about/index.html`, `download/index.html`, `buy/index.html`, `wiki/index.html`, `music/index.html` — обновлены версия до v1.0.4, таблица версий и раздел о 100 достижениях; все эмодзи заменены на иконки.

## Деплой в `pixset-studio.github.io`

Скопируйте содержимое `Site/` в корень клонированного репозитория `pixset-studio.github.io` с сохранением структуры папок:

```bash
cp -r Site/u Site/account Site/byte-blaster /path/to/pixset-studio.github.io/
```
