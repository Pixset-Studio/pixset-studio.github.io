// Витрина 100 достижений Byte Blaster для сайта Pixset Studio (/u/, /account/, /byte-blaster/account/).
// Повторяет стиль, фильтры, счётчики и карточки Hearthhold/assets/hh-achievements.js без эмодзи.
(function (root) {
  'use strict';

  const ACH_KEY = 'bbAchievements';
  const ACH_ALT_KEY = 'bbAch';
  const ACH_TIME_KEY = 'bbAchTimes';
  const DEFAULT_ATLAS = '/byte-blaster/assets/ach-atlas.webp';
  const CATEGORIES = ['story', 'bosses', 'skill', 'survival', 'collection', 'secrets', 'exploration', 'infinite'];
  const RARITIES = ['bronze', 'silver', 'gold'];

  const CAT_LABELS = {
    all: { ru: 'Все', en: 'All' },
    story: { ru: 'Сюжет', en: 'Story' },
    bosses: { ru: 'Боссы', en: 'Bosses' },
    skill: { ru: 'Мастерство', en: 'Mastery' },
    survival: { ru: 'Выживание', en: 'Survival' },
    collection: { ru: 'Коллекция', en: 'Collection' },
    secrets: { ru: 'Секреты', en: 'Secrets' },
    exploration: { ru: 'Исследование', en: 'Exploration' },
    infinite: { ru: 'Бесконечный', en: 'Infinite' }
  };

  const RARITY_LABELS = {
    all: { ru: 'Все', en: 'All' },
    bronze: { ru: 'Бронза', en: 'Bronze' },
    silver: { ru: 'Серебро', en: 'Silver' },
    gold: { ru: 'Золото', en: 'Gold' }
  };

  const DEFS = [{"id":"achievement_prologue","idx":0,"category":"story","rarity":"bronze","titleEn":"First Boot","titleRu":"Пробуждение","descEn":"Complete the training prologue","descRu":"Пройти обучающий пролог","icon":"play","target":1,"atlas":null,"emblem":{"ic":"play","col":"#55e5ff","tier":"bronze"}},{"id":"achievement_first_step","idx":1,"category":"story","rarity":"bronze","titleEn":"First Contact","titleRu":"Первый шаг","descEn":"Complete level 1 in Adventure","descRu":"Пройти 1-й уровень кампании","icon":"bolt","target":1,"atlas":null,"emblem":{"ic":"bolt","col":"#38f0ff","tier":"bronze"}},{"id":"achievement_world_0","idx":2,"category":"story","rarity":"bronze","titleEn":"Cyber Rookie","titleRu":"Киберновичок","descEn":"Complete first 10 levels (Cyber City)","descRu":"Пройти первые 10 уровней (Кибергород)","icon":"bolt","target":10,"atlas":[0,0],"emblem":null},{"id":"achievement_world_1","idx":3,"category":"story","rarity":"bronze","titleEn":"Jungle Explorer","titleRu":"Исследователь джунглей","descEn":"Complete levels 11-20 (Neon Jungle)","descRu":"Пройти уровни 11–20 (Неоновые джунгли)","icon":"sparkles","target":10,"atlas":[1,0],"emblem":null},{"id":"achievement_levels_25","idx":4,"category":"story","rarity":"bronze","titleEn":"Quarter Grid","titleRu":"Четверть Сети","descEn":"Complete 25 levels in Adventure","descRu":"Пройти 25 уровней кампании","icon":"map","target":25,"atlas":null,"emblem":{"ic":"map","col":"#4af8ff","tier":"bronze"}},{"id":"achievement_world_2","idx":5,"category":"story","rarity":"bronze","titleEn":"Lava Survivor","titleRu":"Покоритель лавы","descEn":"Complete levels 21-30 (Lava World)","descRu":"Пройти уровни 21–30 (Мир лавы)","icon":"fire","target":10,"atlas":[2,0],"emblem":null},{"id":"achievement_world_3","idx":6,"category":"story","rarity":"silver","titleEn":"Ice Climber","titleRu":"Ледолаз","descEn":"Complete levels 31-40 (Ice Caves)","descRu":"Пройти уровни 31–40 (Ледяные пещеры)","icon":"ice","target":10,"atlas":[3,0],"emblem":null},{"id":"achievement_levels_50","idx":7,"category":"story","rarity":"silver","titleEn":"Halfway Through","titleRu":"Половина пути","descEn":"Complete 50 levels in Adventure","descRu":"Пройти 50 уровней кампании","icon":"map","target":50,"atlas":null,"emblem":{"ic":"map","col":"#b8d0ff","tier":"silver"}},{"id":"achievement_world_4","idx":8,"category":"story","rarity":"silver","titleEn":"Desert Wanderer","titleRu":"Странник пустыни","descEn":"Complete levels 41-50 (Desert Ruins)","descRu":"Пройти уровни 41–50 (Руины пустыни)","icon":"map","target":10,"atlas":[4,0],"emblem":null},{"id":"achievement_world_5","idx":9,"category":"story","rarity":"silver","titleEn":"Space Cadet","titleRu":"Космический кадет","descEn":"Complete levels 51-60 (Space Station)","descRu":"Пройти уровни 51–60 (Космостанция)","icon":"signal","target":10,"atlas":[5,0],"emblem":null},{"id":"achievement_levels_75","idx":10,"category":"story","rarity":"silver","titleEn":"Coreward Bound","titleRu":"Штурм Ядра","descEn":"Complete 75 levels in Adventure","descRu":"Пройти 75 уровней кампании","icon":"target","target":75,"atlas":null,"emblem":{"ic":"target","col":"#d0e2ff","tier":"silver"}},{"id":"achievement_world_6","idx":11,"category":"story","rarity":"silver","titleEn":"Forest Guardian","titleRu":"Страж леса","descEn":"Complete levels 61-70 (Dark Forest)","descRu":"Пройти уровни 61–70 (Тёмный лес)","icon":"shield","target":10,"atlas":[6,0],"emblem":null},{"id":"achievement_world_7","idx":12,"category":"story","rarity":"silver","titleEn":"Toxic Warrior","titleRu":"Токсичный воин","descEn":"Complete levels 71-80 (Toxic Zone)","descRu":"Пройти уровни 71–80 (Токсичная зона)","icon":"warn","target":10,"atlas":[7,0],"emblem":null},{"id":"achievement_world_8","idx":13,"category":"story","rarity":"gold","titleEn":"Storm Master","titleRu":"Мастер бури","descEn":"Complete levels 81-90 (Storm Peaks)","descRu":"Пройти уровни 81–90 (Грозовые пики)","icon":"bolt","target":10,"atlas":[8,0],"emblem":null},{"id":"achievement_world_9","idx":14,"category":"story","rarity":"gold","titleEn":"Fortress Conqueror","titleRu":"Покоритель крепости","descEn":"Complete levels 91-100 (Final Fortress)","descRu":"Пройти уровни 91–100 (Последняя крепость)","icon":"crown","target":10,"atlas":[9,0],"emblem":null},{"id":"achievement_black_hole_open","idx":15,"category":"story","rarity":"gold","titleEn":"Singularity Awakened","titleRu":"Пробуждение Сингулярности","descEn":"Awaken the Black Hole after level 100","descRu":"Открыть Чёрную дыру после 100-го уровня","icon":"blackhole","target":1,"atlas":null,"emblem":{"ic":"blackhole","col":"#d870ff","tier":"gold"}},{"id":"achievement_miniboss_1","idx":16,"category":"bosses","rarity":"bronze","titleEn":"Miniboss Breaker","titleRu":"Гроза авангарда I","descEn":"Defeat your first mini-boss","descRu":"Победить первого мини-босса","icon":"miniboss","target":1,"atlas":null,"emblem":{"ic":"miniboss","col":"#ff9c42","tier":"bronze"}},{"id":"achievement_boss_0","idx":17,"category":"bosses","rarity":"bronze","titleEn":"Boss Slayer I","titleRu":"Убийца боссов I","descEn":"Defeat the first boss","descRu":"Победить первого босса","icon":"sword","target":1,"atlas":[0,1],"emblem":null},{"id":"achievement_boss_rescue","idx":18,"category":"bosses","rarity":"bronze","titleEn":"Supply Drop","titleRu":"Экстренный груз","descEn":"Catch an emergency bubble vs a boss","descRu":"Поймать спасательный пузырь в бою с боссом","icon":"heart","target":1,"atlas":null,"emblem":{"ic":"heart","col":"#ff7099","tier":"bronze"}},{"id":"achievement_miniboss_5","idx":19,"category":"bosses","rarity":"silver","titleEn":"Vanguard Hunter","titleRu":"Гроза авангарда II","descEn":"Defeat 5 mini-bosses","descRu":"Победить 5 мини-боссов","icon":"miniboss","target":5,"atlas":null,"emblem":{"ic":"miniboss","col":"#d8e4ff","tier":"silver"}},{"id":"achievement_boss_5","idx":20,"category":"bosses","rarity":"silver","titleEn":"Boss Slayer II","titleRu":"Убийца боссов II","descEn":"Defeat 5 bosses","descRu":"Победить 5 боссов","icon":"sword","target":5,"atlas":[1,1],"emblem":null},{"id":"achievement_boss_frostbite","idx":21,"category":"bosses","rarity":"silver","titleEn":"Absolute Zero","titleRu":"Абсолютный ноль","descEn":"Stun any boss at 100% frostbite","descRu":"Оглушить босса при 100% обморожении","icon":"ice","target":1,"atlas":null,"emblem":{"ic":"ice","col":"#88f4ff","tier":"silver"}},{"id":"achievement_miniboss_10","idx":22,"category":"bosses","rarity":"gold","titleEn":"Sector Purger","titleRu":"Гроза авангарда III","descEn":"Defeat all 10 world mini-bosses","descRu":"Победить всех 10 мини-боссов","icon":"miniboss","target":10,"atlas":null,"emblem":{"ic":"miniboss","col":"#ffd24a","tier":"gold"}},{"id":"achievement_boss_flawless","idx":23,"category":"bosses","rarity":"gold","titleEn":"Untouchable","titleRu":"Неприкасаемый","descEn":"Defeat any main boss without taking damage","descRu":"Победить главного босса без урона","icon":"shield","target":1,"atlas":null,"emblem":{"ic":"shield","col":"#ffd24a","tier":"gold"}},{"id":"achievement_boss_10","idx":24,"category":"bosses","rarity":"gold","titleEn":"Boss Slayer III","titleRu":"Убийца боссов III","descEn":"Defeat all 10 bosses","descRu":"Победить всех 10 боссов","icon":"sword","target":10,"atlas":[2,1],"emblem":null},{"id":"achievement_boss_archon","idx":25,"category":"bosses","rarity":"gold","titleEn":"Fall of ARCHON","titleRu":"Падение Архонта","descEn":"Defeat ARCHON in Final Fortress","descRu":"Победить Архонта в Последней крепости","icon":"crown","target":1,"atlas":null,"emblem":{"ic":"crown","col":"#ff5268","tier":"gold"}},{"id":"achievement_boss_prism","idx":26,"category":"bosses","rarity":"gold","titleEn":"Wraith Hunter","titleRu":"Охотник на Призрака","descEn":"Defeat PRISM WRAITH","descRu":"Победить Призму-Призрака","icon":"miniboss","target":1,"atlas":[3,4],"emblem":null},{"id":"achievement_wall_jump_1","idx":27,"category":"skill","rarity":"bronze","titleEn":"Wall Kicker","titleRu":"Отскок от стены","descEn":"Perform your first wall-jump","descRu":"Выполнить первый прыжок от стены","icon":"wind","target":1,"atlas":null,"emblem":{"ic":"wind","col":"#6ef4ff","tier":"bronze"}},{"id":"achievement_ice_shatter_5","idx":28,"category":"skill","rarity":"bronze","titleEn":"Ice Breaker","titleRu":"Ледокол","descEn":"Shatter 5 frozen enemies","descRu":"Разбить 5 замороженных врагов","icon":"ice","target":5,"atlas":null,"emblem":{"ic":"ice","col":"#60dcff","tier":"bronze"}},{"id":"achievement_ice_carry_10","idx":29,"category":"skill","rarity":"bronze","titleEn":"Ice Tosser","titleRu":"Ледяной метатель","descEn":"Throw 10 frozen ice blocks","descRu":"Бросить 10 ледяных глыб","icon":"ice","target":10,"atlas":null,"emblem":{"ic":"ice","col":"#7cf4ff","tier":"bronze"}},{"id":"achievement_perfect_run","idx":30,"category":"skill","rarity":"bronze","titleEn":"Perfect Run","titleRu":"Идеальный забег","descEn":"Complete a level with PERFECT rating","descRu":"Пройти уровень с рейтингом «ИДЕАЛЬНО»","icon":"star","target":1,"atlas":[3,1],"emblem":null},{"id":"achievement_stomper","idx":31,"category":"skill","rarity":"bronze","titleEn":"Stomper","titleRu":"Топтун","descEn":"Kill 50 enemies by stomping","descRu":"Убить 50 врагов прыжком сверху","icon":"bolt","target":50,"atlas":[7,1],"emblem":null},{"id":"achievement_sharpshooter","idx":32,"category":"skill","rarity":"bronze","titleEn":"Sharpshooter","titleRu":"Снайпер","descEn":"Kill 100 enemies with blaster","descRu":"Убить 100 врагов из бластера","icon":"target","target":100,"atlas":[6,1],"emblem":null},{"id":"achievement_jump_1000","idx":33,"category":"skill","rarity":"silver","titleEn":"Never Stop Jumping","titleRu":"Не переставай прыгать","descEn":"Jump 1000 times","descRu":"Прыгнуть 1000 раз","icon":"bolt","target":1000,"atlas":[6,4],"emblem":null},{"id":"achievement_ice_shield_break","idx":34,"category":"skill","rarity":"silver","titleEn":"Shield Shatterer","titleRu":"Взломщик щитов","descEn":"Strip an enemy shield using frostbite","descRu":"Снять щит врага полным обморожением","icon":"shield","target":1,"atlas":null,"emblem":{"ic":"shield","col":"#8ceaff","tier":"silver"}},{"id":"achievement_wall_jump_50","idx":35,"category":"skill","rarity":"silver","titleEn":"Wall Runner","titleRu":"Бегун по стенам","descEn":"Perform 50 wall-jumps","descRu":"Выполнить 50 прыжков от стен","icon":"wind","target":50,"atlas":null,"emblem":{"ic":"wind","col":"#cbe4ff","tier":"silver"}},{"id":"achievement_freeze_25","idx":36,"category":"skill","rarity":"silver","titleEn":"Cold Snap","titleRu":"Ледяной щелчок","descEn":"Freeze 25 enemies solid","descRu":"Заморозить 25 врагов","icon":"ice","target":25,"atlas":[7,4],"emblem":null},{"id":"achievement_burn_25","idx":37,"category":"skill","rarity":"silver","titleEn":"Playing With Fire","titleRu":"Игры с огнём","descEn":"Set 25 enemies ablaze","descRu":"Поджечь 25 врагов","icon":"fire","target":25,"atlas":[8,4],"emblem":null},{"id":"achievement_speedrunner","idx":38,"category":"skill","rarity":"silver","titleEn":"Speedrunner","titleRu":"Спидраннер","descEn":"Complete a level in half the time","descRu":"Пройти уровень за половину времени","icon":"timer","target":1,"atlas":[5,1],"emblem":null},{"id":"achievement_stomper_200","idx":39,"category":"skill","rarity":"silver","titleEn":"Heavy Boots","titleRu":"Стальная поступь","descEn":"Kill 200 enemies by stomping","descRu":"Убить 200 врагов прыжком сверху","icon":"bolt","target":200,"atlas":null,"emblem":{"ic":"bolt","col":"#d8e8ff","tier":"silver"}},{"id":"achievement_freeze_100","idx":40,"category":"skill","rarity":"silver","titleEn":"Cryo Master","titleRu":"Крио-мастер","descEn":"Freeze 100 enemies solid","descRu":"Заморозить 100 врагов","icon":"ice","target":100,"atlas":null,"emblem":{"ic":"ice","col":"#9cf8ff","tier":"silver"}},{"id":"achievement_fire_100","idx":41,"category":"skill","rarity":"silver","titleEn":"Pyromancer","titleRu":"Пиромант","descEn":"Set 100 enemies ablaze","descRu":"Поджечь 100 врагов","icon":"fire","target":100,"atlas":null,"emblem":{"ic":"fire","col":"#ff8a44","tier":"silver"}},{"id":"achievement_perfectionist","idx":42,"category":"skill","rarity":"gold","titleEn":"Perfectionist","titleRu":"Перфекционист","descEn":"Get PERFECT on 10 levels","descRu":"Получить «ИДЕАЛЬНО» на 10 уровнях","icon":"star","target":10,"atlas":[4,1],"emblem":null},{"id":"achievement_wall_jump_200","idx":43,"category":"skill","rarity":"gold","titleEn":"Grid Acrobat","titleRu":"Акробат Сети","descEn":"Perform 200 wall-jumps","descRu":"Выполнить 200 прыжков от стен","icon":"wind","target":200,"atlas":null,"emblem":{"ic":"wind","col":"#ffd24a","tier":"gold"}},{"id":"achievement_sharpshooter_500","idx":44,"category":"skill","rarity":"gold","titleEn":"Blaster Ace","titleRu":"Ас бластера","descEn":"Kill 500 enemies with blaster","descRu":"Убить 500 врагов из бластера","icon":"target","target":500,"atlas":null,"emblem":{"ic":"target","col":"#ffd24a","tier":"gold"}},{"id":"achievement_perfectionist_25","idx":45,"category":"skill","rarity":"gold","titleEn":"Flag Virtuoso","titleRu":"Виртуоз флага","descEn":"Get PERFECT on 25 levels","descRu":"Получить «ИДЕАЛЬНО» на 25 уровнях","icon":"star","target":25,"atlas":null,"emblem":{"ic":"star","col":"#ffd24a","tier":"gold"}},{"id":"achievement_no_death_1","idx":46,"category":"survival","rarity":"bronze","titleEn":"Clean Sweep","titleRu":"Без потерь","descEn":"Complete a level without losing a life","descRu":"Пройти уровень без потери жизни","icon":"heart","target":1,"atlas":null,"emblem":{"ic":"heart","col":"#ff8599","tier":"bronze"}},{"id":"achievement_no_death_10","idx":47,"category":"survival","rarity":"silver","titleEn":"Survivor","titleRu":"Выживший","descEn":"Complete 10 levels without losing a life","descRu":"Пройти 10 уровней без потери жизни","icon":"heart","target":10,"atlas":[1,2],"emblem":null},{"id":"achievement_hardcore_1","idx":48,"category":"survival","rarity":"silver","titleEn":"Steel Baptism","titleRu":"Боевое крещение","descEn":"Complete 1 level in Hardcore mode","descRu":"Пройти 1 уровень в режиме «Хардкор»","icon":"skull","target":1,"atlas":null,"emblem":{"ic":"skull","col":"#ff7474","tier":"silver"}},{"id":"achievement_no_death_world","idx":49,"category":"survival","rarity":"gold","titleEn":"Immortal","titleRu":"Бессмертный","descEn":"Complete a world without losing a life","descRu":"Пройти весь мир без потери жизни","icon":"heart","target":1,"atlas":[2,2],"emblem":null},{"id":"achievement_hardcore_unlock","idx":50,"category":"survival","rarity":"gold","titleEn":"Hardcore Hero","titleRu":"Герой хардкора","descEn":"Unlock Hardcore mode","descRu":"Разблокировать режим «Хардкор»","icon":"skull","target":1,"atlas":[3,2],"emblem":null},{"id":"achievement_hardcore_10","idx":51,"category":"survival","rarity":"gold","titleEn":"Hardcore Veteran","titleRu":"Ветеран хардкора","descEn":"Complete 10 levels in Hardcore mode","descRu":"Пройти 10 уровней в режиме «Хардкор»","icon":"skull","target":10,"atlas":null,"emblem":{"ic":"skull","col":"#ffd24a","tier":"gold"}},{"id":"achievement_hardcore_boss","idx":52,"category":"survival","rarity":"gold","titleEn":"Hardcore Slayer","titleRu":"Палач хардкора","descEn":"Defeat any boss in Hardcore mode","descRu":"Победить любого босса в режиме «Хардкор»","icon":"sword","target":1,"atlas":null,"emblem":{"ic":"sword","col":"#ffd24a","tier":"gold"}},{"id":"achievement_no_death_25","idx":53,"category":"survival","rarity":"gold","titleEn":"Unbreakable","titleRu":"Несокрушимый","descEn":"Complete 25 levels in a row without dying","descRu":"Пройти 25 уровней подряд без смертей","icon":"shield","target":25,"atlas":null,"emblem":{"ic":"shield","col":"#ffd24a","tier":"gold"}},{"id":"achievement_hardcore_50","idx":54,"category":"survival","rarity":"gold","titleEn":"Hardcore Master","titleRu":"Мастер хардкора","descEn":"Complete 50 levels in Hardcore","descRu":"Пройти 50 уровней в режиме «Хардкор»","icon":"skull","target":50,"atlas":[4,2],"emblem":null},{"id":"achievement_hardcore_100","idx":55,"category":"survival","rarity":"gold","titleEn":"Hardcore Legend","titleRu":"Легенда хардкора","descEn":"Complete all 100 levels in Hardcore","descRu":"Пройти все 100 уровней в режиме «Хардкор»","icon":"skull","target":100,"atlas":[5,2],"emblem":null},{"id":"achievement_shard_10","idx":56,"category":"collection","rarity":"bronze","titleEn":"Shard Seeker","titleRu":"Искатель данных","descEn":"Collect 10 data-shards total","descRu":"Собрать 10 кристаллов данных","icon":"crystal","target":10,"atlas":null,"emblem":{"ic":"crystal","col":"#d88cff","tier":"bronze"}},{"id":"achievement_coin_1000","idx":57,"category":"collection","rarity":"bronze","titleEn":"Coin Collector","titleRu":"Коллекционер монет","descEn":"Collect 1000 coins","descRu":"Собрать 1000 монет","icon":"coin","target":1000,"atlas":[8,1],"emblem":null},{"id":"achievement_stars_100","idx":58,"category":"collection","rarity":"silver","titleEn":"Star Gazer","titleRu":"Звёздный навигатор","descEn":"Earn 100 stars in Adventure","descRu":"Набрать 100 звёзд в кампании","icon":"star","target":100,"atlas":null,"emblem":{"ic":"star","col":"#d8e6ff","tier":"silver"}},{"id":"achievement_shard_50","idx":59,"category":"collection","rarity":"silver","titleEn":"Data Analyst","titleRu":"Аналитик Сети","descEn":"Collect 50 data-shards total","descRu":"Собрать 50 кристаллов данных","icon":"crystal","target":50,"atlas":null,"emblem":{"ic":"crystal","col":"#c4b5ff","tier":"silver"}},{"id":"achievement_shard_100","idx":60,"category":"collection","rarity":"silver","titleEn":"Data Miner","titleRu":"Дата-старатель","descEn":"Collect 100 data-shards total","descRu":"Собрать 100 кристаллов данных","icon":"crystal","target":100,"atlas":[4,4],"emblem":null},{"id":"achievement_coin_5000","idx":61,"category":"collection","rarity":"silver","titleEn":"Treasure Hunter","titleRu":"Охотник за сокровищами","descEn":"Collect 5000 coins","descRu":"Собрать 5000 монет","icon":"coin","target":5000,"atlas":[9,1],"emblem":null},{"id":"achievement_stars_200","idx":62,"category":"collection","rarity":"silver","titleEn":"Constellation","titleRu":"Созвездие","descEn":"Earn 200 stars in Adventure","descRu":"Набрать 200 звёзд в кампании","icon":"star","target":200,"atlas":null,"emblem":{"ic":"star","col":"#d8e6ff","tier":"silver"}},{"id":"achievement_shard_200","idx":63,"category":"collection","rarity":"gold","titleEn":"Cipher Sage","titleRu":"Хранитель шифров","descEn":"Collect 200 data-shards total","descRu":"Собрать 200 кристаллов данных","icon":"crystal","target":200,"atlas":null,"emblem":{"ic":"crystal","col":"#ffd24a","tier":"gold"}},{"id":"achievement_coin_10000","idx":64,"category":"collection","rarity":"gold","titleEn":"Millionaire","titleRu":"Миллионер","descEn":"Collect 10000 coins","descRu":"Собрать 10000 монет","icon":"coin","target":10000,"atlas":[0,2],"emblem":null},{"id":"achievement_coin_25000","idx":65,"category":"collection","rarity":"gold","titleEn":"Vault Keeper","titleRu":"Хранитель казны","descEn":"Collect 25000 coins","descRu":"Собрать 25000 монет","icon":"coin","target":25000,"atlas":null,"emblem":{"ic":"coin","col":"#ffd24a","tier":"gold"}},{"id":"achievement_stars_300","idx":66,"category":"collection","rarity":"gold","titleEn":"Star Sovereign","titleRu":"Повелитель звёзд","descEn":"Earn 300 stars in Adventure","descRu":"Набрать 300 звёзд в кампании","icon":"crown","target":300,"atlas":null,"emblem":{"ic":"crown","col":"#ffd24a","tier":"gold"}},{"id":"achievement_shard_300","idx":67,"category":"collection","rarity":"gold","titleEn":"Data Hoarder","titleRu":"Хранитель данных","descEn":"Collect all 300 data-shards","descRu":"Собрать все 300 кристаллов данных","icon":"crystal","target":300,"atlas":[5,4],"emblem":null},{"id":"achievement_coin_50000","idx":68,"category":"collection","rarity":"gold","titleEn":"Credit Baron","titleRu":"Кредитный магнат","descEn":"Collect 50000 coins","descRu":"Собрать 50000 монет","icon":"crown","target":50000,"atlas":null,"emblem":{"ic":"crown","col":"#ffd24a","tier":"gold"}},{"id":"achievement_star_power","idx":69,"category":"secrets","rarity":"bronze","titleEn":"Star Power","titleRu":"Звёздная сила","descEn":"Activate star power","descRu":"Активировать звёздную силу","icon":"star","target":1,"atlas":[0,3],"emblem":null},{"id":"achievement_vault_1","idx":70,"category":"secrets","rarity":"bronze","titleEn":"Secret Chamber","titleRu":"Тайный ход","descEn":"Enter a hidden bonus vault room","descRu":"Войти в секретную комнату сокровищ","icon":"key","target":1,"atlas":null,"emblem":{"ic":"key","col":"#f2b866","tier":"bronze"}},{"id":"achievement_rainbow_1","idx":71,"category":"secrets","rarity":"silver","titleEn":"Glimmer of Truth","titleRu":"Проблеск истины","descEn":"Find your first Rainbow Shard","descRu":"Найти первый радужный осколок","icon":"sparkles","target":1,"atlas":[0,4],"emblem":null},{"id":"achievement_vault_10","idx":72,"category":"secrets","rarity":"silver","titleEn":"Vault Raider","titleRu":"Кладоискатель","descEn":"Enter 10 hidden bonus vault rooms","descRu":"Посетить 10 секретных комнат","icon":"key","target":1,"atlas":null,"emblem":{"ic":"key","col":"#d8e8ff","tier":"silver"}},{"id":"achievement_cheat_found","idx":73,"category":"secrets","rarity":"silver","titleEn":"Code Breaker","titleRu":"Взломщик кодов","descEn":"Find a secret cheat code","descRu":"Найти секретный чит-код","icon":"unlock","target":1,"atlas":[6,2],"emblem":null},{"id":"achievement_rainbow_5","idx":74,"category":"secrets","rarity":"silver","titleEn":"Spectrum Hunter","titleRu":"Спектр-охотник","descEn":"Find 5 Rainbow Shards","descRu":"Найти 5 радужных осколков","icon":"prism","target":5,"atlas":null,"emblem":{"ic":"prism","col":"#ff90f8","tier":"silver"}},{"id":"achievement_rainbow_10","idx":75,"category":"secrets","rarity":"gold","titleEn":"Prism Anomaly","titleRu":"Призма-Аномалия","descEn":"Find all 10 Rainbow Shards","descRu":"Найти все 10 радужных осколков","icon":"sparkles","target":10,"atlas":[1,4],"emblem":null},{"id":"achievement_prism_5","idx":76,"category":"secrets","rarity":"gold","titleEn":"Prism Walker","titleRu":"Скиталец Призмы","descEn":"Complete 5 levels in Prism Anomaly","descRu":"Пройти 5 уровней в Призме-Аномалии","icon":"prism","target":5,"atlas":null,"emblem":{"ic":"prism","col":"#ffd24a","tier":"gold"}},{"id":"achievement_world_10","idx":77,"category":"secrets","rarity":"gold","titleEn":"Beyond the Grid","titleRu":"За пределами Сети","descEn":"Complete the secret Prism Anomaly world","descRu":"Пройти секретный мир «Призма-Аномалия»","icon":"crystal","target":10,"atlas":[2,4],"emblem":null},{"id":"achievement_daily_1","idx":78,"category":"exploration","rarity":"bronze","titleEn":"Daily Runner","titleRu":"Ежедневный рейд","descEn":"Finish a Daily Level run","descRu":"Завершить уровень дня","icon":"calendar","target":1,"atlas":null,"emblem":{"ic":"calendar","col":"#f2b866","tier":"bronze"}},{"id":"achievement_chal_10","idx":79,"category":"exploration","rarity":"bronze","titleEn":"Challenger","titleRu":"Искатель вызовов","descEn":"Earn 10 level challenge medals","descRu":"Получить 10 медалей испытаний","icon":"trophy","target":10,"atlas":null,"emblem":{"ic":"trophy","col":"#f2b866","tier":"bronze"}},{"id":"achievement_2player","idx":80,"category":"exploration","rarity":"silver","titleEn":"Retro Gamer","titleRu":"Ретро-геймер","descEn":"Play in 2-player mode","descRu":"Сыграть в режиме на 2 игроков","icon":"gamepad","target":1,"atlas":[7,2],"emblem":null},{"id":"achievement_chal_50","idx":81,"category":"exploration","rarity":"silver","titleEn":"Trial Master","titleRu":"Мастер испытаний","descEn":"Earn 50 level challenge medals","descRu":"Получить 50 медалей испытаний","icon":"trophy","target":50,"atlas":null,"emblem":{"ic":"trophy","col":"#d8e8ff","tier":"silver"}},{"id":"achievement_daily_5","idx":82,"category":"exploration","rarity":"silver","titleEn":"Daily Veteran","titleRu":"Агент дня","descEn":"Finish 5 Daily Level runs","descRu":"Завершить 5 уровней дня","icon":"calendar","target":5,"atlas":null,"emblem":{"ic":"calendar","col":"#d8e8ff","tier":"silver"}},{"id":"achievement_net_play","idx":83,"category":"exploration","rarity":"silver","titleEn":"Not Alone","titleRu":"Не один","descEn":"Play a networked multiplayer match","descRu":"Сыграть в сетевом мультиплеере","icon":"lan","target":1,"atlas":[9,4],"emblem":null},{"id":"achievement_all_music","idx":84,"category":"exploration","rarity":"silver","titleEn":"Music Lover","titleRu":"Меломан","descEn":"Listen to music from all 10 worlds","descRu":"Прослушать музыку всех 10 миров","icon":"volume","target":10,"atlas":[8,2],"emblem":null},{"id":"achievement_all_cutscenes","idx":85,"category":"exploration","rarity":"silver","titleEn":"Lore Master","titleRu":"Мастер лора","descEn":"Watch all cutscenes","descRu":"Просмотреть все катсцены","icon":"book","target":24,"atlas":[9,2],"emblem":null},{"id":"achievement_all_levels_unlocked","idx":86,"category":"exploration","rarity":"gold","titleEn":"Explorer","titleRu":"Исследователь","descEn":"Unlock all levels in Adventure","descRu":"Открыть все уровни кампании","icon":"map","target":100,"atlas":[1,3],"emblem":null},{"id":"achievement_chal_150","idx":87,"category":"exploration","rarity":"gold","titleEn":"Challenge Champion","titleRu":"Чемпион вызовов","descEn":"Earn 150 level challenge medals","descRu":"Получить 150 медалей испытаний","icon":"crown","target":150,"atlas":null,"emblem":{"ic":"crown","col":"#ffd24a","tier":"gold"}},{"id":"achievement_100_percent","idx":88,"category":"exploration","rarity":"gold","titleEn":"Completionist","titleRu":"Завершитель","descEn":"Get 100% in Normal mode","descRu":"Пройти обычный режим на 100%","icon":"trophy","target":100,"atlas":[2,3],"emblem":null},{"id":"achievement_100_percent_hardcore","idx":89,"category":"exploration","rarity":"gold","titleEn":"True Master","titleRu":"Истинный мастер","descEn":"Get 100% in Hardcore mode","descRu":"Пройти режим «Хардкор» на 100%","icon":"trophy","target":100,"atlas":[3,3],"emblem":null},{"id":"achievement_infinite_10","idx":90,"category":"infinite","rarity":"bronze","titleEn":"Infinite Beginner","titleRu":"Бесконечный новичок","descEn":"Reach level 10 in Infinite mode","descRu":"Достичь 10-го уровня в бесконечном режиме","icon":"infinity","target":10,"atlas":[4,3],"emblem":null},{"id":"achievement_score_100k","idx":91,"category":"infinite","rarity":"bronze","titleEn":"High Scorer","titleRu":"Рекордсмен","descEn":"Score 100,000 points","descRu":"Набрать 100 000 очков","icon":"trophy","target":100000,"atlas":[7,3],"emblem":null},{"id":"achievement_infinite_25","idx":92,"category":"infinite","rarity":"silver","titleEn":"Event Horizon","titleRu":"Горизонт событий","descEn":"Reach level 25 in Infinite mode","descRu":"Достичь 25-го уровня в бесконечном режиме","icon":"blackhole","target":25,"atlas":null,"emblem":{"ic":"blackhole","col":"#d890ff","tier":"silver"}},{"id":"achievement_score_500k","idx":93,"category":"infinite","rarity":"silver","titleEn":"Score Master","titleRu":"Мастер очков","descEn":"Score 500,000 points","descRu":"Набрать 500 000 очков","icon":"trophy","target":500000,"atlas":[8,3],"emblem":null},{"id":"achievement_infinite_50","idx":94,"category":"infinite","rarity":"silver","titleEn":"Infinite Master","titleRu":"Бесконечный мастер","descEn":"Reach level 50 in Infinite mode","descRu":"Достичь 50-го уровня в бесконечном режиме","icon":"infinity","target":50,"atlas":[5,3],"emblem":null},{"id":"achievement_infinite_75","idx":95,"category":"infinite","rarity":"gold","titleEn":"Deep Singularity","titleRu":"Глубокая сингулярность","descEn":"Reach level 75 in Infinite mode","descRu":"Достичь 75-го уровня в бесконечном режиме","icon":"blackhole","target":75,"atlas":null,"emblem":{"ic":"blackhole","col":"#ffd24a","tier":"gold"}},{"id":"achievement_score_1m","idx":96,"category":"infinite","rarity":"gold","titleEn":"Score Legend","titleRu":"Легенда очков","descEn":"Score 1,000,000 points","descRu":"Набрать 1 000 000 очков","icon":"trophy","target":1000000,"atlas":[9,3],"emblem":null},{"id":"achievement_infinite_100","idx":97,"category":"infinite","rarity":"gold","titleEn":"Infinite Legend","titleRu":"Бесконечная легенда","descEn":"Reach level 100 in Infinite mode","descRu":"Достичь 100-го уровня в бесконечном режиме","icon":"infinity","target":100,"atlas":[6,3],"emblem":null},{"id":"achievement_score_2m","idx":98,"category":"infinite","rarity":"gold","titleEn":"Hyper Scorer","titleRu":"Сверхновая","descEn":"Score 2,000,000 points","descRu":"Набрать 2 000 000 очков","icon":"star","target":2000000,"atlas":null,"emblem":{"ic":"star","col":"#ffd24a","tier":"gold"}},{"id":"achievement_score_5m","idx":99,"category":"infinite","rarity":"gold","titleEn":"Cosmic Scorer","titleRu":"Космический рекорд","descEn":"Score 5,000,000 points","descRu":"Набрать 5 000 000 очков","icon":"crown","target":5000000,"atlas":null,"emblem":{"ic":"crown","col":"#ffd24a","tier":"gold"}}];
  const BY_ID = Object.create(null);
  const BY_IDX = Object.create(null);
  for (let i = 0; i < DEFS.length; i++) {
    BY_ID[DEFS[i].id] = DEFS[i];
    BY_IDX[String(i)] = DEFS[i];
  }

  function langNow() {
    try {
      const a = document.documentElement.getAttribute('data-site-lang');
      if (a === 'en' || a === 'ru') return a;
      const s = localStorage.getItem('bbSiteLang') || localStorage.getItem('pixsetSiteLang');
      if (s === 'en' || s === 'ru') return s;
    } catch {}
    return 'ru';
  }

  function svgEl(name, size) {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', String(size || 14));
    s.setAttribute('height', String(size || 14));
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('class', 'hh-ach-ico');
    s.setAttribute('aria-hidden', 'true');
    const paths = {
      trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
      star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26"/>',
      check: '<polyline points="20 6 9 17 4 12"/>',
      lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
      unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
      cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/>',
      storage: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="8" x2="17" y2="8"/><line x1="7" y1="12" x2="17" y2="12"/><line x1="7" y1="16" x2="13" y2="16"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      sword: '<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/>',
      crystal: '<polygon points="12 2 20 12 12 22 4 12"/>',
      sparkles: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
      map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>',
      infinity: '<path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/>',
      play: '<polygon points="5 3 19 12 5 21 5 3"/>',
      bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10"/>',
      fire: '<path d="M12 2c1 4-2 6-2 9a4 4 0 0 0 8 0c0-4-3-6-6-9z"/>',
      ice: '<line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="19.1" y2="19.1"/><line x1="19.1" y1="4.9" x2="4.9" y2="19.1"/>',
      heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.5z"/>',
      crown: '<path d="M2 18h20l-2-10-5 4-3-6-3 6-5-4-2 10z"/>',
      skull: '<circle cx="12" cy="10" r="6"/><path d="M9 16v3h6v-3"/>',
      coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10"/>',
      key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6"/>',
      calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
      blackhole: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
      wind: '<path d="M9.6 4.6A2 2 0 1 1 11 8H2m10.6 11.4A2 2 0 1 0 14 16H2m15.7-8.3A2.5 2.5 0 1 1 19.5 12H2"/>',
      prism: '<polygon points="12 3 21 19 3 19 12 3"/>',
      miniboss: '<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/>'
    };
    s.innerHTML = paths[name] || paths.star;
    return s;
  }

  function catIcon(c) {
    return ({ story: 'book', bosses: 'sword', skill: 'target', survival: 'shield', collection: 'crystal', secrets: 'sparkles', exploration: 'map', infinite: 'infinity' })[c] || 'trophy';
  }
  function rarityIcon(r) {
    return ({ bronze: 'shield', silver: 'star', gold: 'trophy' })[r] || 'trophy';
  }
  function readStorageJson(storage, key) {
    try {
      const st = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!st) return null;
      const raw = st.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function normalizeRemote(remoteStats) {
    const out = { unlocked: Object.create(null), times: Object.create(null), hasRemote: false };
    if (!remoteStats || typeof remoteStats !== 'object') return out;
    const ids = Array.isArray(remoteStats.achIds) ? remoteStats.achIds : null;
    const times = (remoteStats.achTimes && typeof remoteStats.achTimes === 'object') ? remoteStats.achTimes : null;
    if (ids || times || typeof remoteStats.ach === 'number') out.hasRemote = true;

    if (ids) {
      for (const rawId of ids) {
        const def = BY_ID[String(rawId)] || BY_IDX[String(rawId)];
        if (def) out.unlocked[def.id] = true;
      }
    }
    if (times) {
      for (const [k, v] of Object.entries(times)) {
        const def = BY_ID[String(k)] || BY_IDX[String(k)];
        if (!def) continue;
        out.unlocked[def.id] = true;
        const num = Number(v || 0);
        if (num > 0) out.times[def.id] = num < 1e12 ? num * 1000 : num;
      }
    }
    if (!ids && !times && typeof remoteStats.ach === 'number' && remoteStats.ach > 0) {
      // Fallback: если сервер вернул только скаляр ach без списка ID
      const n = Math.min(DEFS.length, Math.max(0, Math.floor(remoteStats.ach)));
      for (let i = 0; i < n; i++) out.unlocked[DEFS[i].id] = true;
    }
    return out;
  }

  function readLocalSnapshot(storage) {
    const unlocked = Object.create(null);
    const times = Object.create(null);
    for (const k of [ACH_KEY, ACH_ALT_KEY]) {
      const arr = readStorageJson(storage, k);
      if (Array.isArray(arr)) {
        for (const id of arr) {
          const def = BY_ID[String(id)] || BY_IDX[String(id)];
          if (def) unlocked[def.id] = true;
        }
      }
    }
    const tsObj = readStorageJson(storage, ACH_TIME_KEY);
    if (tsObj && typeof tsObj === 'object') {
      for (const [k, v] of Object.entries(tsObj)) {
        const def = BY_ID[String(k)] || BY_IDX[String(k)];
        if (def) {
          unlocked[def.id] = true;
          const n = Number(v || 0);
          if (n > 0) times[def.id] = n < 1e12 ? n * 1000 : n;
        }
      }
    }
    const adv = readStorageJson(storage, 'bbAdv3') || {};
    const advH = readStorageJson(storage, 'bbAdvH') || {};
    const rec = readStorageJson(storage, 'bbRecords') || {};
    const inf = readStorageJson(storage, 'bbInfRun') || {};
    const st = Object.assign({}, readStorageJson(storage, 'bbStats') || {}, readStorageJson(storage, 'bbAchStats') || {});
    const rb = readStorageJson(storage, 'bbRainbow') || {};
    const done = Array.isArray(adv.done) ? adv.done.map(Number) : [];
    const doneSet = new Set(done);
    const doneH = Array.isArray(advH.done) ? new Set(advH.done.map(Number)) : new Set();
    const sumObj = (o) => {
      let t = 0;
      if (o && typeof o === 'object') for (const k in o) t += Number(o[k]) || 0;
      return t;
    };
    const worldCount = (w) => {
      let c = 0;
      for (let lv = w * 10 + 1; lv < w * 10 + 11; lv++) if (doneSet.has(lv)) c++;
      return c;
    };
    const chCount = (() => {
      let t = 0;
      const ch = adv.challenges;
      if (ch && typeof ch === 'object') {
        for (const k in ch) {
          const c = ch[k];
          if (c && c.noHit) t++;
          if (c && c.allShards) t++;
          if (c && c.speedrun) t++;
        }
      }
      return t;
    })();
    return {
      unlocked, times,
      metrics: {
        levels: doneSet.size,
        hardcore: doneH.size,
        stars: sumObj(adv.stars),
        shards: sumObj(adv.shards),
        coins: Math.max(Number(st.coins) || 0, sumObj(adv.coins)),
        rainbow: Object.keys(rb).filter((k) => rb[k]).length,
        score: Math.max(sumObj(adv.scores), Number(rec.infinite) || 0, Number(rec.adventure) || 0),
        bestInf: Math.max(Number(rec.infiniteLevel) || 0, Number(inf.level) || 0),
        bosses: done.filter((n) => n > 0 && n <= 100 && n % 10 === 0).length,
        stompKills: Number(st.stompKills) || 0,
        blasterKills: Number(st.blasterKills) || 0,
        burnKills: Number(st.burnKills) || 0,
        freezeKills: Number(st.freezeKills) || 0,
        perfect: Number(st.perfectLevels) || 0,
        streak: Number(st.noDeathStreak) || 0,
        jumps: Number(st.jumps) || 0,
        logs: Array.isArray(st.cutscenes) ? st.cutscenes.length : 0,
        challenges: chCount,
        wallJumps: Number(st.wallJumps) || 0,
        iceShatters: Number(st.iceShatters) || 0,
        iceCarry: Number(st.iceCarry) || 0,
        musicWorlds: Array.isArray(st.musicWorlds) ? st.musicWorlds.length : 0,
        prismLevels: done.filter((n) => n >= 101 && n <= 110).length,
        worldCount
      }
    };
  }

  function metricsFromRemote(d) {
    const r = d && typeof d === 'object' ? d : {};
    return {
      levels: Number(r.levels) || 0,
      hardcore: Number(r.hardcore) || 0,
      stars: Number(r.stars) || 0,
      shards: Number(r.crystals) || 0,
      coins: Number(r.coins) || 0,
      rainbow: Number(r.rainbow) || 0,
      score: Number(r.score) || 0,
      bestInf: Number(r.bestInf) || 0,
      bosses: Number(r.bosses) || 0,
      stompKills: Number(r.stompKills) || 0,
      blasterKills: Number(r.blasterKills) || 0,
      burnKills: Number(r.burnKills) || 0,
      freezeKills: Number(r.freezeKills) || 0,
      perfect: Number(r.perfect) || 0,
      streak: Number(r.streak) || 0,
      jumps: Number(r.jumps) || 0,
      logs: Number(r.logs) || 0,
      challenges: Number(r.challenges) || 0,
      wallJumps: 0, iceShatters: 0, iceCarry: 0, musicWorlds: 0, prismLevels: 0,
      worldCount: () => 0
    };
  }

  function calcProgress(def, unlocked, m) {
    if (unlocked) return { current: def.target, target: def.target };
    const id = def.id;
    let cur = 0;
    const wm = id.match(/^achievement_world_(\d+)$/);
    if (wm) cur = m.worldCount ? m.worldCount(Number(wm[1])) : 0;
    else if (id === 'achievement_levels_25' || id === 'achievement_levels_50' || id === 'achievement_levels_75' || id === 'achievement_all_levels_unlocked' || id === 'achievement_100_percent') cur = m.levels;
    else if (id === 'achievement_100_percent_hardcore' || id === 'achievement_hardcore_1' || id === 'achievement_hardcore_10' || id === 'achievement_hardcore_50' || id === 'achievement_hardcore_100') cur = m.hardcore;
    else if (id === 'achievement_boss_5' || id === 'achievement_boss_10') cur = m.bosses;
    else if (id.startsWith('achievement_stars_')) cur = m.stars;
    else if (id.startsWith('achievement_shard_')) cur = m.shards;
    else if (id.startsWith('achievement_coin_')) cur = m.coins;
    else if (id.startsWith('achievement_rainbow_')) cur = m.rainbow;
    else if (id === 'achievement_prism_5') cur = m.prismLevels;
    else if (id.startsWith('achievement_stomper')) cur = m.stompKills;
    else if (id.startsWith('achievement_sharpshooter')) cur = m.blasterKills;
    else if (id.startsWith('achievement_freeze_')) cur = m.freezeKills;
    else if (id === 'achievement_burn_25' || id === 'achievement_fire_100') cur = m.burnKills;
    else if (id === 'achievement_jump_1000') cur = m.jumps;
    else if (id.startsWith('achievement_perfectionist')) cur = m.perfect;
    else if (id.startsWith('achievement_wall_jump_')) cur = m.wallJumps;
    else if (id === 'achievement_ice_shatter_5') cur = m.iceShatters;
    else if (id === 'achievement_ice_carry_10') cur = m.iceCarry;
    else if (id === 'achievement_no_death_10' || id === 'achievement_no_death_25') cur = m.streak;
    else if (id.startsWith('achievement_chal_')) cur = m.challenges;
    else if (id === 'achievement_all_music') cur = m.musicWorlds;
    else if (id === 'achievement_all_cutscenes') cur = m.logs;
    else if (id.startsWith('achievement_infinite_')) cur = m.bestInf;
    else if (id.startsWith('achievement_score_')) cur = m.score;
    return { current: Math.min(def.target, Math.max(0, Math.floor(cur || 0))), target: def.target };
  }

  function buildSummaryCounts(storage, remoteStats) {
    const rem = normalizeRemote(remoteStats);
    const loc = rem.hasRemote ? { unlocked: Object.create(null), times: Object.create(null) } : readLocalSnapshot(storage);
    const unlockedMap = rem.hasRemote ? rem.unlocked : loc.unlocked;
    const timesMap = rem.hasRemote ? rem.times : loc.times;

    let unlockedCount = 0;
    let bronzeUnlocked = 0, bronzeTotal = 0;
    let silverUnlocked = 0, silverTotal = 0;
    let goldUnlocked = 0, goldTotal = 0;
    const catCounts = Object.create(null);
    for (const c of CATEGORIES) catCounts[c] = { got: 0, total: 0 };

    for (const d of DEFS) {
      const u = !!unlockedMap[d.id];
      if (u) unlockedCount++;
      catCounts[d.category].total++;
      if (u) catCounts[d.category].got++;
      if (d.rarity === 'bronze') { bronzeTotal++; if (u) bronzeUnlocked++; }
      else if (d.rarity === 'silver') { silverTotal++; if (u) silverUnlocked++; }
      else { goldTotal++; if (u) goldUnlocked++; }
    }
    const totalCount = DEFS.length;
    const percent = Math.round((unlockedCount / totalCount) * 100);
    return {
      unlockedCount, totalCount, percent,
      bronzeUnlocked, bronzeTotal,
      silverUnlocked, silverTotal,
      goldUnlocked, goldTotal,
      catCounts, unlockedMap, timesMap,
      hasRemote: rem.hasRemote
    };
  }

  function fmtDate(ts, lang) {
    try {
      return new Date(ts).toLocaleDateString(lang === 'en' ? 'en-GB' : 'ru-RU');
    } catch { return ''; }
  }

  function ensureCss() {
    if (typeof document === 'undefined' || document.getElementById('bb-ach-showcase-css')) return;
    const st = document.createElement('style');
    st.id = 'bb-ach-showcase-css';
    st.textContent = [
      '.hh-ach-panel{--hh-ach-styled:1;display:flex;flex-direction:column;gap:14px}',
      '.hh-ach-ico{flex:0 0 auto;display:block}',
      '.hh-ach-summary{display:flex;flex-direction:column;gap:10px;padding:14px 16px;border-radius:10px;border:1px solid var(--line,rgba(0,255,255,.22));background:var(--card-2,rgba(10,16,32,.78))}',
      '.hh-ach-summary-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
      '.hh-ach-summary-nums{display:flex;align-items:center;gap:9px;font-size:16px}',
      '.hh-ach-summary-nums .hh-ach-ico{color:var(--y,var(--cyan,#00f0ff))}',
      '.hh-ach-summary-pct{font-family:var(--font-mono,monospace);font-size:13px;color:var(--y,var(--cyan,#00f0ff))}',
      '.hh-ach-rarity-counts{display:flex;align-items:center;gap:7px;flex-wrap:wrap}',
      '.hh-ach-rcount{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:6px;border:1px solid var(--line,rgba(255,255,255,.16));font-size:12px;background:var(--card,rgba(7,12,24,.7))}',
      '.hh-ach-rcount.rarity-bronze{border-color:rgba(217,144,88,.45);color:#f3b37d}',
      '.hh-ach-rcount.rarity-silver{border-color:rgba(186,206,232,.48);color:#e2e8f0}',
      '.hh-ach-rcount.rarity-gold{border-color:var(--y,var(--gold,#ffd700));color:var(--y,var(--gold,#ffd700))}',
      '.hh-ach-summary-note{display:flex;align-items:center;gap:7px;font-size:12px;line-height:1.45;color:var(--text-dim,var(--dim,#94a3b8))}',
      '.hh-ach-summary-note .hh-ach-ico{color:var(--y,var(--cyan,#00f0ff))}',
      '.hh-ach-summary-track{height:8px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}',
      '.hh-ach-summary-fill{height:100%;border-radius:999px;background:linear-gradient(90deg,var(--cyan,#00f0ff),var(--y,#ffd700));transition:width .25s ease}',
      '.hh-ach-filters{display:flex;flex-direction:column;gap:8px}',
      '.hh-ach-subfilters{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}',
      '.hh-ach-cat-tabs,.hh-ach-status-tabs,.hh-ach-rarity-tabs{display:flex;gap:6px;flex-wrap:wrap}',
      '.hh-ach-btn{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:6px;border:1px solid var(--line,rgba(0,255,255,.22));background:var(--card-2,rgba(10,16,32,.75));color:var(--text-dim,var(--dim,#94a3b8));font:inherit;font-size:12px;cursor:pointer;transition:.16s ease}',
      '.hh-ach-btn:hover{border-color:var(--y,var(--cyan,#00f0ff));color:var(--text,#f1f5f9)}',
      '.hh-ach-btn.active{border-color:var(--y,var(--cyan,#00f0ff));background:var(--y,var(--cyan,#00f0ff));color:var(--ink,#04040f);font-weight:700}',
      '.hh-ach-btn.rarity-bronze.active{border-color:#e89b5d;background:rgba(217,144,88,.22);color:#f3b37d;font-weight:700}',
      '.hh-ach-btn.rarity-silver.active{border-color:#cbd5e1;background:rgba(186,206,232,.22);color:#f1f5f9;font-weight:700}',
      '.hh-ach-btn.rarity-gold.active{border-color:var(--gold,#ffd700);background:var(--gold,#ffd700);color:#04040f;font-weight:700}',
      '.hh-ach-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
      '.hh-ach-card{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:8px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--card-2,rgba(10,16,32,.75));min-width:0}',
      '.hh-ach-card.unlocked{border-color:var(--y,var(--cyan,#00f0ff));background:var(--card,rgba(10,18,38,.92))}',
      '.hh-ach-card.unlocked.rarity-bronze{border-color:rgba(217,144,88,.6)}',
      '.hh-ach-card.unlocked.rarity-silver{border-color:rgba(186,206,232,.6)}',
      '.hh-ach-card.unlocked.rarity-gold{border-color:var(--gold,#ffd700)}',
      '.hh-ach-card.locked{opacity:.82}',
      '.hh-ach-icon-wrap{position:relative;flex:0 0 54px;width:54px;height:54px;border-radius:8px;border:1px solid var(--line,rgba(255,255,255,.16));background:rgba(4,4,15,.72);overflow:hidden;display:grid;place-items:center}',
      '.hh-ach-card.unlocked .hh-ach-icon-wrap{border-color:var(--y,var(--cyan,#00f0ff))}',
      '.hh-ach-sprite{width:48px;height:48px;display:block;background-repeat:no-repeat;border-radius:6px}',
      '.hh-ach-sprite.locked{filter:grayscale(.84) brightness(.68);opacity:.76}',
      '.bb-ach-emblem{width:42px;height:42px;border-radius:8px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.2);background:rgba(12,20,40,.9)}',
      '.bb-ach-emblem.tier-bronze{border-color:rgba(217,144,88,.6);color:#f3b37d}',
      '.bb-ach-emblem.tier-silver{border-color:rgba(186,206,232,.6);color:#e2e8f0}',
      '.bb-ach-emblem.tier-gold{border-color:rgba(255,215,0,.65);color:#ffd700}',
      '.bb-ach-emblem.locked{filter:grayscale(.85);opacity:.65}',
      '.hh-ach-lock-corner{position:absolute;right:3px;bottom:3px;width:18px;height:18px;border-radius:4px;background:rgba(0,0,0,.78);color:var(--text-dim,#94a3b8);display:grid;place-items:center}',
      '.hh-ach-body{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:4px}',
      '.hh-ach-title{font-weight:700;font-size:13px;line-height:1.3;color:var(--text,#f1f5f9);overflow-wrap:break-word}',
      '.hh-ach-card.unlocked .hh-ach-title{color:var(--y,var(--cyan,#00f0ff))}',
      '.hh-ach-meta{display:flex;flex-wrap:wrap;gap:8px;font-size:11px;color:var(--text-dim,var(--dim,#94a3b8))}',
      '.hh-ach-meta-item{display:inline-flex;align-items:center;gap:4px;min-width:0;max-width:100%}',
      '.hh-ach-meta-item.rarity-bronze{color:#e8a774}',
      '.hh-ach-meta-item.rarity-silver{color:#cbd5e1}',
      '.hh-ach-meta-item.rarity-gold{color:var(--gold,#ffd700)}',
      '.hh-ach-card.unlocked .hh-ach-meta-item.prog{color:#86efac}',
      '.hh-ach-desc{margin:0;font-size:12px;line-height:1.4;color:var(--text-dim,var(--dim,#94a3b8));overflow-wrap:break-word}',
      '.hh-ach-prog{margin-top:auto;width:100%}',
      '.hh-ach-prog-track{height:4px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}',
      '.hh-ach-prog-fill{height:100%;background:var(--y,var(--cyan,#00f0ff));transition:width .2s ease}',
      '.hh-ach-empty{padding:22px;text-align:center;border-radius:8px;border:1px dashed var(--line,rgba(255,255,255,.2));color:var(--text-dim,var(--dim,#94a3b8));font-size:13px}',
      '@media (max-width:780px){.hh-ach-grid{grid-template-columns:1fr}.hh-ach-btn{padding:6px 8px;font-size:11px}}'
    ].join('');
    document.head.appendChild(st);
  }

  function mountShowcase(host, opts) {
    if (!host) return null;
    ensureCss();
    let cfg = { ...(opts || {}) };
    let cat = 'all';
    let status = 'all';
    let rarity = 'all';
    let alive = true;

    function render() {
      if (!alive || !host) return;
      const lang = langNow();
      const en = lang === 'en';
      const atlas = cfg.atlasUrl || DEFAULT_ATLAS;
      const sum = buildSummaryCounts(cfg.storage, cfg.remoteStats);
      const m = sum.hasRemote ? metricsFromRemote(cfg.remoteStats) : readLocalSnapshot(cfg.storage).metrics;

      const items = DEFS.map((def) => {
        const u = !!sum.unlockedMap[def.id];
        const ts = sum.timesMap[def.id] || null;
        const p = calcProgress(def, u, m);
        return { def, unlocked: u, unlockedAt: ts, current: p.current, target: p.target };
      });

      const filtered = items.filter((it) => {
        if (cat !== 'all' && it.def.category !== cat) return false;
        if (status === 'unlocked' && !it.unlocked) return false;
        if (status === 'locked' && it.unlocked) return false;
        if (rarity !== 'all' && it.def.rarity !== rarity) return false;
        return true;
      });

      const panel = document.createElement('div');
      panel.className = 'hh-ach-panel' + (cfg.compact ? ' compact' : '');

      // Summary box
      const summary = document.createElement('div');
      summary.className = 'hh-ach-summary';
      const top = document.createElement('div');
      top.className = 'hh-ach-summary-top';
      const nums = document.createElement('div');
      nums.className = 'hh-ach-summary-nums';
      nums.appendChild(svgEl('trophy', 18));
      const strong = document.createElement('strong');
      strong.textContent = sum.unlockedCount + ' / ' + sum.totalCount;
      nums.appendChild(strong);
      const pct = document.createElement('span');
      pct.className = 'hh-ach-summary-pct';
      pct.textContent = '(' + sum.percent + '%)';
      nums.appendChild(pct);

      const rCounts = document.createElement('div');
      rCounts.className = 'hh-ach-rarity-counts';
      for (const r of [
        { k: 'bronze', u: sum.bronzeUnlocked, t: sum.bronzeTotal },
        { k: 'silver', u: sum.silverUnlocked, t: sum.silverTotal },
        { k: 'gold', u: sum.goldUnlocked, t: sum.goldTotal }
      ]) {
        const chip = document.createElement('span');
        chip.className = 'hh-ach-rcount rarity-' + r.k;
        chip.appendChild(svgEl(rarityIcon(r.k), 13));
        const lbl = document.createElement('span');
        lbl.textContent = (en ? RARITY_LABELS[r.k].en : RARITY_LABELS[r.k].ru) + ': ' + r.u + '/' + r.t;
        chip.appendChild(lbl);
        rCounts.appendChild(chip);
      }
      top.appendChild(nums);
      top.appendChild(rCounts);

      const note = document.createElement('div');
      note.className = 'hh-ach-summary-note';
      note.appendChild(svgEl(cfg.readOnly ? 'cloud' : 'storage', 14));
      const noteSpan = document.createElement('span');
      noteSpan.textContent = (cfg.noteEn || cfg.noteRu)
        ? (en ? (cfg.noteEn || cfg.noteRu) : (cfg.noteRu || cfg.noteEn))
        : (cfg.readOnly
          ? (en ? 'Published Byte Blaster profile showcase.' : 'Опубликованная витрина достижений Byte Blaster.')
          : (en ? 'Tracked locally in browser and synced additively with Pixset Studio Cloud.' : 'Сохраняется локально в браузере и объединяется с облаком Pixset Studio без потери прогресса.'));
      note.appendChild(noteSpan);

      const track = document.createElement('div');
      track.className = 'hh-ach-summary-track';
      track.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('div');
      fill.className = 'hh-ach-summary-fill';
      fill.style.width = sum.percent + '%';
      track.appendChild(fill);

      summary.appendChild(top);
      summary.appendChild(note);
      summary.appendChild(track);
      panel.appendChild(summary);

      // Filters
      const filters = document.createElement('div');
      filters.className = 'hh-ach-filters';
      const catTabs = document.createElement('div');
      catTabs.className = 'hh-ach-cat-tabs';
      catTabs.setAttribute('role', 'tablist');
      for (const c of ['all', ...CATEGORIES]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.cat = c;
        b.className = 'hh-ach-btn' + (cat === c ? ' active' : '');
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(cat === c));
        b.appendChild(svgEl(c === 'all' ? 'trophy' : catIcon(c), 14));
        const sp = document.createElement('span');
        const cTotal = c === 'all' ? sum.totalCount : sum.catCounts[c].total;
        const cGot = c === 'all' ? sum.unlockedCount : sum.catCounts[c].got;
        sp.textContent = (en ? CAT_LABELS[c].en : CAT_LABELS[c].ru) + ' (' + cGot + '/' + cTotal + ')';
        b.appendChild(sp);
        b.addEventListener('click', () => { cat = c; render(); });
        catTabs.appendChild(b);
      }

      const sub = document.createElement('div');
      sub.className = 'hh-ach-subfilters';
      const stTabs = document.createElement('div');
      stTabs.className = 'hh-ach-status-tabs';
      for (const s of [
        { id: 'all', ico: 'trophy', ru: 'Все', en: 'All' },
        { id: 'unlocked', ico: 'check', ru: 'Открытые', en: 'Unlocked' },
        { id: 'locked', ico: 'lock', ru: 'Закрытые', en: 'Locked' }
      ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.status = s.id;
        b.className = 'hh-ach-btn' + (status === s.id ? ' active' : '');
        b.appendChild(svgEl(s.ico, 14));
        const sp = document.createElement('span');
        sp.textContent = en ? s.en : s.ru;
        b.appendChild(sp);
        b.addEventListener('click', () => { status = s.id; render(); });
        stTabs.appendChild(b);
      }
      const rTabs = document.createElement('div');
      rTabs.className = 'hh-ach-rarity-tabs';
      for (const r of ['all', ...RARITIES]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.rarity = r;
        b.className = 'hh-ach-btn rarity-' + r + (rarity === r ? ' active' : '');
        b.appendChild(svgEl(rarityIcon(r), 14));
        const sp = document.createElement('span');
        sp.textContent = en ? RARITY_LABELS[r].en : RARITY_LABELS[r].ru;
        b.appendChild(sp);
        b.addEventListener('click', () => { rarity = r; render(); });
        rTabs.appendChild(b);
      }
      sub.appendChild(stTabs);
      sub.appendChild(rTabs);
      filters.appendChild(catTabs);
      filters.appendChild(sub);
      panel.appendChild(filters);

      if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = 'hh-ach-empty';
        empty.textContent = en ? 'No achievements match the selected filters yet.' : 'По выбранному фильтру пока нет достижений.';
        panel.appendChild(empty);
      } else {
        const grid = document.createElement('div');
        grid.className = 'hh-ach-grid';
        for (const it of filtered) {
          const d = it.def;
          const pctCard = it.target > 0 ? Math.min(100, Math.round((it.current / it.target) * 100)) : 0;
          const card = document.createElement('article');
          card.className = 'hh-ach-card rarity-' + d.rarity + (it.unlocked ? ' unlocked' : ' locked');
          card.dataset.achId = d.id;

          const wrap = document.createElement('div');
          wrap.className = 'hh-ach-icon-wrap';
          if (d.atlas) {
            const sp = document.createElement('span');
            sp.className = 'hh-ach-sprite' + (it.unlocked ? '' : ' locked');
            sp.setAttribute('role', 'img');
            sp.setAttribute('aria-label', en ? d.titleEn : d.titleRu);
            const xPct = ((d.atlas[0] / 9) * 100).toFixed(4);
            const yPct = ((d.atlas[1] / 4) * 100).toFixed(4);
            sp.style.backgroundImage = 'url("' + atlas + '")';
            sp.style.backgroundPosition = xPct + '% ' + yPct + '%';
            sp.style.backgroundSize = '1000% 500%';
            wrap.appendChild(sp);
          } else {
            const emb = document.createElement('span');
            emb.className = 'bb-ach-emblem tier-' + d.rarity + (it.unlocked ? '' : ' locked');
            emb.setAttribute('role', 'img');
            emb.setAttribute('aria-label', en ? d.titleEn : d.titleRu);
            emb.appendChild(svgEl(d.icon || 'star', 22));
            wrap.appendChild(emb);
          }
          if (!it.unlocked) {
            const lk = document.createElement('span');
            lk.className = 'hh-ach-lock-corner';
            lk.setAttribute('aria-hidden', 'true');
            lk.appendChild(svgEl('lock', 11));
            wrap.appendChild(lk);
          }

          const body = document.createElement('div');
          body.className = 'hh-ach-body';
          const title = document.createElement('div');
          title.className = 'hh-ach-title';
          title.textContent = en ? d.titleEn : d.titleRu;

          const meta = document.createElement('div');
          meta.className = 'hh-ach-meta';
          const mRank = document.createElement('span');
          mRank.className = 'hh-ach-meta-item rarity-' + d.rarity;
          mRank.appendChild(svgEl(rarityIcon(d.rarity), 12));
          const mRankTxt = document.createElement('span');
          mRankTxt.textContent = en ? RARITY_LABELS[d.rarity].en : RARITY_LABELS[d.rarity].ru;
          mRank.appendChild(mRankTxt);

          const mProg = document.createElement('span');
          mProg.className = 'hh-ach-meta-item prog';
          mProg.appendChild(svgEl(it.unlocked ? 'check' : 'target', 12));
          const mProgTxt = document.createElement('span');
          mProgTxt.textContent = it.unlocked
            ? ((it.unlockedAt ? fmtDate(it.unlockedAt, lang) : '') || (en ? 'Unlocked' : 'Открыто'))
            : (it.current + ' / ' + it.target);
          mProg.appendChild(mProgTxt);
          meta.appendChild(mRank);
          meta.appendChild(mProg);

          const desc = document.createElement('p');
          desc.className = 'hh-ach-desc';
          desc.textContent = en ? d.descEn : d.descRu;

          const prog = document.createElement('div');
          prog.className = 'hh-ach-prog';
          const pTrack = document.createElement('div');
          pTrack.className = 'hh-ach-prog-track';
          pTrack.setAttribute('aria-hidden', 'true');
          const pFill = document.createElement('div');
          pFill.className = 'hh-ach-prog-fill';
          pFill.style.width = pctCard + '%';
          pTrack.appendChild(pFill);
          prog.appendChild(pTrack);

          body.appendChild(title);
          body.appendChild(meta);
          body.appendChild(desc);
          body.appendChild(prog);
          card.appendChild(wrap);
          card.appendChild(body);
          grid.appendChild(card);
        }
        panel.appendChild(grid);
      }

      host.textContent = '';
      host.appendChild(panel);
    }

    const onLang = () => render();
    const onStorage = (e) => {
      if (!e.key || e.key === ACH_KEY || e.key === ACH_ALT_KEY || e.key === ACH_TIME_KEY || e.key === 'bbAchStats' || e.key === 'bbAdv3' || e.key === 'bbAdvH' || e.key === 'bbStats') render();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', onStorage);
      window.addEventListener('bb:lang', onLang);
    }
    if (typeof document !== 'undefined') document.addEventListener('pixset:lang', onLang);

    render();
    return {
      refresh(nextOpts) {
        if (nextOpts) cfg = { ...cfg, ...nextOpts };
        render();
      },
      unmount() {
        alive = false;
        if (typeof window !== 'undefined') {
          window.removeEventListener('storage', onStorage);
          window.removeEventListener('bb:lang', onLang);
        }
        if (typeof document !== 'undefined') document.removeEventListener('pixset:lang', onLang);
        if (host) host.textContent = '';
      }
    };
  }

  const api = {
    KEY: ACH_KEY,
    TOTAL: DEFS.length,
    CATEGORIES,
    RARITIES,
    DEFS,
    buildSummaryCounts,
    mountShowcase
  };

  if (typeof window !== 'undefined') window.ByteBlasterAchievements = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
