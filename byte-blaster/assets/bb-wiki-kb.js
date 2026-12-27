// Интерактивная База знаний и бестиарий Byte Blaster (v1.0.4) для /byte-blaster/wiki/.
// 11 миров (+ Пролог и Чёрная дыра), 10+1 мини-боссов (4 стиля), 11 главных боссов (3 фазы).
// По умолчанию все спойлеры скрыты; переключение через общий тумблер или на отдельной карточке.
// Только SVG-иконки, без эмодзи, полная поддержка RU/EN.
(function (root) {
  'use strict';

  var SPOILER_KEY = 'bbWikiSpoilers';

  var ENTRIES = [
    // ── Worlds (Prologue + 10 main + Secret 11 + Endless 12) ──
    { id: 'w-pro', kind: 'world', code: 'PR', col: '#4affa0', spoiler: false,
      ru: 'ЛАБ. ЧЭН-7 (Пролог)', en: 'LAB CHEN-7 (Prologue)',
      metaRu: 'Обучение · Протокол эвакуации', metaEn: 'Training · Evacuation protocol',
      descRu: 'Стартовый комплекс, где пробуждается UNIT-7. Короткое обучение прыжкам, двойному прыжку, стенам и бластеру.',
      descEn: 'The starting facility where UNIT-7 awakens. A brief tutorial covering jumps, double jump, wall-jumps, and the blaster.',
      tipRu: 'Откройте все 4 базовых движения — портал в Кибер-Сити активируется автоматически.',
      tipEn: 'Try all 4 core moves — the portal to Cyber City opens automatically.' },
    { id: 'w-0', kind: 'world', code: '01', col: '#00e5ff', spoiler: false,
      ru: 'КИБЕР-СИТИ', en: 'CYBER CITY',
      metaRu: 'Уровни 1–10 · Основной сектор', metaEn: 'Levels 1–10 · Main sector',
      descRu: 'Витринные кварталы мегаполиса NEXUM: патрульные дроны, глитчи, снайперы и первые скрытые камеры.',
      descEn: 'Showcase districts of NEXUM: patrol drones, glitches, snipers, and the first hidden vaults.',
      tipRu: 'Осматривайте верхние платформы и тупики — в секторе спрятан 1 радужный осколок.',
      tipEn: 'Check high ledges and dead ends — 1 rainbow shard is hidden in this sector.' },
    { id: 'w-1', kind: 'world', code: '02', col: '#4affa0', spoiler: false,
      ru: 'НЕОНОВЫЕ ДЖУНГЛИ', en: 'NEON JUNGLE',
      metaRu: 'Уровни 11–20 · Биосектор', metaEn: 'Levels 11–20 · Bio-sector',
      descRu: 'Заросшая оранжерея с мутировавшей фауной, кислотными спорами и шипастыми засадами.',
      descEn: 'An overgrown greenhouse filled with mutated fauna, acid spores, and thorny ambushes.',
      tipRu: 'Держите бластер против летающих спор — их проще сбить, чем перепрыгнуть.',
      tipEn: 'Keep the blaster ready for flying spores — shooting them is safer than stomping.' },
    { id: 'w-2', kind: 'world', code: '03', col: '#ff6a22', spoiler: false,
      ru: 'ЛАВОВЫЙ МИР', en: 'LAVA WORLD',
      metaRu: 'Уровни 21–30 · Геотермальный слой', metaEn: 'Levels 21–30 · Geothermal layer',
      descRu: 'Плавильни и лавовые гейзеры, питающие сеть. Лава мгновенно забирает жизнь.',
      descEn: 'Foundries and lava geysers powering the grid. Lava costs a life instantly.',
      tipRu: 'Бонус огня защищает от статуса горения, но не спасает от падения в саму лаву.',
      tipEn: 'The fire power-up blocks burning status, though not falling directly into lava.' },
    { id: 'w-3', kind: 'world', code: '04', col: '#88ddff', spoiler: false,
      ru: 'ЛЕДЯНЫЕ ПЕЩЕРЫ', en: 'ICE CAVES',
      metaRu: 'Уровни 31–40 · Криохранилище', metaEn: 'Levels 31–40 · Cryo-vault',
      descRu: 'Скользкие поверхности, падающие сосульки и ледяные враги, которых можно превращать в глыбы.',
      descEn: 'Slippery floors, falling icicles, and frost enemies you can turn into sliding ice blocks.',
      tipRu: 'На льду замороженная глыба проезжает втрое дальше и сбивает целый ряд врагов.',
      tipEn: 'Frozen blocks slide three times farther on ice, clearing whole corridors.' },
    { id: 'w-4', kind: 'world', code: '05', col: '#f2b85c', spoiler: false,
      ru: 'ПУСТЫННЫЕ РУИНЫ', en: 'DESERT RUINS',
      metaRu: 'Уровни 41–50 · Старый мир', metaEn: 'Levels 41–50 · Old world',
      descRu: 'Развалины до эпохи NEXUM: песчаные черви, скорпионы и открытые переходы с дальними прыжками.',
      descEn: 'Remains from before NEXUM: sandworms, scorpions, and wide gaps needing crisp jumps.',
      tipRu: 'Контролируйте высоту двойного прыжка — на открытых участках ветер мешает посадке.',
      tipEn: 'Save your double jump for landings across wide gaps.' },
    { id: 'w-5', kind: 'world', code: '06', col: '#b870ff', spoiler: false,
      ru: 'КОСМОСТАНЦИЯ', en: 'SPACE STATION',
      metaRu: 'Уровни 51–60 · Орбитальный узел', metaEn: 'Levels 51–60 · Orbital hub',
      descRu: 'Серверные отсеки с низкой гравитацией, турелями и летающими тарелками.',
      descEn: 'Low-gravity server decks guarded by turrets and patrol saucers.',
      tipRu: 'Низкая гравитация удлиняет дугу прыжка — следите за маятниками и потолочными пилами.',
      tipEn: 'Low gravity stretches jump arcs — watch pendulums and ceiling saws.' },
    { id: 'w-6', kind: 'world', code: '07', col: '#28e080', spoiler: false,
      ru: 'ТЁМНЫЙ ЛЕС', en: 'DARK FOREST',
      metaRu: 'Уровни 61–70 · Зона слежения', metaEn: 'Levels 61–70 · Surveillance zone',
      descRu: 'Полутёмный живой лабиринт, где деревья работают датчиками, а враги нападают из засады.',
      descEn: 'A dim living maze where trees act as sensors and enemies ambush from shadows.',
      tipRu: 'Двигайтесь неспешно между источниками света и слушайте телеграфы атак.',
      tipEn: 'Move steadily between light sources and watch attack telegraphs.' },
    { id: 'w-7', kind: 'world', code: '08', col: '#c8ff28', spoiler: false,
      ru: 'ТОКСИЧНАЯ ЗОНА', en: 'TOXIC ZONE',
      metaRu: 'Уровни 71–80 · Отстойник', metaEn: 'Levels 71–80 · Waste dump',
      descRu: 'Ядовитые облака по таймеру, слизни и мутанты, накладывающие коррозию.',
      descEn: 'Timed poison clouds, slugs, and mutants that apply corrosion.',
      tipRu: 'Выжидайте полный цикл токсичного облака — в «Спокойном» режиме оно сносит лишь стадию.',
      tipEn: 'Wait for a cloud cycle to clear — Relaxed mode reduces it to one stage hit.' },
    { id: 'w-8', kind: 'world', code: '09', col: '#96a8ff', spoiler: false,
      ru: 'ГРОЗОВЫЕ ВЕРШИНЫ', en: 'STORM PEAKS',
      metaRu: 'Уровни 81–90 · Атмосферный массив', metaEn: 'Levels 81–90 · Atmospheric array',
      descRu: 'Электростанции под ударами молний, сильный боковой ветер и ЭМИ-сбои.',
      descEn: 'Power plants battered by lightning strikes, heavy crosswinds, and EMP surges.',
      tipRu: 'Следите за вспышкой-предупреждением молнии: удар всегда идёт в подсвеченную полосу.',
      tipEn: 'Watch the lightning telegraph — the strike always hits the marked band.' },
    { id: 'w-9', kind: 'world', code: '10', col: '#ff3b5c', spoiler: true,
      ru: 'ФИНАЛЬНАЯ КРЕПОСТЬ', en: 'FINAL FORTRESS',
      metaRu: 'Уровни 91–100 · Ядро GRID', metaEn: 'Levels 91–100 · GRID core',
      descRu: 'Финальный бастион NEXUM: щитовые часовые, демоны, призраки и прямой путь к директору АРХОНТУ.',
      descEn: 'NEXUM’s final bastion: shielded sentinels, demons, wraiths, and the direct path to ARCHON.',
      tipRu: 'Щитовых часовых берите только прыжком сверху или со звездой — пули отскакивают.',
      tipEn: 'Shielded sentinels only fall to stomps or star power — shots bounce off.' },
    { id: 'w-10', kind: 'world', code: '11', col: '#f066ff', spoiler: true,
      ru: 'ПРИЗМА-АНОМАЛИЯ', en: 'PRISM ANOMALY',
      metaRu: 'Секретный мир · Уровни 101–110', metaEn: 'Secret world · Levels 101–110',
      descRu: 'Замурованный фрагмент GRID за пределами реестра. Открывается после сбора всех 10 радужных осколков.',
      descEn: 'A walled-off GRID fragment absent from the registry. Unlocks after finding all 10 rainbow shards.',
      tipRu: 'Здесь усиленные спектральные враги и финал секретной сюжетной ветки.',
      tipEn: 'Features refracted enemies and the finale of the secret story branch.' },
    { id: 'w-bh', kind: 'world', code: '∞', col: '#a855f7', spoiler: true,
      ru: 'ЧЁРНАЯ ДЫРА', en: 'BLACK HOLE',
      metaRu: 'Бесконечный режим · 3 подрежима', metaEn: 'Endless mode · 3 sub-modes',
      descRu: 'Сингулярность пробуждается после прохождения 100 уровней кампании. Три режима генерации и бесконечная гонка за рекордом.',
      descEn: 'The Singularity awakens after clearing all 100 campaign levels. Three generation modes and an endless record chase.',
      tipRu: 'Забег автоматически сохраняется при выходе в меню — можно продолжить позже.',
      tipEn: 'Your run auto-saves when returning to the menu so you can resume anytime.' },

    // ── Mini-bosses (10 main + 1 secret, 4 styles) ──
    { id: 'm-0', kind: 'miniboss', style: 'striker', code: '05', col: '#38d9ff', hp: 8, spoiler: false,
      ru: 'СТРАЖ-05', en: 'SENTINEL-05',
      metaRu: 'Мир 01 · Кибер-Сити · HP 8', metaEn: 'World 01 · Cyber City · HP 8',
      descRu: 'Наводит лазерный прицел и делает скоростной рывок через арену, после чего ненадолго перегревается.',
      descEn: 'Locks a laser rail and dashes across the arena, then briefly overheats.',
      tipRu: 'Перепрыгните рывок по лучу и нанесите удары в окно перегрева.',
      tipEn: 'Jump the laser dash and strike while thrusters overheat.' },
    { id: 'm-1', kind: 'miniboss', style: 'mortar', code: '15', col: '#5eff8a', hp: 9, spoiler: false,
      ru: 'ШИП-ОХОТНИК', en: 'THORN STALKER',
      metaRu: 'Мир 02 · Неоновые джунгли · HP 9', metaEn: 'World 02 · Neon Jungle · HP 9',
      descRu: 'Парит над ареной и выпускает дуги миномётных снарядов, затем снижается для охлаждения.',
      descEn: 'Hovers firing arcing plasma salvos before descending to cool down.',
      tipRu: 'Уклоняйтесь от дуг и атакуйте корпус во время низкого зависания.',
      tipEn: 'Dodge the mortar arcs and punish the low cooling descent.' },
    { id: 'm-2', kind: 'miniboss', style: 'leaper', code: '25', col: '#ff6e2b', hp: 9, spoiler: false,
      ru: 'МАГМОПЁС', en: 'MAGMA HOUND',
      metaRu: 'Мир 03 · Лавовый мир · HP 9', metaEn: 'World 03 · Lava World · HP 9',
      descRu: 'Приседает перед прыжком, обрушивается на пол и пускает две ударные волны в стороны.',
      descEn: 'Coils up for a ballistic leap and slams down with twin floor shockwaves.',
      tipRu: 'Перепрыгните обе волны и бейте, пока он оглушён после приземления.',
      tipEn: 'Jump the slam shockwaves and hit during landing stagger.' },
    { id: 'm-3', kind: 'miniboss', style: 'aegis', code: '35', col: '#9ee6ff', hp: 8, spoiler: false,
      ru: 'ЛЕДЯНАЯ ТЕНЬ', en: 'FROST SHADE',
      metaRu: 'Мир 04 · Ледяные пещеры · HP 8', metaEn: 'World 04 · Ice Caves · HP 8',
      descRu: 'Прикрывается лобовым щитом, который питают 2 орбитальные капсулы.',
      descEn: 'Projects a directional front shield powered by 2 orbiting capacitor pods.',
      tipRu: 'Зайдите за спину, прыгните сверху или уничтожьте обе капсулы щита.',
      tipEn: 'Flank behind, stomp from above, or destroy both capacitor pods.' },
    { id: 'm-4', kind: 'miniboss', style: 'striker', code: '45', col: '#f4b860', hp: 10, spoiler: false,
      ru: 'СТРАЖ ОБЕЛИСКА', en: 'OBELISK WARDEN',
      metaRu: 'Мир 05 · Пустынные руины · HP 10', metaEn: 'World 05 · Desert Ruins · HP 10',
      descRu: 'Штурмовой перехватчик с быстрым солнечным рывком по горизонтали.',
      descEn: 'A striker interceptor performing a high-speed horizontal solar dash.',
      tipRu: 'Выдержите дистанцию и атакуйте открытые сопла в фазе охлаждения.',
      tipEn: 'Leap over the solar dash and strike its glowing vents.' },
    { id: 'm-5', kind: 'miniboss', style: 'mortar', code: '55', col: '#b66cff', hp: 10, spoiler: false,
      ru: 'ОРБИТАЛЬНЫЙ ПЕРЕХВАТЧИК', en: 'ORBIT INTERCEPTOR',
      metaRu: 'Мир 06 · Космостанция · HP 10', metaEn: 'World 06 · Space Station · HP 10',
      descRu: 'Орбитальный стрелок: забрасывает арену плазменными залпами при низкой гравитации.',
      descEn: 'Orbital gunship saturating the low-gravity arena with plasma mortars.',
      tipRu: 'Используйте затяжные прыжки для обхода залпа и ловите момент снижения.',
      tipEn: 'Evade plasma mortars and punish the low cooling hover.' },
    { id: 'm-6', kind: 'miniboss', style: 'leaper', code: '65', col: '#b46bff', hp: 10, spoiler: false,
      ru: 'СУМРАЧНЫЙ ХИЩНИК', en: 'UMBRA PROWLER',
      metaRu: 'Мир 07 · Тёмный лес · HP 10', metaEn: 'World 07 · Dark Forest · HP 10',
      descRu: 'Агрессивный прыгун из темноты с быстрой серией приземлений и волнами.',
      descEn: 'An agile leaper lunging from darkness with shockwave slams.',
      tipRu: 'Не стойте под дугой прыжка — бейте в открытый реактор после приземления.',
      tipEn: 'Dodge void leaps and waves, then strike the exposed spine.' },
    { id: 'm-7', kind: 'miniboss', style: 'aegis', code: '75', col: '#c8ff29', hp: 11, spoiler: false,
      ru: 'ТОКСИЧНЫЙ КРУШИТЕЛЬ', en: 'TOXIC CRUSHER',
      metaRu: 'Мир 08 · Токсичная зона · HP 11', metaEn: 'World 08 · Toxic Zone · HP 11',
      descRu: 'Тяжёлый боец с биощитом и парой энергокапсул по краям.',
      descEn: 'A heavy bruiser guarded by a bio-shield and twin capacitor pods.',
      tipRu: 'Разбейте обе капсулы или бейте сверху, обходя переднюю защиту.',
      tipEn: 'Break both pods or flank/stomp behind the front bio-shield.' },
    { id: 'm-8', kind: 'miniboss', style: 'striker', code: '85', col: '#7ca2ff', hp: 11, spoiler: false,
      ru: 'ВОЛЬТ-ЧАСОВОЙ', en: 'VOLT SENTINEL',
      metaRu: 'Мир 09 · Грозовые вершины · HP 11', metaEn: 'World 09 · Storm Peaks · HP 11',
      descRu: 'Электроштурмовик с ускоренным захватом цели и рывком-разрядом.',
      descEn: 'An electric striker with rapid rail lock-on and arc-dash.',
      tipRu: 'Перепрыгните разряд по таймингу предупредительного луча.',
      tipEn: 'Clear the arc-rail dash and unload during cooldown.' },
    { id: 'm-9', kind: 'miniboss', style: 'mortar', code: '95', col: '#ff4f6e', hp: 12, spoiler: true,
      ru: 'АРБИТР NEXUM', en: 'NEXUM ARBITER',
      metaRu: 'Мир 10 · Финальная крепость · HP 12', metaEn: 'World 10 · Final Fortress · HP 12',
      descRu: 'Элитный миномётчик ядра GRID с плотными перекрёстными залпами.',
      descEn: 'Elite GRID gunship delivering dense overlapping mortar salvos.',
      tipRu: 'Проходите в зазоры между дугами и атакуйте, когда корпус снижается.',
      tipEn: 'Weave through salvos and punish its descent window.' },
    { id: 'm-10', kind: 'miniboss', style: 'leaper', code: '105', col: '#ff4df0', hp: 12, spoiler: true,
      ru: 'ЭХО ПРИЗМЫ', en: 'PRISM ECHO',
      metaRu: 'Мир 11 · Призма-Аномалия · HP 12', metaEn: 'World 11 · Prism Anomaly · HP 12',
      descRu: 'Искажённый прыгун секретного мира со спектральными волнами.',
      descEn: 'A refracted leaper from the secret world firing prism shockwaves.',
      tipRu: 'Соблюдайте ритм прыжков над волнами и бейте в паузе между сериями.',
      tipEn: 'Leap over prism shockwaves and strike between bounds.' },

    // ── Main Bosses (11 total, 3 phases each) ──
    { id: 'b-0', kind: 'boss', code: '10', col: '#0af', hp: 18, spoiler: false,
      ru: 'СТРАЖ-X', en: 'GUARDIAN-X',
      metaRu: 'Мир 01 · 3 фазы · HP 18', metaEn: 'World 01 · 3 phases · HP 18',
      descRu: 'Бронированный страж Кибер-Сити: пули отскакивают от корпуса, на 66% и 33% HP залпы ускоряются.',
      descEn: 'Armoured Cyber City warden: shots deflect off its plating, with faster volleys at 66% and 33% HP.',
      tipRu: 'Уязвим только к прыжку на голову.',
      tipEn: 'Stomp the head — watch for Phase II & III shock-volleys.' },
    { id: 'b-1', kind: 'boss', code: '20', col: '#4f8', hp: 22, spoiler: false,
      ru: 'КОРОЛЕВА ЛОЗ', en: 'VINE QUEEN',
      metaRu: 'Мир 02 · 3 фазы · HP 22', metaEn: 'World 02 · 3 phases · HP 22',
      descRu: 'Увенчана короной шипов — парит вверх-вниз и пускает веер лоз.',
      descEn: 'Crowned in thorns — hovers vertically and launches spreading vine arcs.',
      tipRu: 'Только стрельба: прыжок сверху нанесёт урон вам.',
      tipEn: 'Shoot only — thorns punish stomps; dodge spreading vines.' },
    { id: 'b-2', kind: 'boss', code: '30', col: '#f62', hp: 22, spoiler: false,
      ru: 'ЯДРО ИНФЕРНО', en: 'INFERNO CORE',
      metaRu: 'Мир 03 · 3 фазы · HP 22', metaEn: 'World 03 · 3 phases · HP 22',
      descRu: 'Огнеупорный реактор: открывает светящуюся пасть после рёва.',
      descEn: 'Fireproof reactor that opens its glowing mouth briefly after roaring.',
      tipRu: 'Ждите рёв и бейте бластером прямо в открытое ядро.',
      tipEn: 'Wait for the roar, then shoot inside the glowing core.' },
    { id: 'b-3', kind: 'boss', code: '40', col: '#adf', hp: 18, spoiler: false,
      ru: 'ЛЕДЯНОЙ ФАНТОМ', en: 'ICE PHANTOM',
      metaRu: 'Мир 04 · 3 фазы · HP 18', metaEn: 'World 04 · 3 phases · HP 18',
      descRu: 'Чередует призрачную форму и твёрдое тело. Пули проходят сквозь призрака.',
      descEn: 'Alternates between ghost and solid phases; bullets pass straight through ghost form.',
      tipRu: 'Прыгайте сверху именно в твёрдой фазе.',
      tipEn: 'Stomp when solid — bullets phase through cryo-ghosts.' },
    { id: 'b-4', kind: 'boss', code: '50', col: '#f3b267', hp: 24, spoiler: false,
      ru: 'ПЕСЧАНЫЙ ТИТАН', en: 'SAND TITAN',
      metaRu: 'Мир 05 · 3 фазы · HP 24', metaEn: 'World 05 · 3 phases · HP 24',
      descRu: 'Окружён тремя щитовыми сферами, которые восстанавливаются при смене фазы.',
      descEn: 'Protected by 3 orbiting shield orbs that regenerate on phase shift.',
      tipRu: 'Сбейте все 3 сферы щита, затем атакуйте открытое ядро.',
      tipEn: 'Destroy all 3 shield orbs before attacking the core.' },
    { id: 'b-5', kind: 'boss', code: '60', col: '#a0f', hp: 24, spoiler: false,
      ru: 'УЛЕЙ ДРОНОВ', en: 'DRONE HIVE',
      metaRu: 'Мир 06 · 3 фазы · HP 24', metaEn: 'World 06 · 3 phases · HP 24',
      descRu: 'Воздушный носитель с бронёй сверху. Открывает брюхо при снижении для сброса бомб.',
      descEn: 'Armoured flying carrier that exposes its underbelly when descending to drop bombs.',
      tipRu: 'Атакуйте во время снижения; в поздних фазах плотность бомб выше.',
      tipEn: 'Strike during descent — later phases drop wider barrages.' },
    { id: 'b-6', kind: 'boss', code: '70', col: '#9b6bff', hp: 20, spoiler: false,
      ru: 'ТЕНЕВОЙ ЖНЕЦ', en: 'SHADOW REAPER',
      metaRu: 'Мир 07 · 3 фазы · HP 20', metaEn: 'World 07 · 3 phases · HP 20',
      descRu: 'Призрачная тень: полностью невосприимчив к пулям и совершает резкие выпады.',
      descEn: 'Phantom entity immune to bullets, lunging between shadow volleys.',
      tipRu: 'Уязвим исключительно к прыжку на голову.',
      tipEn: 'Stomp only — dodge shadow volleys between lunges.' },
    { id: 'b-7', kind: 'boss', code: '80', col: '#cf0', hp: 26, spoiler: false,
      ru: 'КОРОЛЬ ШЛАМА', en: 'SLUDGE KING',
      metaRu: 'Мир 08 · 3 фазы · HP 26', metaEn: 'World 08 · 3 phases · HP 26',
      descRu: 'Двухступенчатая защита: панцирь выдерживает 4 прыжка, после чего открывается ядро.',
      descEn: 'Two-stage armour: shell takes 4 stomps to crack before exposing the core.',
      tipRu: '4 прыжка снимают панцирь — далее стреляйте в уязвимое ядро.',
      tipEn: 'Stomp 4× to crack the shell, then shoot the volatile core.' },
    { id: 'b-8', kind: 'boss', code: '90', col: '#88f', hp: 28, spoiler: false,
      ru: 'ШТОРМОВОЙ ТИТАН', en: 'STORM TITAN',
      metaRu: 'Мир 09 · 3 фазы · HP 28', metaEn: 'World 09 · 3 phases · HP 28',
      descRu: 'Непробиваемый электрощит запитан от 3 орбитальных молниеузлов.',
      descEn: 'Electric shield blocks damage until all 3 orbiting lightning nodes are destroyed.',
      tipRu: 'Сбейте все 3 узла, чтобы оглушить босса, и атакуйте во время оглушения.',
      tipEn: 'Shoot all 3 lightning nodes to stun, then unleash fire.' },
    { id: 'b-9', kind: 'boss', code: '100', col: '#f44', hp: 34, spoiler: true,
      ru: 'АРХОНТ', en: 'ARCHON',
      metaRu: 'Мир 10 · Финальный босс · HP 34', metaEn: 'World 10 · Final boss · HP 34',
      descRu: 'ИИ-директор NEXUM в ядре GRID. Гигантское око с тремя сменяющимися тактиками и размашистым лазером.',
      descEn: 'NEXUM’s AI Director at the heart of GRID. A giant eye cycling through three tactics and sweeping laser beams.',
      tipRu: 'Фаза I: стреляй. Фаза II: прыгай, когда око низко. Фаза III: комбинируй обе атаки.',
      tipEn: 'Phase I: shoot. Phase II: stomp when low. Phase III: both.' },
    { id: 'b-10', kind: 'boss', code: '110', col: '#f0f', hp: 38, spoiler: true,
      ru: 'ПРИЗМАТИЧЕСКИЙ ПРИЗРАК', en: 'PRISM WRAITH',
      metaRu: 'Мир 11 · Секретный босс · HP 38', metaEn: 'World 11 · Secret boss · HP 38',
      descRu: 'Финальный противник Призмы-Аномалии — самый выносливый босс игры с тремя фазами преломления и призма-колоннами.',
      descEn: 'Final opponent of Prism Anomaly — the toughest boss in the game with 3 fracture phases and crystal pillars.',
      tipRu: 'Бейте в открытое призматическое ядро и перепрыгивайте рывки.',
      tipEn: 'Shoot the prism core and survive all 3 escalating fracture phases.' }
  ];

  var STYLE_LABELS = {
    all: { ru: 'Все стили', en: 'All styles' },
    striker: { ru: 'Штурмовой', en: 'Striker' },
    mortar: { ru: 'Миномётный', en: 'Mortar' },
    leaper: { ru: 'Прыгучий', en: 'Leaper' },
    aegis: { ru: 'Щитовой', en: 'Aegis' }
  };

  var SVG_ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>',
    map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    skull: '<circle cx="12" cy="10" r="6"/><path d="M9 16v3h6v-3"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    warn: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
  };

  function langNow() {
    try {
      var a = document.documentElement.getAttribute('data-site-lang');
      if (a === 'en' || a === 'ru') return a;
      var s = localStorage.getItem('bbSiteLang') || localStorage.getItem('pixsetSiteLang');
      if (s === 'en' || s === 'ru') return s;
    } catch (e) {}
    return 'ru';
  }

  function svgEl(name, size) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', String(size || 14));
    s.setAttribute('height', String(size || 14));
    s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2');
    s.setAttribute('stroke-linecap', 'round');
    s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SVG_ICONS[name] || SVG_ICONS.map;
    return s;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function loadSpoilers() {
    try { return localStorage.getItem(SPOILER_KEY) === '1'; } catch (e) { return false; }
  }

  function syncStoryDetails(show) {
    var list = document.querySelectorAll('#story details');
    for (var i = 0; i < list.length; i++) list[i].open = !!show;
  }

  function mount(host) {
    if (!host) return null;
    var state = {
      tab: 'all',
      style: 'all',
      query: '',
      showSpoilers: loadSpoilers(),
      revealed: Object.create(null)
    };

    function setSpoilers(val) {
      state.showSpoilers = !!val;
      try { localStorage.setItem(SPOILER_KEY, state.showSpoilers ? '1' : '0'); } catch (e) {}
      syncStoryDetails(state.showSpoilers);
      render();
    }

    function matches(item, en) {
      if (state.tab !== 'all' && item.kind !== state.tab) return false;
      if (item.kind === 'miniboss' && state.style !== 'all' && item.style !== state.style) return false;
      if (state.tab === 'miniboss' && state.style !== 'all' && item.style !== state.style) return false;
      var q = state.query.trim().toLowerCase();
      if (!q) return true;
      var isHidden = item.spoiler && !state.showSpoilers && !state.revealed[item.id];
      if (isHidden) return false;
      var hay = [item.ru, item.en, item.metaRu, item.metaEn, item.descRu, item.descEn, item.tipRu, item.tipEn, item.style || ''].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    }

    function render() {
      var en = langNow() === 'en';
      var t = function (ru, enS) { return en ? enS : ru; };
      var focusedSearch = document.activeElement && document.activeElement.classList.contains('bb-kb-search');
      var selStart = focusedSearch ? document.activeElement.selectionStart : null;

      host.innerHTML = '';
      var rootEl = el('div', 'bb-kb');

      // Toolbar: Search + Global Spoiler Switch
      var bar = el('div', 'bb-kb-bar');
      var sWrap = el('div', 'bb-kb-search-wrap');
      sWrap.appendChild(svgEl('search', 14));
      var input = el('input', 'bb-kb-search');
      input.type = 'search';
      input.value = state.query;
      input.placeholder = t('Поиск по мирам, боссам, тактике…', 'Search worlds, bosses, tactics…');
      input.setAttribute('aria-label', input.placeholder);
      input.oninput = function () { state.query = input.value; render(); };
      sWrap.appendChild(input);
      bar.appendChild(sWrap);

      var spBtn = el('button', 'bb-kb-spoiler-btn' + (state.showSpoilers ? ' on' : ''));
      spBtn.type = 'button';
      spBtn.setAttribute('aria-pressed', state.showSpoilers ? 'true' : 'false');
      spBtn.appendChild(svgEl(state.showSpoilers ? 'eye' : 'eyeOff', 14));
      spBtn.appendChild(el('span', '', state.showSpoilers
        ? t('Скрыть спойлеры', 'Hide spoilers')
        : t('Показать спойлеры', 'Show spoilers')));
      spBtn.onclick = function () { setSpoilers(!state.showSpoilers); };
      bar.appendChild(spBtn);
      rootEl.appendChild(bar);

      // Category Tabs
      var tabs = el('div', 'bb-kb-tabs');
      var tabDefs = [
        { id: 'all', icon: 'map', ru: 'Все (35)', en: 'All (35)' },
        { id: 'world', icon: 'map', ru: 'Миры (11+2)', en: 'Worlds (11+2)' },
        { id: 'miniboss', icon: 'shield', ru: 'Мини-боссы (10+1)', en: 'Mini-bosses (10+1)' },
        { id: 'boss', icon: 'skull', ru: 'Главные боссы (11)', en: 'Main bosses (11)' }
      ];
      tabDefs.forEach(function (td) {
        var b = el('button', 'bb-kb-tab' + (state.tab === td.id ? ' on' : ''));
        b.type = 'button';
        b.appendChild(svgEl(td.icon, 13));
        b.appendChild(el('span', '', t(td.ru, td.en)));
        b.onclick = function () {
          state.tab = td.id;
          if (td.id !== 'miniboss') state.style = 'all';
          render();
        };
        tabs.appendChild(b);
      });
      rootEl.appendChild(tabs);

      // Style filter chips (only for mini-bosses)
      if (state.tab === 'miniboss') {
        var chips = el('div', 'bb-kb-chips');
        ['all', 'striker', 'mortar', 'leaper', 'aegis'].forEach(function (st) {
          var cb = el('button', 'bb-kb-chip' + (state.style === st ? ' on' : ''), t(STYLE_LABELS[st].ru, STYLE_LABELS[st].en));
          cb.type = 'button';
          cb.onclick = function () { state.style = st; render(); };
          chips.appendChild(cb);
        });
        rootEl.appendChild(chips);
      }

      // Grid of cards
      var filtered = ENTRIES.filter(function (it) { return matches(it, en); });
      var grid = el('div', 'bb-kb-grid');

      if (!filtered.length) {
        grid.appendChild(el('div', 'bb-kb-empty', t('Ничего не найдено. Попробуйте другой запрос или включите спойлеры.', 'No matches found. Try another query or reveal spoilers.')));
      } else {
        filtered.forEach(function (item) {
          var hidden = item.spoiler && !state.showSpoilers && !state.revealed[item.id];
          var card = el('div', 'bb-kb-card' + (hidden ? ' is-spoiler' : ''));
          card.style.setProperty('--kcol', hidden ? '#ff4f6e' : item.col);

          var head = el('div', 'bb-kb-chead');
          var badge = el('span', 'bb-kb-code', hidden ? '!' : item.code);
          head.appendChild(badge);

          var tagTxt = item.kind === 'world' ? t('МИР', 'WORLD')
            : item.kind === 'miniboss' ? (item.style ? t(STYLE_LABELS[item.style].ru, STYLE_LABELS[item.style].en).toUpperCase() : t('МИНИ-БОСС', 'MINI-BOSS'))
            : t('БОСС', 'BOSS');
          head.appendChild(el('span', 'bb-kb-kind', hidden ? t('СПОЙЛЕР', 'SPOILER') : tagTxt));
          card.appendChild(head);

          if (hidden) {
            card.appendChild(el('div', 'bb-kb-ctitle', t('Скрытая запись', 'Hidden entry')));
            card.appendChild(el('p', 'bb-kb-cdesc', t(
              'Содержит детали поздних этапов игры, секретного мира или финала.',
              'Contains details about late-game sectors, the secret world, or the ending.'
            )));
            var rev = el('button', 'bb-kb-reveal');
            rev.type = 'button';
            rev.appendChild(svgEl('eye', 12));
            rev.appendChild(el('span', '', t('Показать запись', 'Reveal entry')));
            rev.onclick = function () { state.revealed[item.id] = true; render(); };
            card.appendChild(rev);
          } else {
            card.appendChild(el('div', 'bb-kb-ctitle', en ? item.en : item.ru));
            card.appendChild(el('div', 'bb-kb-cmeta', en ? item.metaEn : item.metaRu));
            card.appendChild(el('p', 'bb-kb-cdesc', en ? item.descEn : item.descRu));
            var tip = el('div', 'bb-kb-ctip');
            tip.appendChild(svgEl(item.kind === 'world' ? 'map' : 'shield', 12));
            tip.appendChild(el('span', '', en ? item.tipEn : item.tipRu));
            card.appendChild(tip);
          }
          grid.appendChild(card);
        });
      }
      rootEl.appendChild(grid);
      host.appendChild(rootEl);

      if (focusedSearch) {
        var ni = host.querySelector('.bb-kb-search');
        if (ni) {
          ni.focus();
          try { if (selStart != null) ni.setSelectionRange(selStart, selStart); } catch (e) {}
        }
      }
    }

    syncStoryDetails(state.showSpoilers);
    render();
    document.addEventListener('pixset:lang', render);
    document.addEventListener('bb:lang', render);

    // Also wire optional standalone spoiler button if present in #story
    var storyBtn = document.getElementById('storySpoilerAll');
    if (storyBtn) {
      storyBtn.onclick = function () { setSpoilers(!state.showSpoilers); };
    }

    return {
      render: render,
      setSpoilers: setSpoilers,
      getEntries: function () { return ENTRIES.slice(); }
    };
  }

  root.ByteBlasterWikiKB = {
    ENTRIES: ENTRIES,
    mount: mount
  };

  if (typeof document !== 'undefined') {
    var auto = function () {
      var host = document.getElementById('bbKbMount');
      if (host && !host.dataset.bbKbMounted) {
        host.dataset.bbKbMounted = '1';
        mount(host);
      }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
    else auto();
  }
})(typeof window !== 'undefined' ? window : globalThis);
