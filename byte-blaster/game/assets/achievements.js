(function(){"use strict";console.log("[Achievements] Loading achievements system...");function tt(key,fallback){if(typeof window.t=="function"){const v=window.t(key);if(v!==void 0&&v!==key)return v}return fallback!==void 0?fallback:key}function curLang(){return typeof window.i18nLang=="function"?window.i18nLang():"en"}function isRu(){return curLang()==="ru"}function esc(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const CATEGORIES=[{id:"story",key:"achCatStory",name:"Story",nameRu:"Сюжет",icon:"book"},{id:"bosses",key:"achCatBosses",name:"Bosses",nameRu:"Боссы",icon:"sword"},{id:"skill",key:"achCatSkill",name:"Skill",nameRu:"Мастерство",icon:"target"},{id:"survival",key:"achCatSurvival",name:"Survival",nameRu:"Выживание",icon:"shield"},{id:"collection",key:"achCatCollection",name:"Collection",nameRu:"Коллекция",icon:"crystal"},{id:"secrets",key:"achCatSecrets",name:"Secrets",nameRu:"Секреты",icon:"sparkles"},{id:"exploration",key:"achCatExploration",name:"Exploration",nameRu:"Исследование",icon:"map"},{id:"infinite",key:"achCatInfinite",name:"Infinite",nameRu:"Бесконечный",icon:"infinity"}],RANKS=[{id:"bronze",key:"achRankBronze",name:"Bronze",nameRu:"Бронза",color:"#cd8038",bg:"rgba(205,128,56,0.16)",border:"rgba(205,128,56,0.62)"},{id:"silver",key:"achRankSilver",name:"Silver",nameRu:"Серебро",color:"#c8d6e5",bg:"rgba(200,214,229,0.14)",border:"rgba(200,214,229,0.58)"},{id:"gold",key:"achRankGold",name:"Gold",nameRu:"Золото",color:"#ffd700",bg:"rgba(255,215,0,0.16)",border:"rgba(255,215,0,0.68)"}],CAT_MAP=Object.create(null);for(const c of CATEGORIES)CAT_MAP[c.id]=c;const RANK_MAP=Object.create(null);for(const r of RANKS)RANK_MAP[r.id]=r;function rankForRarity(rarity){const r=Number(rarity);return r<5?"gold":r<20?"silver":"bronze"}function getRank(a){return a?a.rank&&RANK_MAP[a.rank]?a.rank:rankForRarity(a.rarity):"bronze"}function getCategory(a){return a&&a.category&&CAT_MAP[a.category]?a.category:"story"}function rankLabel(rankId,ru){const r=RANK_MAP[rankId]||RANK_MAP.bronze;return tt(r.key,ru?r.nameRu:r.name)}function catLabel(catId,ru){const c=CAT_MAP[catId];return c?tt(c.key,ru?c.nameRu:c.name):tt("achAll",ru?"Все":"All")}function rankColor(rankId){return(RANK_MAP[rankId]||RANK_MAP.bronze).color}const ACHIEVEMENTS=[{id:"achievement_prologue",category:"story",rank:"bronze",name:"First Boot",nameRu:"Пробуждение",desc:"Complete the training prologue",descRu:"Пройти обучающий пролог",icon:"play",rarity:92},{id:"achievement_first_step",category:"story",rank:"bronze",name:"First Contact",nameRu:"Первый шаг",desc:"Complete level 1 in Adventure",descRu:"Пройти 1-й уровень кампании",icon:"bolt",rarity:90},{id:"achievement_world_0",category:"story",rank:"bronze",name:"Cyber Rookie",nameRu:"Киберновичок",desc:"Complete first 10 levels (Cyber City)",descRu:"Пройти первые 10 уровней (Кибергород)",icon:"bolt",rarity:82},{id:"achievement_world_1",category:"story",rank:"bronze",name:"Jungle Explorer",nameRu:"Исследователь джунглей",desc:"Complete levels 11-20 (Neon Jungle)",descRu:"Пройти уровни 11–20 (Неоновые джунгли)",icon:"sparkles",rarity:64},{id:"achievement_levels_25",category:"story",rank:"bronze",name:"Quarter Grid",nameRu:"Четверть Сети",desc:"Complete 25 levels in Adventure",descRu:"Пройти 25 уровней кампании",icon:"map",rarity:52},{id:"achievement_world_2",category:"story",rank:"bronze",name:"Lava Survivor",nameRu:"Покоритель лавы",desc:"Complete levels 21-30 (Lava World)",descRu:"Пройти уровни 21–30 (Мир лавы)",icon:"fire",rarity:44},{id:"achievement_world_3",category:"story",rank:"silver",name:"Ice Climber",nameRu:"Ледолаз",desc:"Complete levels 31-40 (Ice Caves)",descRu:"Пройти уровни 31–40 (Ледяные пещеры)",icon:"ice",rarity:28},{id:"achievement_levels_50",category:"story",rank:"silver",name:"Halfway Through",nameRu:"Половина пути",desc:"Complete 50 levels in Adventure",descRu:"Пройти 50 уровней кампании",icon:"map",rarity:22},{id:"achievement_world_4",category:"story",rank:"silver",name:"Desert Wanderer",nameRu:"Странник пустыни",desc:"Complete levels 41-50 (Desert Ruins)",descRu:"Пройти уровни 41–50 (Руины пустыни)",icon:"map",rarity:20},{id:"achievement_world_5",category:"story",rank:"silver",name:"Space Cadet",nameRu:"Космический кадет",desc:"Complete levels 51-60 (Space Station)",descRu:"Пройти уровни 51–60 (Космостанция)",icon:"signal",rarity:15},{id:"achievement_levels_75",category:"story",rank:"silver",name:"Coreward Bound",nameRu:"Штурм Ядра",desc:"Complete 75 levels in Adventure",descRu:"Пройти 75 уровней кампании",icon:"target",rarity:11},{id:"achievement_world_6",category:"story",rank:"silver",name:"Forest Guardian",nameRu:"Страж леса",desc:"Complete levels 61-70 (Dark Forest)",descRu:"Пройти уровни 61–70 (Тёмный лес)",icon:"shield",rarity:9},{id:"achievement_world_7",category:"story",rank:"silver",name:"Toxic Warrior",nameRu:"Токсичный воин",desc:"Complete levels 71-80 (Toxic Zone)",descRu:"Пройти уровни 71–80 (Токсичная зона)",icon:"warn",rarity:6.5},{id:"achievement_world_8",category:"story",rank:"gold",name:"Storm Master",nameRu:"Мастер бури",desc:"Complete levels 81-90 (Storm Peaks)",descRu:"Пройти уровни 81–90 (Грозовые пики)",icon:"bolt",rarity:4},{id:"achievement_world_9",category:"story",rank:"gold",name:"Fortress Conqueror",nameRu:"Покоритель крепости",desc:"Complete levels 91-100 (Final Fortress)",descRu:"Пройти уровни 91–100 (Последняя крепость)",icon:"crown",rarity:2.5},{id:"achievement_black_hole_open",category:"story",rank:"gold",name:"Singularity Awakened",nameRu:"Пробуждение Сингулярности",desc:"Awaken the Black Hole after level 100",descRu:"Открыть Чёрную дыру после 100-го уровня",icon:"blackhole",rarity:2.2},{id:"achievement_miniboss_1",category:"bosses",rank:"bronze",name:"Miniboss Breaker",nameRu:"Гроза авангарда I",desc:"Defeat your first mini-boss",descRu:"Победить первого мини-босса",icon:"miniboss",rarity:78},{id:"achievement_boss_0",category:"bosses",rank:"bronze",name:"Boss Slayer I",nameRu:"Убийца боссов I",desc:"Defeat the first boss",descRu:"Победить первого босса",icon:"sword",rarity:68},{id:"achievement_boss_rescue",category:"bosses",rank:"bronze",name:"Supply Drop",nameRu:"Экстренный груз",desc:"Catch an emergency bubble vs a boss",descRu:"Поймать спасательный пузырь в бою с боссом",icon:"heart",rarity:58},{id:"achievement_miniboss_5",category:"bosses",rank:"silver",name:"Vanguard Hunter",nameRu:"Гроза авангарда II",desc:"Defeat 5 mini-bosses",descRu:"Победить 5 мини-боссов",icon:"miniboss",rarity:28},{id:"achievement_boss_5",category:"bosses",rank:"silver",name:"Boss Slayer II",nameRu:"Убийца боссов II",desc:"Defeat 5 bosses",descRu:"Победить 5 боссов",icon:"sword",rarity:20},{id:"achievement_boss_frostbite",category:"bosses",rank:"silver",name:"Absolute Zero",nameRu:"Абсолютный ноль",desc:"Stun any boss at 100% frostbite",descRu:"Оглушить босса при 100% обморожении",icon:"ice",rarity:16},{id:"achievement_miniboss_10",category:"bosses",rank:"gold",name:"Sector Purger",nameRu:"Гроза авангарда III",desc:"Defeat all 10 world mini-bosses",descRu:"Победить всех 10 мини-боссов",icon:"miniboss",rarity:4.5},{id:"achievement_boss_flawless",category:"bosses",rank:"gold",name:"Untouchable",nameRu:"Неприкасаемый",desc:"Defeat any main boss without taking damage",descRu:"Победить главного босса без урона",icon:"shield",rarity:3.2},{id:"achievement_boss_10",category:"bosses",rank:"gold",name:"Boss Slayer III",nameRu:"Убийца боссов III",desc:"Defeat all 10 bosses",descRu:"Победить всех 10 боссов",icon:"sword",rarity:2.8},{id:"achievement_boss_archon",category:"bosses",rank:"gold",name:"Fall of ARCHON",nameRu:"Падение Архонта",desc:"Defeat ARCHON in Final Fortress",descRu:"Победить Архонта в Последней крепости",icon:"crown",rarity:2.4},{id:"achievement_boss_prism",category:"bosses",rank:"gold",name:"Wraith Hunter",nameRu:"Охотник на Призрака",desc:"Defeat PRISM WRAITH",descRu:"Победить Призму-Призрака",icon:"miniboss",rarity:.8,secret:!0},{id:"achievement_wall_jump_1",category:"skill",rank:"bronze",name:"Wall Kicker",nameRu:"Отскок от стены",desc:"Perform your first wall-jump",descRu:"Выполнить первый прыжок от стены",icon:"wind",rarity:82},{id:"achievement_ice_shatter_5",category:"skill",rank:"bronze",name:"Ice Breaker",nameRu:"Ледокол",desc:"Shatter 5 frozen enemies",descRu:"Разбить 5 замороженных врагов",icon:"ice",rarity:54},{id:"achievement_ice_carry_10",category:"skill",rank:"bronze",name:"Ice Tosser",nameRu:"Ледяной метатель",desc:"Throw 10 frozen ice blocks",descRu:"Бросить 10 ледяных глыб",icon:"ice",rarity:46},{id:"achievement_perfect_run",category:"skill",rank:"bronze",name:"Perfect Run",nameRu:"Идеальный забег",desc:"Complete a level with PERFECT rating",descRu:"Пройти уровень с рейтингом «ИДЕАЛЬНО»",icon:"star",rarity:44},{id:"achievement_stomper",category:"skill",rank:"bronze",name:"Stomper",nameRu:"Топтун",desc:"Kill 50 enemies by stomping",descRu:"Убить 50 врагов прыжком сверху",icon:"bolt",rarity:40},{id:"achievement_sharpshooter",category:"skill",rank:"bronze",name:"Sharpshooter",nameRu:"Снайпер",desc:"Kill 100 enemies with blaster",descRu:"Убить 100 врагов из бластера",icon:"target",rarity:34},{id:"achievement_jump_1000",category:"skill",rank:"silver",name:"Never Stop Jumping",nameRu:"Не переставай прыгать",desc:"Jump 1000 times",descRu:"Прыгнуть 1000 раз",icon:"bolt",rarity:24},{id:"achievement_ice_shield_break",category:"skill",rank:"silver",name:"Shield Shatterer",nameRu:"Взломщик щитов",desc:"Strip an enemy shield using frostbite",descRu:"Снять щит врага полным обморожением",icon:"shield",rarity:22},{id:"achievement_wall_jump_50",category:"skill",rank:"silver",name:"Wall Runner",nameRu:"Бегун по стенам",desc:"Perform 50 wall-jumps",descRu:"Выполнить 50 прыжков от стен",icon:"wind",rarity:20},{id:"achievement_freeze_25",category:"skill",rank:"silver",name:"Cold Snap",nameRu:"Ледяной щелчок",desc:"Freeze 25 enemies solid",descRu:"Заморозить 25 врагов",icon:"ice",rarity:19},{id:"achievement_burn_25",category:"skill",rank:"silver",name:"Playing With Fire",nameRu:"Игры с огнём",desc:"Set 25 enemies ablaze",descRu:"Поджечь 25 врагов",icon:"fire",rarity:19},{id:"achievement_speedrunner",category:"skill",rank:"silver",name:"Speedrunner",nameRu:"Спидраннер",desc:"Complete a level in half the time",descRu:"Пройти уровень за половину времени",icon:"timer",rarity:15},{id:"achievement_stomper_200",category:"skill",rank:"silver",name:"Heavy Boots",nameRu:"Стальная поступь",desc:"Kill 200 enemies by stomping",descRu:"Убить 200 врагов прыжком сверху",icon:"bolt",rarity:12},{id:"achievement_freeze_100",category:"skill",rank:"silver",name:"Cryo Master",nameRu:"Крио-мастер",desc:"Freeze 100 enemies solid",descRu:"Заморозить 100 врагов",icon:"ice",rarity:9},{id:"achievement_fire_100",category:"skill",rank:"silver",name:"Pyromancer",nameRu:"Пиромант",desc:"Set 100 enemies ablaze",descRu:"Поджечь 100 врагов",icon:"fire",rarity:9},{id:"achievement_perfectionist",category:"skill",rank:"gold",name:"Perfectionist",nameRu:"Перфекционист",desc:"Get PERFECT on 10 levels",descRu:"Получить «ИДЕАЛЬНО» на 10 уровнях",icon:"star",rarity:4.2},{id:"achievement_wall_jump_200",category:"skill",rank:"gold",name:"Grid Acrobat",nameRu:"Акробат Сети",desc:"Perform 200 wall-jumps",descRu:"Выполнить 200 прыжков от стен",icon:"wind",rarity:3.5},{id:"achievement_sharpshooter_500",category:"skill",rank:"gold",name:"Blaster Ace",nameRu:"Ас бластера",desc:"Kill 500 enemies with blaster",descRu:"Убить 500 врагов из бластера",icon:"target",rarity:2.8},{id:"achievement_perfectionist_25",category:"skill",rank:"gold",name:"Flag Virtuoso",nameRu:"Виртуоз флага",desc:"Get PERFECT on 25 levels",descRu:"Получить «ИДЕАЛЬНО» на 25 уровнях",icon:"star",rarity:1.6},{id:"achievement_no_death_1",category:"survival",rank:"bronze",name:"Clean Sweep",nameRu:"Без потерь",desc:"Complete a level without losing a life",descRu:"Пройти уровень без потери жизни",icon:"heart",rarity:72},{id:"achievement_no_death_10",category:"survival",rank:"silver",name:"Survivor",nameRu:"Выживший",desc:"Complete 10 levels without losing a life",descRu:"Пройти 10 уровней без потери жизни",icon:"heart",rarity:20},{id:"achievement_hardcore_1",category:"survival",rank:"silver",name:"Steel Baptism",nameRu:"Боевое крещение",desc:"Complete 1 level in Hardcore mode",descRu:"Пройти 1 уровень в режиме «Хардкор»",icon:"skull",rarity:8},{id:"achievement_no_death_world",category:"survival",rank:"gold",name:"Immortal",nameRu:"Бессмертный",desc:"Complete a world without losing a life",descRu:"Пройти весь мир без потери жизни",icon:"heart",rarity:4},{id:"achievement_hardcore_unlock",category:"survival",rank:"gold",name:"Hardcore Hero",nameRu:"Герой хардкора",desc:"Unlock Hardcore mode",descRu:"Разблокировать режим «Хардкор»",icon:"skull",rarity:2.5},{id:"achievement_hardcore_10",category:"survival",rank:"gold",name:"Hardcore Veteran",nameRu:"Ветеран хардкора",desc:"Complete 10 levels in Hardcore mode",descRu:"Пройти 10 уровней в режиме «Хардкор»",icon:"skull",rarity:1.8},{id:"achievement_hardcore_boss",category:"survival",rank:"gold",name:"Hardcore Slayer",nameRu:"Палач хардкора",desc:"Defeat any boss in Hardcore mode",descRu:"Победить любого босса в режиме «Хардкор»",icon:"sword",rarity:1.5},{id:"achievement_no_death_25",category:"survival",rank:"gold",name:"Unbreakable",nameRu:"Несокрушимый",desc:"Complete 25 levels in a row without dying",descRu:"Пройти 25 уровней подряд без смертей",icon:"shield",rarity:1.1},{id:"achievement_hardcore_50",category:"survival",rank:"gold",name:"Hardcore Master",nameRu:"Мастер хардкора",desc:"Complete 50 levels in Hardcore",descRu:"Пройти 50 уровней в режиме «Хардкор»",icon:"skull",rarity:.7},{id:"achievement_hardcore_100",category:"survival",rank:"gold",name:"Hardcore Legend",nameRu:"Легенда хардкора",desc:"Complete all 100 levels in Hardcore",descRu:"Пройти все 100 уровней в режиме «Хардкор»",icon:"skull",rarity:.3},{id:"achievement_shard_10",category:"collection",rank:"bronze",name:"Shard Seeker",nameRu:"Искатель данных",desc:"Collect 10 data-shards total",descRu:"Собрать 10 кристаллов данных",icon:"crystal",rarity:68},{id:"achievement_coin_1000",category:"collection",rank:"bronze",name:"Coin Collector",nameRu:"Коллекционер монет",desc:"Collect 1000 coins",descRu:"Собрать 1000 монет",icon:"coin",rarity:56},{id:"achievement_stars_100",category:"collection",rank:"silver",name:"Star Gazer",nameRu:"Звёздный навигатор",desc:"Earn 100 stars in Adventure",descRu:"Набрать 100 звёзд в кампании",icon:"star",rarity:24},{id:"achievement_shard_50",category:"collection",rank:"silver",name:"Data Analyst",nameRu:"Аналитик Сети",desc:"Collect 50 data-shards total",descRu:"Собрать 50 кристаллов данных",icon:"crystal",rarity:22},{id:"achievement_shard_100",category:"collection",rank:"silver",name:"Data Miner",nameRu:"Дата-старатель",desc:"Collect 100 data-shards total",descRu:"Собрать 100 кристаллов данных",icon:"crystal",rarity:18},{id:"achievement_coin_5000",category:"collection",rank:"silver",name:"Treasure Hunter",nameRu:"Охотник за сокровищами",desc:"Collect 5000 coins",descRu:"Собрать 5000 монет",icon:"coin",rarity:16},{id:"achievement_stars_200",category:"collection",rank:"silver",name:"Constellation",nameRu:"Созвездие",desc:"Earn 200 stars in Adventure",descRu:"Набрать 200 звёзд в кампании",icon:"star",rarity:11},{id:"achievement_shard_200",category:"collection",rank:"gold",name:"Cipher Sage",nameRu:"Хранитель шифров",desc:"Collect 200 data-shards total",descRu:"Собрать 200 кристаллов данных",icon:"crystal",rarity:4.5},{id:"achievement_coin_10000",category:"collection",rank:"gold",name:"Millionaire",nameRu:"Миллионер",desc:"Collect 10000 coins",descRu:"Собрать 10000 монет",icon:"coin",rarity:3.8},{id:"achievement_coin_25000",category:"collection",rank:"gold",name:"Vault Keeper",nameRu:"Хранитель казны",desc:"Collect 25000 coins",descRu:"Собрать 25000 монет",icon:"coin",rarity:1.8},{id:"achievement_stars_300",category:"collection",rank:"gold",name:"Star Sovereign",nameRu:"Повелитель звёзд",desc:"Earn 300 stars in Adventure",descRu:"Набрать 300 звёзд в кампании",icon:"crown",rarity:1.4},{id:"achievement_shard_300",category:"collection",rank:"gold",name:"Data Hoarder",nameRu:"Хранитель данных",desc:"Collect all 300 data-shards",descRu:"Собрать все 300 кристаллов данных",icon:"crystal",rarity:1.2},{id:"achievement_coin_50000",category:"collection",rank:"gold",name:"Credit Baron",nameRu:"Кредитный магнат",desc:"Collect 50000 coins",descRu:"Собрать 50000 монет",icon:"crown",rarity:.7},{id:"achievement_star_power",category:"secrets",rank:"bronze",name:"Star Power",nameRu:"Звёздная сила",desc:"Activate star power",descRu:"Активировать звёздную силу",icon:"star",rarity:58},{id:"achievement_vault_1",category:"secrets",rank:"bronze",name:"Secret Chamber",nameRu:"Тайный ход",desc:"Enter a hidden bonus vault room",descRu:"Войти в секретную комнату сокровищ",icon:"key",rarity:48,secret:!0},{id:"achievement_rainbow_1",category:"secrets",rank:"silver",name:"Glimmer of Truth",nameRu:"Проблеск истины",desc:"Find your first Rainbow Shard",descRu:"Найти первый радужный осколок",icon:"sparkles",rarity:18,secret:!0},{id:"achievement_vault_10",category:"secrets",rank:"silver",name:"Vault Raider",nameRu:"Кладоискатель",desc:"Enter 10 hidden bonus vault rooms",descRu:"Посетить 10 секретных комнат",icon:"key",rarity:12,secret:!0},{id:"achievement_cheat_found",category:"secrets",rank:"silver",name:"Code Breaker",nameRu:"Взломщик кодов",desc:"Find a secret cheat code",descRu:"Найти секретный чит-код",icon:"unlock",rarity:10,secret:!0},{id:"achievement_rainbow_5",category:"secrets",rank:"silver",name:"Spectrum Hunter",nameRu:"Спектр-охотник",desc:"Find 5 Rainbow Shards",descRu:"Найти 5 радужных осколков",icon:"prism",rarity:7.5,secret:!0},{id:"achievement_rainbow_10",category:"secrets",rank:"gold",name:"Prism Anomaly",nameRu:"Призма-Аномалия",desc:"Find all 10 Rainbow Shards",descRu:"Найти все 10 радужных осколков",icon:"sparkles",rarity:2,secret:!0},{id:"achievement_prism_5",category:"secrets",rank:"gold",name:"Prism Walker",nameRu:"Скиталец Призмы",desc:"Complete 5 levels in Prism Anomaly",descRu:"Пройти 5 уровней в Призме-Аномалии",icon:"prism",rarity:1.3,secret:!0},{id:"achievement_world_10",category:"secrets",rank:"gold",name:"Beyond the Grid",nameRu:"За пределами Сети",desc:"Complete the secret Prism Anomaly world",descRu:"Пройти секретный мир «Призма-Аномалия»",icon:"crystal",rarity:.8,secret:!0},{id:"achievement_daily_1",category:"exploration",rank:"bronze",name:"Daily Runner",nameRu:"Ежедневный рейд",desc:"Finish a Daily Level run",descRu:"Завершить уровень дня",icon:"calendar",rarity:52},{id:"achievement_chal_10",category:"exploration",rank:"bronze",name:"Challenger",nameRu:"Искатель вызовов",desc:"Earn 10 level challenge medals",descRu:"Получить 10 медалей испытаний",icon:"trophy",rarity:46},{id:"achievement_2player",category:"exploration",rank:"silver",name:"Retro Gamer",nameRu:"Ретро-геймер",desc:"Play in 2-player mode",descRu:"Сыграть в режиме на 2 игроков",icon:"gamepad",rarity:16},{id:"achievement_chal_50",category:"exploration",rank:"silver",name:"Trial Master",nameRu:"Мастер испытаний",desc:"Earn 50 level challenge medals",descRu:"Получить 50 медалей испытаний",icon:"trophy",rarity:16},{id:"achievement_daily_5",category:"exploration",rank:"silver",name:"Daily Veteran",nameRu:"Агент дня",desc:"Finish 5 Daily Level runs",descRu:"Завершить 5 уровней дня",icon:"calendar",rarity:14},{id:"achievement_net_play",category:"exploration",rank:"silver",name:"Not Alone",nameRu:"Не один",desc:"Play a networked multiplayer match",descRu:"Сыграть в сетевом мультиплеере",icon:"lan",rarity:14},{id:"achievement_all_music",category:"exploration",rank:"silver",name:"Music Lover",nameRu:"Меломан",desc:"Listen to music from all 10 worlds",descRu:"Прослушать музыку всех 10 миров",icon:"volume",rarity:11},{id:"achievement_all_cutscenes",category:"exploration",rank:"silver",name:"Lore Master",nameRu:"Мастер лора",desc:"Watch all cutscenes",descRu:"Просмотреть все катсцены",icon:"book",rarity:8},{id:"achievement_all_levels_unlocked",category:"exploration",rank:"gold",name:"Explorer",nameRu:"Исследователь",desc:"Unlock all levels in Adventure",descRu:"Открыть все уровни кампании",icon:"map",rarity:4.2},{id:"achievement_chal_150",category:"exploration",rank:"gold",name:"Challenge Champion",nameRu:"Чемпион вызовов",desc:"Earn 150 level challenge medals",descRu:"Получить 150 медалей испытаний",icon:"crown",rarity:2.6},{id:"achievement_100_percent",category:"exploration",rank:"gold",name:"Completionist",nameRu:"Завершитель",desc:"Get 100% in Normal mode",descRu:"Пройти обычный режим на 100%",icon:"trophy",rarity:1.5},{id:"achievement_100_percent_hardcore",category:"exploration",rank:"gold",name:"True Master",nameRu:"Истинный мастер",desc:"Get 100% in Hardcore mode",descRu:"Пройти режим «Хардкор» на 100%",icon:"trophy",rarity:.2},{id:"achievement_infinite_10",category:"infinite",rank:"bronze",name:"Infinite Beginner",nameRu:"Бесконечный новичок",desc:"Reach level 10 in Infinite mode",descRu:"Достичь 10-го уровня в бесконечном режиме",icon:"infinity",rarity:38},{id:"achievement_score_100k",category:"infinite",rank:"bronze",name:"High Scorer",nameRu:"Рекордсмен",desc:"Score 100,000 points",descRu:"Набрать 100 000 очков",icon:"trophy",rarity:32},{id:"achievement_infinite_25",category:"infinite",rank:"silver",name:"Event Horizon",nameRu:"Горизонт событий",desc:"Reach level 25 in Infinite mode",descRu:"Достичь 25-го уровня в бесконечном режиме",icon:"blackhole",rarity:16},{id:"achievement_score_500k",category:"infinite",rank:"silver",name:"Score Master",nameRu:"Мастер очков",desc:"Score 500,000 points",descRu:"Набрать 500 000 очков",icon:"trophy",rarity:9},{id:"achievement_infinite_50",category:"infinite",rank:"silver",name:"Infinite Master",nameRu:"Бесконечный мастер",desc:"Reach level 50 in Infinite mode",descRu:"Достичь 50-го уровня в бесконечном режиме",icon:"infinity",rarity:5.5},{id:"achievement_infinite_75",category:"infinite",rank:"gold",name:"Deep Singularity",nameRu:"Глубокая сингулярность",desc:"Reach level 75 in Infinite mode",descRu:"Достичь 75-го уровня в бесконечном режиме",icon:"blackhole",rarity:2.1},{id:"achievement_score_1m",category:"infinite",rank:"gold",name:"Score Legend",nameRu:"Легенда очков",desc:"Score 1,000,000 points",descRu:"Набрать 1 000 000 очков",icon:"trophy",rarity:1.5},{id:"achievement_infinite_100",category:"infinite",rank:"gold",name:"Infinite Legend",nameRu:"Бесконечная легенда",desc:"Reach level 100 in Infinite mode",descRu:"Достичь 100-го уровня в бесконечном режиме",icon:"infinity",rarity:.9},{id:"achievement_score_2m",category:"infinite",rank:"gold",name:"Hyper Scorer",nameRu:"Сверхновая",desc:"Score 2,000,000 points",descRu:"Набрать 2 000 000 очков",icon:"star",rarity:.5},{id:"achievement_score_5m",category:"infinite",rank:"gold",name:"Cosmic Scorer",nameRu:"Космический рекорд",desc:"Score 5,000,000 points",descRu:"Набрать 5 000 000 очков",icon:"crown",rarity:.2}];function filterList(list,filter,unlockedSet){const f=filter||{},cat=f.category||"all",rank=f.rank||"all",status=f.status||"all",hasSet=unlockedSet&&typeof unlockedSet.has=="function";return(list||[]).filter(a=>{if(cat!=="all"&&getCategory(a)!==cat||rank!=="all"&&getRank(a)!==rank)return!1;if(status!=="all"&&hasSet){const u=unlockedSet.has(a.id);if(status==="unlocked"&&!u||status==="locked"&&u)return!1}return!0})}function rankStats(unlockedSet){const out={bronze:{got:0,total:0},silver:{got:0,total:0},gold:{got:0,total:0}},hasSet=unlockedSet&&typeof unlockedSet.has=="function";for(const a of ACHIEVEMENTS){const r=getRank(a);out[r].total++,hasSet&&unlockedSet.has(a.id)&&out[r].got++}return out}function categoryStats(unlockedSet){const out=Object.create(null);for(const c of CATEGORIES)out[c.id]={got:0,total:0};const hasSet=unlockedSet&&typeof unlockedSet.has=="function";for(const a of ACHIEVEMENTS){const cId=getCategory(a);out[cId]||(out[cId]={got:0,total:0}),out[cId].total++,hasSet&&unlockedSet.has(a.id)&&out[cId].got++}return out}function _readJsonLs(key){try{if(typeof localStorage>"u")return null;const raw=localStorage.getItem(key);return raw?JSON.parse(raw):null}catch{return null}}function _sumObjVals(o){let t=0;if(!o||typeof o!="object")return 0;for(const k in o)t+=Number(o[k])||0;return t}function _uniqueArray(arr){if(!Array.isArray(arr))return[];const seen=new Set,out=[];for(let i=0;i<arr.length;i++){const v=arr[i];seen.has(v)||(seen.add(v),out.push(v))}return out}function _uniqueCount(arr){return Array.isArray(arr)?new Set(arr).size:0}function _uniqueIntSetInRange(arr,min,max,predicate){const out=new Set;if(!Array.isArray(arr))return out;for(let i=0;i<arr.length;i++){const n=Number(arr[i]);!Number.isInteger(n)||n<min||n>max||predicate&&!predicate(n)||out.add(n)}return out}function countUniqueShards(adv,advH,statsObj){const perLevel=Object.create(null),list=statsObj&&Array.isArray(statsObj.uniqueShards)?statsObj.uniqueShards:[];for(let i=0;i<list.length;i++){const m=String(list[i]||"").match(/^(\d+):(\d+)$/);if(!m)continue;const lv=Number(m[1]),slot=Number(m[2]);lv<1||lv>100||slot<0||slot>2||(perLevel[lv]||(perLevel[lv]=new Set),perLevel[lv].add(slot))}const shN=adv&&adv.shards&&typeof adv.shards=="object"?adv.shards:{},shH=advH&&advH.shards&&typeof advH.shards=="object"?advH.shards:{};let total=0;for(let lv=1;lv<=100;lv++){const setSz=perLevel[lv]?perLevel[lv].size:0,bestN=Math.max(0,Math.min(3,Math.floor(Number(shN[lv])||0))),bestH=Math.max(0,Math.min(3,Math.floor(Number(shH[lv])||0)));total+=Math.min(3,Math.max(setSz,bestN,bestH))}return Math.min(300,total)}function countUniqueStars(adv,advH){const stN=adv&&adv.stars&&typeof adv.stars=="object"?adv.stars:{},stH=advH&&advH.stars&&typeof advH.stars=="object"?advH.stars:{};let total=0;for(let lv=1;lv<=100;lv++){const bestN=Math.max(0,Math.min(3,Math.floor(Number(stN[lv])||0))),bestH=Math.max(0,Math.min(3,Math.floor(Number(stH[lv])||0)));total+=Math.max(bestN,bestH)}return Math.min(300,total)}function countUniqueChallenges(adv,advH){const chN=adv&&adv.challenges&&typeof adv.challenges=="object"?adv.challenges:{},chH=advH&&advH.challenges&&typeof advH.challenges=="object"?advH.challenges:{};let total=0;for(let lv=1;lv<=100;lv++){const a=chN[lv]&&typeof chN[lv]=="object"?chN[lv]:null,b=chH[lv]&&typeof chH[lv]=="object"?chH[lv]:null;!a&&!b||((a&&a.noHit||b&&b.noHit)&&total++,(a&&a.allShards||b&&b.allShards)&&total++,(a&&a.speedrun||b&&b.speedrun)&&total++)}return Math.min(300,total)}function countUniqueRainbow(rainbowObj){if(!rainbowObj||typeof rainbowObj!="object")return 0;let total=0;for(let w=0;w<10;w++)rainbowObj[w]&&total++;return total}function countUniqueMusicWorlds(statsObj){const arr=statsObj&&Array.isArray(statsObj.musicWorlds)?statsObj.musicWorlds:[];return _uniqueIntSetInRange(arr,0,9).size}function _buildProgressContext(remoteData){if(remoteData&&typeof remoteData=="object")return{levels:Math.min(100,Number(remoteData.levels)||0),hardcore:Math.min(100,Number(remoteData.hardcore)||0),stars:Math.min(300,Number(remoteData.stars)||0),shards:Math.min(300,Number(remoteData.crystals)||0),coins:Number(remoteData.coins)||0,rainbow:Math.min(10,Number(remoteData.rainbow)||0),score:Number(remoteData.score)||0,bestInf:Number(remoteData.bestInf)||0,bosses:Math.min(10,Number(remoteData.bosses)||0),minibosses:Math.min(10,Number(remoteData.minibosses)||0),stompKills:Number(remoteData.stompKills)||0,blasterKills:Number(remoteData.blasterKills)||0,burnKills:Number(remoteData.burnKills)||0,freezeKills:Number(remoteData.freezeKills)||0,perfect:Math.min(110,Number(remoteData.perfect)||0),noDeathLevels:Math.min(110,Number(remoteData.noDeathLevels)||0),streak:Number(remoteData.streak)||0,jumps:Number(remoteData.jumps)||0,logs:Number(remoteData.logs)||0,challenges:Math.min(300,Number(remoteData.challenges)||0),vaults:0,dailyRuns:0,wallJumps:0,iceShatters:0,iceCarry:0,musicWorlds:0,cutscenes:Number(remoteData.logs)||0,totalCutscenes:Number(remoteData.logsMax)||24,prismLevels:0,worldCount:()=>0};const adv=_readJsonLs("bbAdv3")||{},advH=_readJsonLs("bbAdvH")||{},rainbowObj=_readJsonLs("bbRainbow")||{},rec=_readJsonLs("bbRecords")||{},doneSet=_uniqueIntSetInRange(adv.done,1,100),doneHardSet=_uniqueIntSetInRange(advH.done,1,100),prismSet=_uniqueIntSetInRange(adv.done,101,110),bossSet=_uniqueIntSetInRange(adv.done,1,100,n=>n%10===0),miniSet=_uniqueIntSetInRange(adv.done,1,100,n=>n%10===5),infRun=_readJsonLs("bbInfRun")||{};return{levels:doneSet.size,hardcore:doneHardSet.size,stars:countUniqueStars(adv,advH),shards:countUniqueShards(adv,advH,stats),coins:Math.max(Number(stats.coins)||0,_sumObjVals(adv.coins)),rainbow:countUniqueRainbow(rainbowObj),score:Math.max(_sumObjVals(adv.scores),Number(rec.infinite)||0,Number(rec.adventure)||0),bestInf:Math.max(Number(rec.infiniteLevel)||0,Number(infRun.level)||0),bosses:bossSet.size,minibosses:miniSet.size,stompKills:Number(stats.stompKills)||0,blasterKills:Number(stats.blasterKills)||0,burnKills:Number(stats.burnKills)||0,freezeKills:Number(stats.freezeKills)||0,perfect:_uniqueCount(stats.perfectLevelIds),noDeathLevels:_uniqueCount(stats.noDeathLevels),streak:Number(stats.noDeathStreak)||0,jumps:Number(stats.jumps)||0,logs:_uniqueCount(stats.cutscenes),challenges:countUniqueChallenges(adv,advH),vaults:_uniqueCount(stats.uniqueVaults),dailyRuns:_uniqueCount(stats.dailyDates),wallJumps:Number(stats.wallJumps)||0,iceShatters:Number(stats.iceShatters)||0,iceCarry:Number(stats.iceThrows)||Number(stats.iceCarry)||0,musicWorlds:countUniqueMusicWorlds(stats),cutscenes:_uniqueCount(stats.cutscenes),totalCutscenes:Math.max(1,Number(stats.totalCutscenes)||24),prismLevels:prismSet.size,worldCount:w=>{const start=w*10+1;let cnt=0;for(let lv=start;lv<start+10;lv++)doneSet.has(lv)&&cnt++;return cnt}}}function getProgress(a,unlockedSet,ctx){const unlocked=!!(unlockedSet&&typeof unlockedSet.has=="function"&&unlockedSet.has(a.id));let target=1,current=unlocked?1:0;const c=ctx||null,id=String(a&&a.id||""),mWorld=id.match(/^achievement_world_(\d+)$/);return mWorld?(target=10,current=c?c.worldCount(Number(mWorld[1])):0):id==="achievement_levels_25"?(target=25,current=c?c.levels:0):id==="achievement_levels_50"?(target=50,current=c?c.levels:0):id==="achievement_levels_75"?(target=75,current=c?c.levels:0):id==="achievement_all_levels_unlocked"||id==="achievement_100_percent"?(target=100,current=c?c.levels:0):id==="achievement_100_percent_hardcore"?(target=100,current=c?c.hardcore:0):id==="achievement_hardcore_1"?(target=1,current=c?c.hardcore:0):id==="achievement_hardcore_10"?(target=10,current=c?c.hardcore:0):id==="achievement_hardcore_50"?(target=50,current=c?c.hardcore:0):id==="achievement_hardcore_100"?(target=100,current=c?c.hardcore:0):id==="achievement_boss_5"?(target=5,current=c?c.bosses:0):id==="achievement_boss_10"?(target=10,current=c?c.bosses:0):id==="achievement_miniboss_5"?(target=5,current=c?c.minibosses:0):id==="achievement_miniboss_10"?(target=10,current=c?c.minibosses:0):id==="achievement_stars_100"?(target=100,current=c?c.stars:0):id==="achievement_stars_200"?(target=200,current=c?c.stars:0):id==="achievement_stars_300"?(target=300,current=c?c.stars:0):id==="achievement_shard_10"?(target=10,current=c?c.shards:0):id==="achievement_shard_50"?(target=50,current=c?c.shards:0):id==="achievement_shard_100"?(target=100,current=c?c.shards:0):id==="achievement_shard_200"?(target=200,current=c?c.shards:0):id==="achievement_shard_300"?(target=300,current=c?c.shards:0):id==="achievement_coin_1000"?(target=1e3,current=c?c.coins:0):id==="achievement_coin_5000"?(target=5e3,current=c?c.coins:0):id==="achievement_coin_10000"?(target=1e4,current=c?c.coins:0):id==="achievement_coin_25000"?(target=25e3,current=c?c.coins:0):id==="achievement_coin_50000"?(target=5e4,current=c?c.coins:0):id==="achievement_rainbow_1"?(target=1,current=c?c.rainbow:0):id==="achievement_rainbow_5"?(target=5,current=c?c.rainbow:0):id==="achievement_rainbow_10"?(target=10,current=c?c.rainbow:0):id==="achievement_prism_5"?(target=5,current=c?c.prismLevels:0):id==="achievement_stomper"?(target=50,current=c?c.stompKills:0):id==="achievement_stomper_200"?(target=200,current=c?c.stompKills:0):id==="achievement_sharpshooter"?(target=100,current=c?c.blasterKills:0):id==="achievement_sharpshooter_500"?(target=500,current=c?c.blasterKills:0):id==="achievement_freeze_25"?(target=25,current=c?c.freezeKills:0):id==="achievement_freeze_100"?(target=100,current=c?c.freezeKills:0):id==="achievement_burn_25"?(target=25,current=c?c.burnKills:0):id==="achievement_fire_100"?(target=100,current=c?c.burnKills:0):id==="achievement_jump_1000"?(target=1e3,current=c?c.jumps:0):id==="achievement_perfectionist"?(target=10,current=c?c.perfect:0):id==="achievement_perfectionist_25"?(target=25,current=c?c.perfect:0):id==="achievement_wall_jump_50"?(target=50,current=c?c.wallJumps:0):id==="achievement_wall_jump_200"?(target=200,current=c?c.wallJumps:0):id==="achievement_ice_shatter_5"?(target=5,current=c?c.iceShatters:0):id==="achievement_ice_carry_10"?(target=10,current=c?c.iceCarry:0):id==="achievement_no_death_10"?(target=10,current=c?c.noDeathLevels:0):id==="achievement_no_death_25"?(target=25,current=c?c.streak:0):id==="achievement_chal_10"?(target=10,current=c?c.challenges:0):id==="achievement_chal_50"?(target=50,current=c?c.challenges:0):id==="achievement_chal_150"?(target=150,current=c?c.challenges:0):id==="achievement_daily_5"?(target=5,current=c?c.dailyRuns:0):id==="achievement_vault_10"?(target=10,current=c?c.vaults:0):id==="achievement_all_music"?(target=10,current=c?c.musicWorlds:0):id==="achievement_all_cutscenes"?(target=c?c.totalCutscenes:24,current=c?c.cutscenes:0):id==="achievement_infinite_10"?(target=10,current=c?c.bestInf:0):id==="achievement_infinite_25"?(target=25,current=c?c.bestInf:0):id==="achievement_infinite_50"?(target=50,current=c?c.bestInf:0):id==="achievement_infinite_75"?(target=75,current=c?c.bestInf:0):id==="achievement_infinite_100"?(target=100,current=c?c.bestInf:0):id==="achievement_score_100k"?(target=1e5,current=c?c.score:0):id==="achievement_score_500k"?(target=5e5,current=c?c.score:0):id==="achievement_score_1m"?(target=1e6,current=c?c.score:0):id==="achievement_score_2m"?(target=2e6,current=c?c.score:0):id==="achievement_score_5m"&&(target=5e6,current=c?c.score:0),unlocked?current=target:current=Math.min(target,Math.max(0,Math.floor(current||0))),{current,target,unlocked}}function formatUnlockDate(ts,ru){const n=Number(ts);if(!(n>0))return"";try{const ms=n<1e12?n*1e3:n;return new Date(ms).toLocaleDateString(ru?"ru-RU":"en-GB")}catch{return""}}function ensureSharedCSS(){if(document.getElementById("bbAchSharedCSS"))return;const style=document.createElement("style");style.id="bbAchSharedCSS",style.textContent=`
      @keyframes slideIn {
        from { transform: translateX(450px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(450px); opacity: 0; }
      }
      .bb-ach-summary-box {
        padding: 12px 14px;
        margin-bottom: 10px;
        background: rgba(6, 12, 32, 0.9);
        border: 1px solid rgba(0, 255, 255, 0.24);
        border-radius: 6px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .bb-ach-summary-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .bb-ach-summary-nums {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-family: var(--bbFontDisplay);
        font-size: calc(13px * var(--bbText, 1));
        color: #fff;
      }
      .bb-ach-summary-pct {
        font-family: var(--bbFontMono);
        font-size: calc(11px * var(--bbText, 1));
        color: #0ff;
      }
      .bb-ach-summary {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }
      .bb-ach-rchip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border: 1px solid rgba(255,255,255,0.2);
        border-radius: 4px;
        background: rgba(12,14,30,0.85);
        font-family: var(--bbFontMono);
        font-size: calc(10px * var(--bbText, 1));
        letter-spacing: 0.4px;
      }
      .bb-ach-rchip b { font-weight: normal; color: #fff; }
      .bb-ach-summary-note {
        display: flex;
        align-items: center;
        gap: 7px;
        font-family: var(--bbFontMono);
        font-size: calc(10px * var(--bbText, 1));
        color: #8ab4d8;
        line-height: 1.4;
      }
      .bb-ach-summary-track {
        height: 6px;
        border-radius: 4px;
        background: rgba(0, 255, 255, 0.12);
        overflow: hidden;
      }
      .bb-ach-summary-fill {
        height: 100%;
        background: linear-gradient(90deg, #00c8ff, #ffd700);
        transition: width 0.25s ease;
      }
      .bb-ach-filters {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-bottom: 12px;
        padding: 10px 12px;
        background: rgba(6, 10, 26, 0.78);
        border: 1px solid rgba(0, 255, 255, 0.18);
        border-radius: 6px;
      }
      .bb-ach-frow {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      .bb-ach-subfilters {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 6px;
        border-top: 1px solid rgba(0, 255, 255, 0.12);
      }
      .bb-ach-flbl {
        font-family: var(--bbFontMono);
        font-size: calc(9px * var(--bbText, 1));
        color: #6a8aa8;
        min-width: 68px;
        text-transform: uppercase;
        letter-spacing: 1px;
      }
      .bb-ach-fbtn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 9px;
        border-radius: 4px;
        font-family: var(--bbFontMono);
        font-size: calc(10px * var(--bbText, 1));
        color: #8ba6c4;
        background: rgba(14, 20, 42, 0.7);
        border: 1px solid rgba(100, 140, 185, 0.28);
        cursor: pointer;
        transition: background-color 0.16s, border-color 0.16s, color 0.16s, transform 0.12s;
      }
      .bb-ach-fbtn:hover {
        color: #fff;
        border-color: rgba(0, 255, 255, 0.6);
        background: rgba(0, 255, 255, 0.1);
      }
      .bb-ach-fbtn.on {
        color: #0ff;
        border-color: #0ff;
        background: rgba(0, 255, 255, 0.16);
      }
      .bb-ach-fbtn[data-ach-rank="bronze"].on { color: #e29d56; border-color: #cd8038; background: rgba(205,128,56,0.2); }
      .bb-ach-fbtn[data-ach-rank="silver"].on { color: #eef5fc; border-color: #c8d6e5; background: rgba(200,214,229,0.18); }
      .bb-ach-fbtn[data-ach-rank="gold"].on   { color: #ffe45e; border-color: #ffd700; background: rgba(255,215,0,0.2); }
      .bb-ach-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(248px, 1fr));
        gap: 10px;
      }
      .bb-ach-card {
        display: flex;
        align-items: flex-start;
        gap: 11px;
        padding: 10px 12px;
        border-radius: 6px;
        background: rgba(10, 12, 30, 0.85);
        border: 1px solid rgba(90, 120, 155, 0.28);
        border-left-width: 3px;
        transition: background-color 0.18s, border-color 0.18s, transform 0.16s, opacity 0.16s;
      }
      .bb-ach-card:hover { transform: translateY(-1px); }
      .bb-ach-card.lock { opacity: 0.62; }
      .bb-ach-card.rank-bronze { border-left-color: #cd8038; }
      .bb-ach-card.rank-silver { border-left-color: #c8d6e5; }
      .bb-ach-card.rank-gold   { border-left-color: #ffd700; }
      .bb-ach-card.unlocked.rank-bronze { border-color: rgba(205,128,56,0.58); background: rgba(205,128,56,0.09); }
      .bb-ach-card.unlocked.rank-silver { border-color: rgba(200,214,229,0.58); background: rgba(200,214,229,0.09); }
      .bb-ach-card.unlocked.rank-gold   { border-color: rgba(255,215,0,0.65);   background: rgba(255,215,0,0.10); }
      .bb-ach-icbox {
        position: relative;
        width: 46px;
        height: 46px;
        flex: 0 0 46px;
        border-radius: 5px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #080b1d;
        border: 1px solid rgba(255,255,255,0.12);
      }
      .bb-ach-lock-corner {
        position: absolute;
        right: -4px;
        bottom: -4px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #0a1024;
        border: 1px solid rgba(130,165,200,0.45);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .bb-ach-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 6px;
        align-items: center;
      }
      .bb-ach-badge {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 5px;
        border-radius: 3px;
        font-family: var(--bbFontMono);
        font-size: calc(8.5px * var(--bbText, 1));
        border: 1px solid rgba(255,255,255,0.18);
        letter-spacing: 0.4px;
        text-transform: uppercase;
      }
      .bb-ach-badge.prog {
        margin-left: auto;
        color: #9dd4ff;
        border-color: rgba(0, 220, 255, 0.28);
        background: rgba(0, 180, 255, 0.08);
        text-transform: none;
      }
      .bb-ach-card.unlocked .bb-ach-badge.prog {
        color: #5efca6;
        border-color: rgba(46, 255, 138, 0.35);
        background: rgba(46, 255, 138, 0.1);
      }
      .bb-ach-nm {
        font-family: var(--bbFontDisplay);
        font-size: calc(8.5px * var(--bbText, 1));
        color: #fff;
        line-height: 1.4;
      }
      .bb-ach-card.lock .bb-ach-nm { color: #90a4bc; }
      .bb-ach-ds {
        font-family: var(--bbFontMono);
        font-size: calc(10px * var(--bbText, 1));
        color: #96b0c9;
        margin-top: 4px;
        line-height: 1.4;
      }
      .bb-ach-prog {
        margin-top: 7px;
      }
      .bb-ach-prog-track {
        height: 4px;
        border-radius: 3px;
        background: rgba(255, 255, 255, 0.1);
        overflow: hidden;
      }
      .bb-ach-prog-fill {
        height: 100%;
        background: rgba(0, 220, 255, 0.72);
        transition: width 0.2s ease;
      }
      .bb-ach-card.unlocked.rank-bronze .bb-ach-prog-fill { background: #cd8038; }
      .bb-ach-card.unlocked.rank-silver .bb-ach-prog-fill { background: #c8d6e5; }
      .bb-ach-card.unlocked.rank-gold   .bb-ach-prog-fill { background: #ffd700; }
      .bb-ach-empty {
        padding: 22px;
        text-align: center;
        font-family: var(--bbFontMono);
        font-size: calc(11px * var(--bbText, 1));
        color: #6a8aa8;
        border: 1px dashed rgba(0,255,255,0.22);
        border-radius: 6px;
      }
      .bb-ach-note {
        padding: 8px 10px;
        margin-bottom: 10px;
        border-radius: 5px;
        font-family: var(--bbFontMono);
        font-size: calc(10px * var(--bbText, 1));
        color: #a8c4e0;
        background: rgba(0, 180, 255, 0.08);
        border: 1px solid rgba(0, 210, 255, 0.28);
      }
      @media (prefers-reduced-motion: reduce) {
        .bb-ach-card, .bb-ach-fbtn, .bb-ach-summary-fill, .bb-ach-prog-fill { transition: none !important; transform: none !important; }
      }
    `,document.head.appendChild(style)}function svgIc(name,size,col){return window.BBIcons&&window.BBIcons.svg?window.BBIcons.svg(name,size||12,col?{color:col}:void 0):""}function buildFilterBarHtml(state,unlockedSet,opts){ensureSharedCSS();const ru=isRu(),st=state||{},status=st.status||"all",rank=st.rank||"all",category=st.category||"all",rs=rankStats(unlockedSet),cs=categoryStats(unlockedSet),hideStatus=!!(opts&&opts.hideStatus),exactKnown=!(opts&&opts.exactKnown===!1),totalCount=ACHIEVEMENTS.length,unlockedCount=exactKnown?unlockedSet&&typeof unlockedSet.size=="number"?unlockedSet.size:0:Number(opts&&opts.unlockedCount)||0,pct=totalCount>0?Math.min(100,Math.round(unlockedCount/totalCount*100)):0,noteText=opts&&opts.note?String(opts.note):ru?"Сохраняется локально и синхронизируется с профилем Pixset Studio.":"Tracked locally and synced with your Pixset Studio profile.";let html='<div class="bb-ach-summary-box">';html+='<div class="bb-ach-summary-top">',html+='<div class="bb-ach-summary-nums">'+svgIc("trophy",17,"#ffd700")+"<span>"+unlockedCount+" / "+totalCount+'</span><span class="bb-ach-summary-pct">('+pct+"%)</span></div>",html+='<div class="bb-ach-summary">';for(const r of RANKS){const pair=rs[r.id],txt=exactKnown?pair.got+" / "+pair.total:"— / "+pair.total;html+='<span class="bb-ach-rchip" style="border-color:'+r.border+";background:"+r.bg+'">'+svgIc("medal",12,r.color)+'<span style="color:'+r.color+'">'+esc(rankLabel(r.id,ru))+"</span><b>"+txt+"</b></span>"}html+="</div></div>",html+='<div class="bb-ach-summary-note">'+svgIc(opts&&opts.remoteData?"server":"save",13,"#58c4ff")+"<span>"+esc(noteText)+"</span></div>",html+='<div class="bb-ach-summary-track" aria-hidden="true"><div class="bb-ach-summary-fill" style="width:'+pct+'%"></div></div>',html+="</div>",html+='<div class="bb-ach-filters">',html+='<div class="bb-ach-frow"><span class="bb-ach-flbl">'+esc(tt("achCategory",ru?"Категория":"Category"))+"</span>";const allTag=exactKnown?" ("+unlockedCount+"/"+totalCount+")":" ("+totalCount+")";html+='<button type="button" class="bb-ach-fbtn'+(category==="all"?" on":"")+'" data-ach-cat="all">'+svgIc("sparkles",11)+esc(tt("achAll",ru?"Все":"All")+allTag)+"</button>";for(const c of CATEGORIES){const cPair=cs[c.id]||{got:0,total:0},cTag=exactKnown?" ("+cPair.got+"/"+cPair.total+")":" ("+cPair.total+")";html+='<button type="button" class="bb-ach-fbtn'+(category===c.id?" on":"")+'" data-ach-cat="'+c.id+'">'+svgIc(c.icon,11)+esc(catLabel(c.id,ru)+cTag)+"</button>"}if(html+="</div>",html+='<div class="bb-ach-subfilters">',!hideStatus){html+='<div class="bb-ach-frow"><span class="bb-ach-flbl">'+esc(tt("achStatus",ru?"Статус":"Status"))+"</span>";const statuses=[["all",tt("achAll",ru?"Все":"All"),"compass"],["unlocked",tt("achUnlocked",ru?"Открыто":"Unlocked"),"unlock"],["locked",tt("achLocked",ru?"Закрыто":"Locked"),"lock"]];for(const[id,lbl,icName]of statuses)html+='<button type="button" class="bb-ach-fbtn'+(status===id?" on":"")+'" data-ach-status="'+id+'">'+svgIc(icName,11)+esc(lbl)+"</button>";html+="</div>"}html+='<div class="bb-ach-frow"><span class="bb-ach-flbl">'+esc(tt("achRank",ru?"Ранг":"Rank"))+"</span>",html+='<button type="button" class="bb-ach-fbtn'+(rank==="all"?" on":"")+'" data-ach-rank="all">'+svgIc("trophy",11)+esc(tt("achAll",ru?"Все":"All"))+"</button>";for(const r of RANKS)html+='<button type="button" class="bb-ach-fbtn'+(rank===r.id?" on":"")+'" data-ach-rank="'+r.id+'">'+svgIc("medal",11,r.color)+esc(rankLabel(r.id,ru))+"</button>";return html+="</div></div></div>",html}function buildCardsHtml(items,unlockedSet,opts){ensureSharedCSS();const ru=isRu(),hasSet=unlockedSet&&typeof unlockedSet.has=="function",hideSecretDesc=!(opts&&opts.revealSecrets),timesMap=opts&&opts.achTimes&&typeof opts.achTimes=="object"?opts.achTimes:achTimes,ctx=_buildProgressContext(opts&&opts.remoteData?opts.remoteData:null),list=items||[];if(!list.length)return'<div class="bb-ach-empty">'+esc(tt("achEmptyFilter",ru?"Нет достижений по выбранным фильтрам":"No achievements match the selected filters"))+"</div>";let h='<div class="bb-ach-grid">';for(const a of list){const got=hasSet?unlockedSet.has(a.id):!1,rId=getRank(a),rMeta=RANK_MAP[rId]||RANK_MAP.bronze,cId=getCategory(a),cMeta=CAT_MAP[cId]||CATEGORIES[0],nameRaw=tt(a.id,ru?a.nameRu:a.name),descRaw=tt(a.id+"_desc",ru?a.descRu:a.desc),secretHidden=!got&&a.secret&&hideSecretDesc,nm=secretHidden?tt("achSecretName","???"):nameRaw,ds=secretHidden?tt("achSecretDesc",ru?"Секретное достижение":"Secret achievement"):descRaw,iconHtml=window.BBIcons&&window.BBIcons.achIcon?window.BBIcons.achIcon(a.id,34,{locked:!got}):svgIc(a.icon||"trophy",24,got?rMeta.color:"#4a607a"),lockCorner=got?"":'<span class="bb-ach-lock-corner" aria-hidden="true">'+svgIc("lock",10,"#8ba6c4")+"</span>",checkHtml=got?'<span style="flex:0 0 auto;margin-left:auto">'+svgIc("check",15,"#2eff8a")+"</span>":"",pr=getProgress(a,unlockedSet,ctx),pct=pr.target>0?Math.min(100,Math.round(pr.current/pr.target*100)):got?100:0,dateStr=got?formatUnlockDate(timesMap&&timesMap[a.id],ru):"",rightMetaText=got?dateStr||tt("achUnlocked",ru?"Открыто":"Unlocked"):secretHidden?"0 / 1":pr.current+" / "+pr.target;h+='<div class="bb-ach-card rank-'+rId+(got?" unlocked":" lock")+'"><div class="bb-ach-icbox">'+iconHtml+lockCorner+'</div><div style="flex:1;min-width:0"><div style="display:flex;align-items:flex-start;gap:6px"><div class="bb-ach-nm">'+esc(nm)+"</div>"+checkHtml+'</div><div class="bb-ach-ds">'+esc(ds)+'</div><div class="bb-ach-meta"><span class="bb-ach-badge" style="color:'+rMeta.color+";border-color:"+rMeta.border+";background:"+rMeta.bg+'">'+svgIc("medal",9,rMeta.color)+esc(rankLabel(rId,ru))+'</span><span class="bb-ach-badge" style="color:#8fd3ff;border-color:rgba(100,190,255,0.32)">'+svgIc(cMeta.icon,9,"#8fd3ff")+esc(catLabel(cId,ru))+'</span><span class="bb-ach-badge" style="color:#9aaec4;border-color:rgba(154,174,196,0.22)">'+esc(a.rarity)+'%</span><span class="bb-ach-badge prog">'+svgIc(got?"check":"target",9,got?"#5efca6":"#9dd4ff")+esc(rightMetaText)+'</span></div><div class="bb-ach-prog"><div class="bb-ach-prog-track" aria-hidden="true"><div class="bb-ach-prog-fill" style="width:'+pct+'%"></div></div></div></div></div>'}return h+"</div>"}function bindFilterBar(container,state,onChange){!container||!state||typeof onChange!="function"||(container.querySelectorAll("[data-ach-status]").forEach(btn=>{btn.onclick=()=>{state.status=btn.getAttribute("data-ach-status")||"all",onChange()}}),container.querySelectorAll("[data-ach-rank]").forEach(btn=>{btn.onclick=()=>{state.rank=btn.getAttribute("data-ach-rank")||"all",onChange()}}),container.querySelectorAll("[data-ach-cat]").forEach(btn=>{btn.onclick=()=>{state.category=btn.getAttribute("data-ach-cat")||"all",onChange()}}))}let unlockedAchievements=[],achTimes={};const menuFilter={status:"all",rank:"all",category:"all"};let stats={coins:0,blasterKills:0,stompKills:0,perfectLevels:0,noDeathStreak:0,deaths:0,musicWorlds:[],cutscenes:[],uniqueShards:[],perfectLevelIds:[],noDeathLevels:[],uniqueVaults:[],dailyDates:[]};function loadAchievements(){try{const saved=localStorage.getItem("bbAchievements"),parsed=saved?JSON.parse(saved):null;Array.isArray(parsed)?unlockedAchievements=parsed:parsed!=null&&console.warn("bbAchievements has an unexpected shape — starting with none unlocked.")}catch(e){console.error("Failed to load achievements:",e)}try{const savedTimes=localStorage.getItem("bbAchTimes"),parsedTimes=savedTimes?JSON.parse(savedTimes):null;parsedTimes&&typeof parsedTimes=="object"&&!Array.isArray(parsedTimes)?achTimes=parsedTimes:achTimes={}}catch{achTimes={}}try{const s=localStorage.getItem("bbAchStats"),parsed=s?JSON.parse(s):null;parsed&&typeof parsed=="object"&&!Array.isArray(parsed)?stats=Object.assign(stats,parsed):parsed!=null&&console.warn("bbAchStats has an unexpected shape — starting from zero.")}catch(e){console.error("Failed to load achievement stats:",e)}["musicWorlds","cutscenes","uniqueShards","perfectLevelIds","noDeathLevels","uniqueVaults","dailyDates"].forEach(k=>{stats[k]=_uniqueArray(stats[k])})}function saveAchievements(){try{localStorage.setItem("bbAchievements",JSON.stringify(unlockedAchievements))}catch(e){console.error("Failed to save achievements:",e)}try{localStorage.setItem("bbAchTimes",JSON.stringify(achTimes))}catch{}}function saveStats(){try{localStorage.setItem("bbAchStats",JSON.stringify(stats))}catch{}}function addStat(key,delta){return typeof stats[key]!="number"&&(stats[key]=0),stats[key]+=delta||0,delta&&saveStats(),stats[key]}function setStat(key,value){return stats[key]=value,saveStats(),value}function addToSet(key,value){return Array.isArray(stats[key])||(stats[key]=[]),stats[key].includes(value)||(stats[key].push(value),saveStats()),stats[key].length}function getStat(key){return stats[key]}function isUnlocked(id){return unlockedAchievements.includes(id)}function unlockAchievement(id){if(isUnlocked(id))return!1;const achievement=ACHIEVEMENTS.find(a=>a.id===id);if(!achievement)return!1;if(unlockedAchievements.push(id),achTimes[id]||(achTimes[id]=Date.now()),saveAchievements(),showAchievementNotification(achievement),window.Notify&&typeof window.Notify.event=="function"){const ru=isRu(),name=tt(achievement.id,ru?achievement.nameRu:achievement.name),desc=tt(achievement.id+"_desc",ru?achievement.descRu:achievement.desc);window.Notify.event("achievement",{name,desc,rank:getRank(achievement),silentToast:!0})}return typeof window.bbSyncCornerChrome=="function"&&window.bbSyncCornerChrome(),console.log(`[Achievements] Unlocked: ${achievement.name}`),!0}function showAchievementNotification(achievement){ensureSharedCSS();const ru=isRu(),rMeta=RANK_MAP[getRank(achievement)]||RANK_MAP.bronze,name=tt(achievement.id,ru?achievement.nameRu:achievement.name),desc=tt(achievement.id+"_desc",ru?achievement.descRu:achievement.desc),unlockText=tt("achievementUnlocked","ACHIEVEMENT UNLOCKED!");let stack=document.getElementById("bbAchToastStack");stack||(stack=document.createElement("div"),stack.id="bbAchToastStack",stack.style.cssText="position:fixed;top:12px;right:12px;display:flex;flex-direction:column;gap:8px;z-index:10000;pointer-events:none;max-width:calc(100vw - 24px);width:min(360px,calc(100vw - 24px));",document.body.appendChild(stack));const maxVis=window.innerWidth<=640?2:3;for(;stack.childElementCount>=maxVis;)stack.firstElementChild.remove();const notification=document.createElement("div");notification.style.cssText=`
      background: rgba(6, 8, 22, 0.96);
      border: 2px solid ${rMeta.color};
      border-radius: 6px;
      padding: 10px 12px;
      width: 100%;
      box-sizing: border-box;
      font-family: var(--bbFontDisplay);
      box-shadow: 0 0 22px ${rMeta.bg};
      animation: slideIn 0.4s cubic-bezier(0.22, 1, 0.36, 1);
    `;const svgTrophy=svgIc("trophy",13,rMeta.color),svgAch=window.BBIcons&&window.BBIcons.achIcon?window.BBIcons.achIcon(achievement.id,34):svgIc(achievement.icon||"trophy",28,rMeta.color);notification.innerHTML=`
      <div style="color: ${rMeta.color}; font-size: 9px; margin-bottom: 6px; display: flex; align-items: center; gap: 7px;">${svgTrophy}<span>${esc(unlockText)}</span></div>
      <div style="display: flex; align-items: center; gap: 10px;">
        <div style="display: flex; align-items: center; justify-content: center; width: 42px; height: 42px; border: 1px solid ${rMeta.border}; border-radius: 6px; background: #141226; flex-shrink: 0;">${svgAch}</div>
        <div style="flex: 1; min-width: 0;">
          <div style="color: #fff; font-size: 10px; line-height: 1.3; margin-bottom: 3px; overflow-wrap: break-word;">${esc(name)}</div>
          <div style="color: #b4c8dc; font-size: 11px; font-family: var(--bbFontMono); line-height: 1.3;">${esc(desc)}</div>
          <div style="color: ${rMeta.color}; font-size: 10px; font-family: var(--bbFontMono); margin-top: 3px;">${esc(rankLabel(rMeta.id,ru))} · ${esc(achievement.rarity)}%</div>
        </div>
      </div>
    `,stack.appendChild(notification),window.SFX&&window.SFX.achievement?window.SFX.achievement():window.SFX&&window.SFX.powerup&&window.SFX.powerup(),setTimeout(()=>{notification.style.animation="slideOut 0.35s ease-in forwards",setTimeout(()=>{notification.remove(),stack&&stack.childElementCount===0&&stack.remove()},380)},4200)}let achievementsOverlay;function createAchievementsMenu(){ensureSharedCSS(),achievementsOverlay=document.createElement("div"),achievementsOverlay.id="achievementsOverlay",achievementsOverlay.style.cssText=`
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      padding: 12px;
      box-sizing: border-box;
      background: rgba(4, 4, 15, 0.98);
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: safe center;
      z-index: 4000;
      overflow: hidden;
    `;const container=document.createElement("div");container.style.cssText=`
      max-width: min(1060px, calc(96vw / var(--bbUI, 1)));
      width: 100%;
      max-height: calc(90dvh / var(--bbUI, 1));
      box-sizing: border-box;
      background: rgba(10, 10, 32, 0.96);
      padding: 18px 22px;
      border: 2px solid #ffd700;
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    `;const title=tt("achTitle","ACHIEVEMENTS"),unlockedText=tt("achUnlockedCount","Unlocked"),titleTrophy=svgIc("trophy",20,"#ffd700");container.innerHTML=`
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
        <h2 style="color: #ffd700; font-family: var(--bbFontDisplay); font-size: calc(16px * var(--bbText, 1)); display: flex; align-items: center; gap: 10px;">${titleTrophy}<span>${esc(title)}</span></h2>
        <div id="achievementsCount" style="color: #ffd700; font-family: var(--bbFontMono); font-size: calc(12px * var(--bbText, 1));">${unlockedAchievements.length} / ${ACHIEVEMENTS.length} ${esc(unlockedText)}</div>
      </div>
      <div id="achievementsFilters"></div>
      <div id="achievementsList" style="flex: 1; overflow-y: auto; padding-right: 8px;"></div>
      <div style="display: flex; justify-content: center; margin-top: 16px; padding-top: 12px; border-top: 1px solid #ffd70044;">
        <button id="closeAchievementsBtn" data-i18n="close" style="padding: 11px 24px; font-family: var(--bbFontDisplay); font-size: calc(10px * var(--bbText, 1)); background: #0a0a20; color: #ffd700; border: 2px solid #ffd700; border-radius: 4px; cursor: pointer; transition: background-color 0.2s;">CLOSE</button>
      </div>
    `,achievementsOverlay.appendChild(container),document.body.appendChild(achievementsOverlay),renderAchievementsMenu(),document.getElementById("closeAchievementsBtn").onclick=hideAchievementsMenu,typeof window.applyI18nDOM=="function"&&window.applyI18nDOM()}function renderAchievementsMenu(){const filterHost=document.getElementById("achievementsFilters"),list=document.getElementById("achievementsList"),countEl=document.getElementById("achievementsCount"),set=new Set(unlockedAchievements);if(countEl&&(countEl.textContent=set.size+" / "+ACHIEVEMENTS.length+" "+tt("achUnlockedCount","Unlocked")),filterHost&&(filterHost.innerHTML=buildFilterBarHtml(menuFilter,set),bindFilterBar(filterHost,menuFilter,renderAchievementsMenu)),list){const items=filterList(ACHIEVEMENTS,menuFilter,set);list.innerHTML=buildCardsHtml(items,set)}}function showAchievementsMenu(){achievementsOverlay?renderAchievementsMenu():createAchievementsMenu(),achievementsOverlay.style.display="flex"}function hideAchievementsMenu(){achievementsOverlay&&(achievementsOverlay.style.display="none")}loadAchievements(),window.Achievements={unlock:unlockAchievement,isUnlocked,showMenu:showAchievementsMenu,hideMenu:hideAchievementsMenu,getAll:()=>ACHIEVEMENTS,getUnlocked:()=>unlockedAchievements,getUnlockTimes:()=>Object.assign({},achTimes),CATEGORIES,RANKS,getCategory,getRank,rankForRarity,rankLabel,catLabel,rankColor,rankStats,categoryStats,getProgress,countUniqueShards,countUniqueStars,countUniqueChallenges,countUniqueRainbow,countUniqueMusicWorlds,filterList,buildFilterBarHtml,buildCardsHtml,bindFilterBar,addStat,setStat,addToSet,getStat,reload:loadAchievements},console.log("[Achievements] Achievements system loaded")})();
