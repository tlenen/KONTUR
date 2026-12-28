/**
 * KONTUR v8.4.0 PWA — Stage A (Stabilization, RBAC/DLP Perimeter & Restored Domain Logic)
 * Design System: Linear Graphite · Titanium Ice
 * Architecture: GitHub Pages Static Shell + Hardened GAS JSON Gateway + Native Android FLAG_SECURE Bridge
 */
(function () {
  'use strict';

  const CFG = Object.assign({
    API_URL: '',
    APP_VERSION: 'v8.4.0 PWA',
    SCHEMA_VERSION: '8.4',
    CACHE_TTL_MS: 1000 * 60 * 30,
    SESSION_TTL_MS: 1000 * 60 * 60 * 12,
    RPC_TIMEOUT_MS: 20000,
    MAX_DRAFT_KB: 3600,
    DLP_ENABLED: true,
    PRIVILEGED_CAPTURE_ROLES: ['admin', 'chief_auditor']
  }, window.KONTUR_CONFIG || {});

  const STORAGE_KEYS = {
    SESSION: 'kontur_v84_session',
    CACHE: 'kontur_v84_cache',
    DRAFT_AUDIT: 'kontur_v84_draft_audit',
    THEME: 'kontur_v84_theme',
    API_OVERRIDE: 'kontur_v83_api_url',
    SEC_LOG: 'kontur_v84_sec_log'
  };

  // ==================== SVG Icon Library (Lucide-style 1.75px) ====================
  const ICONS = {
    audit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>',
    sla: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    inventory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    assets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 12h4"/><path d="M14 12h4"/><path d="M8 6V4"/><path d="M16 6V4"/></svg>',
    lms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>'
  };

  // ==================== RBAC Matrix & DLP Policy (Block 3) ====================
  const ROLES = {
    admin: {
      code: 'admin',
      label: 'Системний адміністратор',
      tabs: ['audit', 'sla', 'dashboard', 'inventory', 'assets', 'lms', 'admin'],
      canReviewSla: true,
      canAttestLms: true,
      canManageSystem: true,
      allowScreenshot: true
    },
    chief_auditor: {
      code: 'chief_auditor',
      label: 'Головний ревізор',
      tabs: ['audit', 'sla', 'dashboard', 'inventory', 'assets', 'lms', 'admin'],
      canReviewSla: true,
      canAttestLms: true,
      canManageSystem: true,
      allowScreenshot: true
    },
    auditor: {
      code: 'auditor',
      label: 'Польовий ревізор',
      tabs: ['audit', 'sla', 'dashboard', 'inventory', 'assets', 'lms'],
      canReviewSla: true,
      canAttestLms: true,
      canManageSystem: false,
      allowScreenshot: false
    },
    store_manager: {
      code: 'store_manager',
      label: 'Керуючий ТТ',
      tabs: ['sla', 'dashboard', 'inventory', 'assets', 'lms'],
      canReviewSla: false,
      canAttestLms: false,
      canManageSystem: false,
      allowScreenshot: false
    },
    trainee: {
      code: 'trainee',
      label: 'Стажер / Касир',
      tabs: ['lms', 'sla'],
      canReviewSla: false,
      canAttestLms: false,
      canManageSystem: false,
      allowScreenshot: false
    }
  };

  function resolveRoleCode(user) {
    if (!user) return 'trainee';
    if (user.roleCode && ROLES[user.roleCode]) return user.roleCode;
    const raw = String(user.role || '').toLowerCase();
    if (raw.includes('адмін') || raw.includes('admin')) return 'admin';
    if (raw.includes('головний') || raw.includes('старший ревізор') || raw.includes('chief')) return 'chief_auditor';
    if (raw.includes('ревізор') || raw.includes('аудитор') || raw.includes('auditor')) return 'auditor';
    if (raw.includes('керуючий') || raw.includes('директор') || raw.includes('manager')) return 'store_manager';
    return 'trainee';
  }

  function getRoleMeta() {
    const code = resolveRoleCode(STATE.session && STATE.session.user);
    return ROLES[code] || ROLES.trainee;
  }

  // ==================== 25 Operational Audit Criteria (13 Risk Zones) ====================
  const AUDIT_CRITERIA = [
    { id: 'C01', zone: 'Фасад і вхід', title: 'Чистота фасаду, вивіски, графік роботи та вхідної групи', weight: 3, crit: false },
    { id: 'C02', zone: 'Каса та РРО', title: 'Своєчасне відкриття зміни РРО, фіскальний чек та розмінна монета', weight: 6, crit: true },
    { id: 'C03', zone: 'Каса та РРО', title: 'Відсутність зайвих готівкових коштів у касі / ліміт сейфа', weight: 6, crit: true },
    { id: 'C04', zone: 'Кавова зона', title: 'Чистота кавомашини, лічильник порцій звірений, наявність витратників', weight: 5, crit: false },
    { id: 'C05', zone: 'Очищена вода', title: 'Показники водоміра, чистота вузла розливу, актуальний графік заміни фільтрів', weight: 4, crit: false },
    { id: 'C06', zone: 'Розливне пиво', title: 'Чистота кранів, наявність пломб на кегах, температура в колд-румі (+2..+6°C)', weight: 6, crit: true },
    { id: 'C07', zone: 'Розливне пиво', title: 'Журнал промивки пивних ліній та відсутність прострочених кегів', weight: 5, crit: false },
    { id: 'C08', zone: 'Риба та снеки', title: 'Дотримання товарного сусідства, маркування строків придатності риби', weight: 5, crit: true },
    { id: 'C09', zone: 'Риба та снеки', title: 'Заповненість вітрини, відсутність обвітреного товару та сторонніх запахів', weight: 4, crit: false },
    { id: 'C10', zone: 'Ковбаси та сири', title: 'Температурний режим вітрини (+2..+6°C), коректні стікери фасування', weight: 5, crit: true },
    { id: 'C11', zone: 'Молочна група', title: 'Відсутність простроченої продукції (100% ротація FIFO)', weight: 6, crit: true },
    { id: 'C12', zone: 'Овочі та фрукти', title: 'Свіжість викладки, відсутність гнилі/браку, коректні цінники', weight: 4, crit: false },
    { id: 'C13', zone: 'Алкоголь та тютюн', title: 'Наявність акцизних марок, чинні ліцензії в куточку споживача', weight: 6, crit: true },
    { id: 'C14', zone: 'Алкоголь та тютюн', title: 'Контроль викладки та дотримання вікових обмежень продажу', weight: 3, crit: false },
    { id: 'C15', zone: 'Цінники та промо', title: 'Відповідність цінників на полиці цінам у касовій системі (100%)', weight: 5, crit: false },
    { id: 'C16', zone: 'Цінники та промо', title: 'Актуальність акційних цінників та POS-матеріалів', weight: 3, crit: false },
    { id: 'C17', zone: 'Торговий зал', title: 'Чистота підлоги, полиць, кошиків та відсутність захаращених проходів', weight: 3, crit: false },
    { id: 'C18', zone: 'Склад та підсобка', title: 'Порядок зберігання, товар на палетах/стелажах (не на підлозі)', weight: 3, crit: false },
    { id: 'C19', zone: 'Склад та підсобка', title: 'Виділена зона списань/браку та актуальний реєстр повернень', weight: 4, crit: false },
    { id: 'C20', zone: 'Холодильне обладнання', title: 'Справність ущільнювачів, відсутність льоду/підтікань, журнали температур', weight: 4, crit: false },
    { id: 'C21', zone: 'Персонал', title: 'Фірмовий одяг, бейдж, охайний вигляд, дійсні медичні книжки', weight: 3, crit: false },
    { id: 'C22', zone: 'Персонал', title: 'Дотримання стандартів сервісу та допродажів на касі', weight: 2, crit: false },
    { id: 'C23', zone: 'Безпека та ОЗ', title: 'Справність відеоспостереження, охоронної сигналізації та вогнегасника', weight: 3, crit: true },
    { id: 'C24', zone: 'Безпека та ОЗ', title: 'Наявність та справність нормативного інвентарю (ваги, сканери, ТЗД)', weight: 1, crit: false },
    { id: 'C25', zone: 'Документація', title: 'Наявність прибуткових накладних та заповнених чек-листів зміни', weight: 1, crit: false }
  ];

  // ==================== Restored Revision Blocks (6 Admission Gates + 12 Loss Nodes) ====================
  const REVISION_ADMISSION_GATES = [
    { id: 'G01', title: 'Усі прибуткові та поворотні накладні проведені в 1С / обліковій системі до відсічки', stopFactor: true },
    { id: 'G02', title: 'Коробка списання, браку та прострочки ізольована, зважена й опломбована ревізором', stopFactor: true },
    { id: 'G03', title: 'Знято X/Z-звіт РРО, фактична готівка каси та сейфа перерахована у присутності МВО', stopFactor: true },
    { id: 'G04', title: 'Перевірено цілісність пломб на пивних кегах у колд-румі та залишки відкритих кегів', stopFactor: false },
    { id: 'G05', title: 'Сфотографовано лічильник порцій кавомашини та механічний водомір очищеної води', stopFactor: true },
    { id: 'G06', title: 'Відеоспостереження касової зони та складу активне, «сліпі зони» перевірені', stopFactor: false }
  ];

  const LOSS_NODES_12 = [
    { id: 'N01', label: '01. Каса РРО та сейф' },
    { id: 'N02', label: '02. Розливне пиво та кеги' },
    { id: 'N03', label: '03. Кава, молоко, стакани' },
    { id: 'N04', label: '04. Очищена вода на розлив' },
    { id: 'N05', label: '05. Риба вагова та снеки' },
    { id: 'N06', label: '06. Ковбаси та сири' },
    { id: 'N07', label: '07. Молочна вітрина' },
    { id: 'N08', label: '08. Свіжі овочі та фрукти' },
    { id: 'N09', label: '09. Алкоголь (акциз)' },
    { id: 'N10', label: '10. Тютюнові вироби' },
    { id: 'N11', label: '11. Бакалія та супутні' },
    { id: 'N12', label: '12. Необлікований брак' }
  ];

  // ==================== Restored LMS Twin-Case Stress Test ====================
  const LMS_TWIN_CASES = [
    {
      id: 'Q1',
      track: 'Каса та РРО',
      question: 'Кейс-«близнюк» №1: Під час раптової відсічки в грошовій скриньці РРО виявлено +1 450 грн понад суму денного X-звіту. Касир пояснює це «особистими коштами на обід». Яка правильна дія за стандартом KONTUR?',
      options: [
        'Повернути кошти касиру під усне попередження',
        'Зафіксувати критичне порушення касової дисципліни (КРИТ C03), скласти акт надлишку та перевірити чеки скасувань/повернень по відео',
        'Внести суму в РРО як службове внесення заднім числом'
      ],
      correct: 1,
      rule: 'Будь-яка необлікована готівка в касовій зоні трактується як індикатор непробиття чеків або махінацій зі скасуваннями.'
    },
    {
      id: 'Q2',
      track: 'Розливне пиво та кеги',
      question: 'Кейс-«близнюк» №2: У колд-румі підключено кег розливного пива з зірваною номерною пломбою, прибуткову накладну в 1С ще не проведено. Рішення ревізора перед нічною ревізією?',
      options: [
        'Оголосити СТОП-РЕВІЗІЮ (або фіксацію антифрод-інциденту), ізолювати кег, зважити фактичний залишок і звірити прихід з постачальником',
        'Не враховувати цей кег у перерахунку до ранку',
        'Записати кег як повний (50 л) зі слів старшого зміни'
      ],
      correct: 0,
      rule: 'Підключення неопломбованого/непроведеного кега — типова схема продажу «лівого» проливу повз касу.'
    },
    {
      id: 'Q3',
      track: 'Молочна група · FIFO',
      question: 'Кейс-«близнюк» №3: На першому ряду молочної вітрини стоїть партія йогурту зі строком до 12.01, а в глибині полиці — партія зі строком до 05.01 (ще не прострочена, залишилось 2 доби). Як оцінюється пункт C11?',
      options: [
        'ТАК (Норма), адже фактичного прострочення ще немає',
        'Н/Д, якщо партія менша за 5 одиниць',
        'НІ (Порушення ротації FIFO) з вимогою негайного переставлення партії 05.01 у перший ряд та контролю згідно з регламентом'
      ],
      correct: 2,
      rule: 'Порушення ротації FIFO прямо веде до списань: раніший термін придатності виставляється першим до покупця.'
    },
    {
      id: 'Q4',
      track: 'Допуск до ревізії',
      question: 'Кейс-«близнюк» №4: О 22:10 ревізійна група прибула на ТТ, але керуючий повідомляє, що 4 ранкові накладні по рибі та ковбасах лежать на столі й не рознесені в базу. Чи допускається старт перерахунку залу?',
      options: [
        'Ні — блокуючий стоп-фактор допуску (G01): спочатку закривається первинний документообіг і фіксується реєстр накладних, інакше виникне штучний надлишок',
        'Так, накладні можна провести через 3 дні після ревізії',
        'Так, просто відняти суму накладних усно в кінці зміни'
      ],
      correct: 0,
      rule: 'Старт перерахунку при незакритих приходах спотворює обліковий залишок і відкриває вікно для підгонки результатів.'
    }
  ];

  const NAV_ITEMS = [
    { id: 'audit', label: 'Аудит', fullTitle: 'Операційний Аудит ТТ', icon: 'audit', mobile: true },
    { id: 'sla', label: 'SLA ТТ', fullTitle: 'Двоконтурний SLA та фотоконтроль', icon: 'sla', mobile: true },
    { id: 'dashboard', label: 'Дашборд', fullTitle: 'Executive Дашборд мережі', icon: 'dashboard', mobile: true },
    { id: 'inventory', label: 'Ревізія', fullTitle: 'Допуск, відсічка та підсумки ревізії', icon: 'inventory', mobile: false },
    { id: 'assets', label: 'ОЗ', fullTitle: 'Реєстр основних засобів та інвентар', icon: 'assets', mobile: false },
    { id: 'lms', label: 'Навчання', fullTitle: 'LMS-адаптація та стрес-тести', icon: 'lms', mobile: true },
    { id: 'admin', label: 'Система', fullTitle: 'Периметр безпеки, ролі та телеметрія API', icon: 'admin', mobile: false }
  ];

  const DEMO_DATA = {
    stores: ['ТТ-01 Гастромаркет Центр', 'ТТ-04 Лівобережний', 'ТТ-07 Перемога', 'ТТ-12 Тополя'],
    slaTickets: [
      { id: 'SLA-2026-104', store: 'ТТ-01 Гастромаркет Центр', contour: 'Операційний (24 год)', zone: 'Молочна група', issue: 'Порушення ротації FIFO, виявлено 2 позиції з граничним терміном', status: 'Відкрито', crit: true, recidive: true, deadline: 'Сьогодні 18:00', comment: 'Потрібне фото після перебору вітрини', photoBefore: '', photoAfter: '' },
      { id: 'SLA-2026-105', store: 'ТТ-04 Лівобережний', contour: 'Сервісний (ремонт)', zone: 'Холодильне обладнання', issue: 'Підтікання конденсату в пивній холодильній камері (+8°C)', status: 'Очікує перевірки', crit: true, recidive: false, deadline: 'Завтра 12:00', comment: 'Майстер прочистив дренаж, температура стабілізована (+4°C)', photoBefore: '', photoAfter: '' },
      { id: 'SLA-2026-106', store: 'ТТ-07 Перемога', contour: 'Операційний (24 год)', zone: 'Цінники та промо', issue: 'Невідповідність 4 цінників у відділі снеків', status: 'Відкрито', crit: false, recidive: false, deadline: 'Сьогодні 21:00', comment: 'Замінити цінники та завантажити фото «Після»', photoBefore: '', photoAfter: '' }
    ],
    dashboard: {
      avgScore: 89.4,
      openSla: 3,
      critCount: 2,
      mttrHours: 11.4,
      storesRank: [
        { store: 'ТТ-12 Тополя', score: 96, crit: 0, sla: 0, invLoss: '0.18%' },
        { store: 'ТТ-07 Перемога', score: 91, crit: 0, sla: 1, invLoss: '0.31%' },
        { store: 'ТТ-01 Гастромаркет Центр', score: 86, crit: 1, sla: 1, invLoss: '0.49%' },
        { store: 'ТТ-04 Лівобережний', score: 84, crit: 1, sla: 1, invLoss: '0.72%' }
      ]
    },
    revisions: [
      { id: 'REV-2026-019', date: '21.12.2026', store: 'ТТ-04 Лівобережний', admission: 'Допущено', grossDiff: -4820, resortOffset: 1150, normWriteoff: 900, netMbo: -2770, status: 'На розгляді СБ', mboNote: 'Пересорт між ваговими снеками та пивною лінією №2' },
      { id: 'REV-2026-018', date: '14.12.2026', store: 'ТТ-12 Тополя', admission: 'Допущено', grossDiff: -640, resortOffset: 240, normWriteoff: 400, netMbo: 0, status: 'Закрито (В межах норми)', mboNote: 'Втрати в межах природного убутку' }
    ],
    assets: [
      { id: 'OZ-001', store: 'ТТ-01 Гастромаркет Центр', name: 'Кавомашина Franke A600', serial: 'FRK-88291', status: 'Справний', nextService: '15.01.2027' },
      { id: 'OZ-002', store: 'ТТ-04 Лівобережний', name: 'Холодильна вітрина Modern Expo 2.5m', serial: 'ME-44102', status: 'Потребує ТО', nextService: 'Прострочено' },
      { id: 'OZ-003', store: 'ТТ-07 Перемога', name: 'Ваги торгові з друком DIGI SM-100', serial: 'DG-99210', status: 'Справний', nextService: '01.03.2027' }
    ],
    lms: [
      { id: 'LMS-11', name: 'Коваленко Марина', role: 'Касир-продавець', store: 'ТТ-01 Гастромаркет Центр', day: 14, stage: 'Етап 2/4 · Каса та РРО', score: '92%', status: 'В процесі' },
      { id: 'LMS-12', name: 'Бондар Артем', role: 'Старший зміни', store: 'ТТ-04 Лівобережний', day: 27, stage: 'Етап 4/4 · Антифрод та SLA', score: '88%', status: 'Атестація' },
      { id: 'LMS-13', name: 'Ткаченко Олена', role: 'Керуючий ТТ', store: 'ТТ-12 Тополя', day: 30, stage: 'Завершено', score: '96%', status: 'Допущено' }
    ],
    users: [
      { email: 'admin@kontur.ua', name: 'Системний Адміністратор', role: 'Системний адміністратор', roleCode: 'admin', store: 'Всі ТТ', status: 'Активний' },
      { email: 'chief@kontur.ua', name: 'Ковальчук Ігор (Гол. ревізор)', role: 'Головний ревізор', roleCode: 'chief_auditor', store: 'Всі ТТ', status: 'Активний' },
      { email: 'auditor@kontur.ua', name: 'Мельник Дмитро (Ревізор)', role: 'Польовий ревізор', roleCode: 'auditor', store: 'Всі ТТ', status: 'Активний' },
      { email: 'tt01@kontur.ua', name: 'Савченко Ірина (Керуючий)', role: 'Керуючий ТТ', roleCode: 'store_manager', store: 'ТТ-01 Гастромаркет Центр', status: 'Активний' },
      { email: 'trainee01@kontur.ua', name: 'Коваленко Марина (Стажер)', role: 'Стажер / Касир', roleCode: 'trainee', store: 'ТТ-01 Гастромаркет Центр', status: 'Очікує підтвердження' }
    ]
  };

  // ==================== App State ====================
  const STATE = {
    session: null,
    activeTab: 'audit',
    auditFilter: 'ALL',
    slaFilter: 'ACTIVE',
    invSubTab: 'admission',
    ozStoreFilter: 'ALL',
    lmsSubTab: 'tracks',
    lmsTrackFilter: 'ALL',
    lmsAnswers: {},
    lmsQuizResult: null,
    admissionChecks: { G01: true, G02: true, G03: true, G04: true, G05: true, G06: true },
    lossNodeValues: {},
    data: structuredClone(DEMO_DATA),
    selectedSlaId: DEMO_DATA.slaTickets[0].id,
    auditDraft: {
      store: '',
      mbo: '',
      answers: {}
    },
    telemetry: [],
    securityLog: [],
    deferredPrompt: null
  };

  // ==================== Helpers ====================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbw21rLh5MVYFkMctLTCaGYfsoYqZKnKDfkRh4TY5ZmqE-NB53an6fhCzDDDnKacZOlrGw/exec';

  function makeRequestId() {
    return 'REQ-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  }

  function nowTimeStr() {
    return new Date().toLocaleString('uk-UA', { hour12: false });
  }

  function getApiUrl() {
    const override = localStorage.getItem(STORAGE_KEYS.API_OVERRIDE);
    if (override === '__DEMO__') return '';
    if (override !== null && override.trim() !== '') return override.trim();
    return (CFG.API_URL || DEFAULT_API_URL || '').trim();
  }

  function normalizeSession(res, fallbackEmail) {
    if (!res || res.ok === false || res.success === false || res.error) {
      throw new Error((res && (res.message || res.error)) || 'Помилка авторизації.');
    }
    const token = res.token || res.sessionToken || ('SESSION_' + Date.now());
    const rawUser = res.user || {
      name: res.userName || res.name || fallbackEmail || 'Ревізор',
      role: res.role || 'Польовий ревізор',
      email: res.email || fallbackEmail || '',
      store: res.store || ''
    };
    const roleCode = resolveRoleCode(rawUser);
    const user = Object.assign({}, rawUser, {
      roleCode,
      role: rawUser.role || ROLES[roleCode].label
    });
    return Object.assign({}, res, {
      ok: true,
      token,
      issuedAt: res.issuedAt || Date.now(),
      expiresAt: res.expiresAt || (Date.now() + CFG.SESSION_TTL_MS),
      user
    });
  }

  function normalizeStoresList(raw) {
    const arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.stores) ? raw.stores : null);
    if (!arr || !arr.length) return null;
    return arr.map((s) => (typeof s === 'string' ? s : (s && (s.name || s.store || s.title)) || String(s)));
  }

  function toast(msg, type = 'info') {
    const wrap = $('#toast-container');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type === 'ok' ? 'ok' : type === 'crit' ? 'crit' : '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  function openModal(title, html) {
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = html;
    $('#modal-root').classList.remove('hidden');
  }

  function closeModal() {
    $('#modal-root').classList.add('hidden');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function estimateDraftSizeKB() {
    try {
      const s = JSON.stringify(STATE.auditDraft);
      return Math.round((s.length * 2) / 1024);
    } catch (e) { return 0; }
  }

  function compressImage(file, maxW = 1200, quality = 0.72) {
    const currentKB = estimateDraftSizeKB();
    const effMaxW = currentKB > 2400 ? 920 : maxW;
    const effQuality = currentKB > 2400 ? 0.58 : quality;
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const ratio = Math.min(1, effMaxW / Math.max(img.width, img.height));
          const w = Math.round(img.width * ratio);
          const h = Math.round(img.height * ratio);
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', effQuality);
          URL.revokeObjectURL(url);
          resolve(dataUrl);
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  // ==================== DLP & Native Android FLAG_SECURE Controller (Block 3) ====================
  function loadSecurityLog() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SEC_LOG);
      if (raw) STATE.securityLog = JSON.parse(raw).slice(0, 50);
    } catch (e) {}
  }

  function recordSecurityEvent(eventType, details, notifyServer = false) {
    const user = (STATE.session && STATE.session.user) || { email: 'guest@auth-screen', role: 'Неавторизовано' };
    const entry = {
      id: 'SEC-' + Math.floor(1000 + Math.random() * 9000),
      ts: nowTimeStr(),
      type: eventType,
      user: user.email || user.name || 'guest',
      role: user.role || 'guest',
      screen: STATE.session ? STATE.activeTab : 'auth-screen',
      details
    };
    STATE.securityLog.unshift(entry);
    STATE.securityLog = STATE.securityLog.slice(0, 50);
    try { localStorage.setItem(STORAGE_KEYS.SEC_LOG, JSON.stringify(STATE.securityLog)); } catch (e) {}

    if (notifyServer && STATE.session && !STATE.session.user.isLocalDemoOnly) {
      RPC.call('logSecurityEvent', [STATE.session.token, entry]).catch(() => {});
    }
  }

  function syncDlpPolicy() {
    const isAuthScreen = !STATE.session;
    const roleMeta = getRoleMeta();
    const allowScreenshot = isAuthScreen ? true : Boolean(roleMeta.allowScreenshot);
    const screenName = isAuthScreen ? 'auth-screen' : STATE.activeTab;

    if (!isAuthScreen && CFG.DLP_ENABLED && !allowScreenshot) {
      document.body.classList.add('dlp-restricted');
      const u = STATE.session.user;
      const stamp = `KONTUR DLP · ${escapeHtml(u.email || u.name)} · ${escapeHtml(roleMeta.label)} · ${new Date().toLocaleDateString('uk-UA')}`;
      const wm = $('#dlp-watermark-inner');
      if (wm) wm.innerHTML = Array.from({ length: 28 }, () => `<span>${stamp}</span>`).join('');
    } else {
      document.body.classList.remove('dlp-restricted');
    }

    const dlpPill = $('#dlp-status-pill');
    if (dlpPill && !isAuthScreen) {
      dlpPill.textContent = allowScreenshot ? 'DLP AUDIT' : 'DLP LOCK';
      dlpPill.className = 'mono ' + (allowScreenshot ? 'text-warn' : 'text-ok');
    }

    if (window.KonturNativeBridge && typeof window.KonturNativeBridge.setScreenPolicy === 'function') {
      try {
        window.KonturNativeBridge.setScreenPolicy(JSON.stringify({
          screen: screenName,
          role: isAuthScreen ? 'guest' : roleMeta.code,
          allowScreenshot,
          notifyOnCapture: true
        }));
      } catch (e) {}
    }
  }

  window.onKonturNativeScreenshot = function (nativeMeta) {
    const isAuthScreen = !STATE.session;
    const roleMeta = getRoleMeta();
    if (isAuthScreen) {
      recordSecurityEvent('AUTH_SCREENSHOT', 'Зроблено скріншот екрана входу / пароля (дозволено з повідомленням)', false);
      toast('Увага: створення скріншоту екрана входу зафіксовано системою безпеки KONTUR.', 'crit');
    } else if (roleMeta.allowScreenshot) {
      recordSecurityEvent('PRIVILEGED_SCREENSHOT', `Скріншот дозволено для ролі ${roleMeta.label} (${nativeMeta || STATE.activeTab})`, true);
      toast(`Аудит безпеки: скріншот (${roleMeta.label}) записано в журнал.`, 'info');
    } else {
      recordSecurityEvent('DLP_SCREENSHOT_BLOCKED', 'Спробу скріншоту заблоковано прапором FLAG_SECURE', true);
      toast('DLP ЗАХИСТ: Створення скріншотів усередині додатку заблоковано!', 'crit');
    }
  };

  function initDlpListeners() {
    window.addEventListener('keyup', (e) => {
      if (e.key === 'PrintScreen' || e.keyCode === 44) {
        if (!STATE.session) {
          window.onKonturNativeScreenshot('keyboard-printscreen');
        } else if (!getRoleMeta().allowScreenshot) {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText('KONTUR DLP: Копіювання екрана заблоковано корпоративною політикою.').catch(() => {});
          }
          recordSecurityEvent('DLP_PRINTSCREEN_ATTEMPT', `Натиснуто PrintScreen на вкладці ${STATE.activeTab}`, true);
          toast('DLP ЗАХИСТ: Скріншоти заборонені для вашої ролі! Інцидент зафіксовано.', 'crit');
        } else {
          window.onKonturNativeScreenshot('keyboard-printscreen');
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      const isPrint = (e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P');
      if (isPrint && STATE.session && !getRoleMeta().allowScreenshot) {
        e.preventDefault();
        recordSecurityEvent('DLP_PRINT_BLOCKED', `Спроба друку / PDF-експорту вкладки ${STATE.activeTab}`, true);
        toast('DLP ЗАХИСТ: Друк та експорт екрана заборонені для вашої ролі.', 'crit');
      }
    });

    ['copy', 'cut', 'contextmenu'].forEach((evtName) => {
      document.addEventListener(evtName, (e) => {
        if (!STATE.session || getRoleMeta().allowScreenshot) return;
        if (e.target && e.target.closest && e.target.closest('.dlp-no-select')) {
          e.preventDefault();
          if (evtName !== 'contextmenu') {
            recordSecurityEvent('DLP_COPY_BLOCKED', `Блокування копіювання даних у модулі ${STATE.activeTab}`, true);
            toast('DLP ЗАХИСТ: Копіювання бази знань та звітів заблоковано.', 'crit');
          }
        }
      });
    });

    document.addEventListener('visibilitychange', () => {
      const shield = $('#dlp-blur-shield');
      if (!shield) return;
      if (document.hidden && STATE.session && CFG.DLP_ENABLED && !getRoleMeta().allowScreenshot) {
        shield.classList.remove('hidden');
      } else {
        shield.classList.add('hidden');
      }
    });
  }

  // ==================== Dual-Mode Hardened RPC Engine + Telemetry ====================
  const RPC = {
    async call(action, args = []) {
      const t0 = performance.now();
      const requestId = makeRequestId();

      const recordMetric = (ok, tServerMs, bytes, mode) => {
        STATE.telemetry.unshift({
          requestId,
          ts: new Date().toLocaleTimeString('uk-UA', { hour12: false }),
          action,
          mode,
          ok,
          tTotalMs: Math.round(performance.now() - t0),
          tServerMs: tServerMs != null ? Math.round(tServerMs) : null,
          kb: bytes ? (bytes / 1024).toFixed(1) : '0.0'
        });
        STATE.telemetry = STATE.telemetry.slice(0, 25);
      };

      if (typeof google !== 'undefined' && google.script && google.script.run) {
        return new Promise((resolve, reject) => {
          google.script.run
            .withSuccessHandler((res) => {
              recordMetric(true, null, JSON.stringify(res || {}).length, 'HtmlService');
              resolve(res);
            })
            .withFailureHandler((err) => {
              recordMetric(false, null, 0, 'HtmlService');
              reject(new Error(err && err.message ? err.message : String(err)));
            })
            [action](...args);
        });
      }

      const apiUrl = getApiUrl();
      if (apiUrl && !(STATE.session && STATE.session.user && STATE.session.user.isLocalDemoOnly)) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), CFG.RPC_TIMEOUT_MS);
        try {
          const bodyStr = JSON.stringify({
            schemaVersion: CFG.SCHEMA_VERSION,
            requestId,
            clientTs: Date.now(),
            action,
            args
          });
          const res = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: bodyStr,
            redirect: 'follow',
            signal: controller.signal
          });
          clearTimeout(timer);
          if (!res.ok) throw new Error('HTTP ' + res.status + ' від шлюзу GAS');
          const text = await res.text();
          let json;
          try {
            json = JSON.parse(text);
          } catch (parseErr) {
            throw new Error('Шлюз GAS повернув HTML замість JSON. Перевірте оновлення 01_Core_Router.gs (doPost) та публікацію нової версії розгортання.');
          }
          if (!json.ok) {
            recordMetric(false, json.t_server_ms, text.length, 'GAS-POST');
            throw new Error(json.error || 'Помилка API');
          }
          recordMetric(true, json.t_server_ms, text.length, 'GAS-POST');
          return json.result;
        } catch (err) {
          clearTimeout(timer);
          if (err.name === 'AbortError') {
            recordMetric(false, null, 0, 'GAS-TIMEOUT');
            throw new Error('Перевищено час очікування шлюзу GAS (20 сек). Перевірте мережу.');
          }
          throw err;
        }
      }

      const mockRes = await RPC.mock(action, args);
      recordMetric(true, 18, JSON.stringify(mockRes || {}).length, 'DEMO-MOCK');
      return mockRes;
    },

    async mock(action, args) {
      await new Promise((r) => setTimeout(r, 120));
      if (action === 'getPublicStoresForRegister') return DEMO_DATA.stores;
      if (action === 'pingGatewayHealth') {
        return { ok: true, schemaVersion: CFG.SCHEMA_VERSION, serverTime: nowTimeStr(), mode: 'Demo/Local' };
      }
      if (action === 'loginDemoMode' || action === 'loginWithPin' || action === 'loginWithUserCredentials') {
        return {
          ok: true,
          token: 'DEMO_TOKEN_' + Date.now(),
          user: {
            name: 'Ковальчук Ігор (Гол. ревізор)',
            role: 'Головний ревізор',
            roleCode: 'chief_auditor',
            email: args[0] || 'chief@kontur.ua',
            store: 'Всі ТТ',
            isDemo: true,
            isLocalDemoOnly: action === 'loginDemoMode'
          }
        };
      }
      if (action === 'getAppDataSecure') return structuredClone(STATE.data);
      if (action === 'submitCheckFromWebApp') {
        return { ok: true, id: 'ACT-' + Math.floor(1000 + Math.random() * 9000), message: 'Акт аудиту збережено та передано у контур SLA (v8.4).' };
      }
      return { ok: true, message: 'Операцію виконано (v8.4 стенд).' };
    }
  };

  // ==================== Draft & Cache Persistence ====================
  function saveAuditDraft() {
    const kb = estimateDraftSizeKB();
    if (kb > CFG.MAX_DRAFT_KB) {
      toast(`Увага: обсяг чернетки з фото (${kb} КБ) наближається до ліміту пам’яті браузера. Рекомендуємо відправити акт.`, 'crit');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.DRAFT_AUDIT, JSON.stringify(STATE.auditDraft));
    } catch (e) {
      toast('Пам’ять localStorage переповнена великою кількістю фото! Відправте поточний акт на сервер.', 'crit');
    }
  }

  function loadAuditDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DRAFT_AUDIT) || localStorage.getItem('kontur_v83_draft_audit');
      if (raw) STATE.auditDraft = Object.assign(STATE.auditDraft, JSON.parse(raw));
    } catch (e) {}
  }

  function saveCache(data) {
    try { localStorage.setItem(STORAGE_KEYS.CACHE, JSON.stringify({ ts: Date.now(), data })); } catch (e) {}
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CACHE);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.data) return null;
      if (Date.now() - (parsed.ts || 0) > CFG.CACHE_TTL_MS * 4) return null;
      return parsed.data;
    } catch (e) { return null; }
  }

  // ==================== Password Visibility Toggle ("Глазок" — Block 2) ====================
  function initPasswordToggles() {
    $$('[data-toggle-pass]').forEach((btn) => {
      btn.innerHTML = ICONS.eye;
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePass);
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.innerHTML = isHidden ? ICONS.eyeOff : ICONS.eye;
        btn.setAttribute('aria-pressed', String(isHidden));
        input.focus();
      });
    });
  }

  // ==================== Theme & Network Status ====================
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#09090B' : '#FAFAFA');
    const btn = $('#btn-theme');
    if (btn) btn.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
  }

  function updateNetworkIndicator() {
    const online = navigator.onLine;
    const dot = $('#net-dot');
    const sb = $('#sidebar-conn-status');
    const apiUrl = getApiUrl();
    if (dot) {
      dot.className = 'dot ' + (!online ? 'crit' : apiUrl ? '' : 'warn');
    }
    if (sb) {
      sb.innerHTML = !online
        ? '<span class="dot crit"></span> Офлайн (чернетки)'
        : apiUrl
          ? '<span class="dot"></span> API v8.4'
          : '<span class="dot warn"></span> Локальний стенд';
    }
    const badge = $('#api-status-badge');
    if (badge) {
      badge.innerHTML = apiUrl
        ? '<span class="dot"></span><span>Шлюз GAS API підключено · v8.4</span>'
        : '<span class="dot warn"></span><span>Демо-стенд · URL /exec не задано</span>';
    }
  }

  // ==================== Role-Filtered Navigation Rendering ====================
  function getVisibleNavItems() {
    const allowed = getRoleMeta().tabs;
    return NAV_ITEMS.filter((item) => allowed.includes(item.id));
  }

  function renderNav() {
    const visibleItems = getVisibleNavItems();
    if (!visibleItems.some((i) => i.id === STATE.activeTab)) {
      STATE.activeTab = visibleItems[0] ? visibleItems[0].id : 'lms';
    }

    const openSlaCount = (STATE.data.slaTickets || []).filter((t) => t.status !== 'Закрито').length;

    $('#sidebar-nav').innerHTML = visibleItems.map((item) => `
      <button type="button" class="nav-item ${STATE.activeTab === item.id ? 'active' : ''}" data-nav="${item.id}">
        ${ICONS[item.icon]}
        <span>${item.label}</span>
        ${item.id === 'sla' && openSlaCount ? `<span class="nav-badge">${openSlaCount}</span>` : ''}
      </button>
    `).join('');

    const mobilePrimary = visibleItems.slice(0, 4);
    const hasExtra = visibleItems.length > 4;
    $('#mobile-tabbar').style.gridTemplateColumns = `repeat(${mobilePrimary.length + 1}, 1fr)`;
    $('#mobile-tabbar').innerHTML = mobilePrimary.map((item) => `
      <button type="button" class="tab-btn ${STATE.activeTab === item.id ? 'active' : ''}" data-nav="${item.id}">
        ${ICONS[item.icon]}
        <span>${item.label}</span>
      </button>
    `).join('') + `
      <button type="button" class="tab-btn ${!mobilePrimary.some((m) => m.id === STATE.activeTab) ? 'active' : ''}" id="btn-mobile-more">
        ${ICONS.more}
        <span>${hasExtra ? `Ще (${visibleItems.length})` : 'Меню'}</span>
      </button>
    `;

    $$('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.nav));
    });

    const moreBtn = $('#btn-mobile-more');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        const rm = getRoleMeta();
        openModal(`Меню KONTUR v8.4 · ${rm.label}`, `
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${visibleItems.map((i) => `
              <button type="button" class="btn btn-block" style="justify-content:flex-start;" data-modal-nav="${i.id}">
                ${ICONS[i.icon]} <span>${i.fullTitle}</span>
              </button>
            `).join('')}
            <hr style="border:none; border-top:1px solid var(--border); margin:6px 0;" />
            <div class="muted" style="font-size:11.5px;">Режим DLP: <strong>${rm.allowScreenshot ? 'Аудит скріншотів (дозволено ролі)' : 'Скріншоти та копіювання заблоковані'}</strong></div>
            <button type="button" class="btn btn-crit btn-block" id="btn-logout-modal">Завершити сесію та очистити кеш</button>
          </div>
        `);
        $$('[data-modal-nav]').forEach((b) => b.addEventListener('click', () => {
          closeModal();
          switchTab(b.dataset.modalNav);
        }));
        const lo = $('#btn-logout-modal');
        if (lo) lo.addEventListener('click', () => { closeModal(); logout(); });
      });
    }
  }

  function switchTab(tabId) {
    const visible = getVisibleNavItems();
    if (!visible.some((i) => i.id === tabId)) {
      return toast('Доступ до цього модуля обмежено вашою роллю.', 'crit');
    }
    STATE.activeTab = tabId;
    const meta = NAV_ITEMS.find((i) => i.id === tabId);
    $('#topbar-title').textContent = meta ? meta.fullTitle : 'KONTUR';
    syncDlpPolicy();
    renderNav();
    renderView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ==================== Demo Role Switcher Bar ====================
  function renderRoleSwitcherHtml() {
    if (!STATE.session || !STATE.session.user || !STATE.session.user.isDemo) return '';
    const curRole = getRoleMeta().code;
    return `
      <div class="role-bar">
        <div>
          <strong>Стенд перевірки ролей та DLP (v8.4):</strong>
          <span class="muted">миттєве перемикання прав доступу та політики скріншотів</span>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${Object.values(ROLES).map((r) => `
            <button type="button" class="btn btn-sm ${curRole === r.code ? 'btn-primary' : ''}" data-switch-role="${r.code}">
              ${escapeHtml(r.label)}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function bindRoleSwitcher(root) {
    $$('[data-switch-role]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.switchRole;
        const r = ROLES[code];
        if (!r || !STATE.session) return;
        STATE.session.user.roleCode = code;
        STATE.session.user.role = r.label;
        STATE.session.user.store = code === 'store_manager' || code === 'trainee' ? 'ТТ-01 Гастромаркет Центр' : 'Всі ТТ';
        STATE.session.user.email = code + '@kontur.ua';
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(STATE.session));
        $('#user-name-pill').textContent = r.label;
        recordSecurityEvent('DEMO_ROLE_SWITCH', `Перемкнуто тестову роль на ${r.label}`, false);
        renderNav();
        syncDlpPolicy();
        const meta = NAV_ITEMS.find((i) => i.id === STATE.activeTab);
        $('#topbar-title').textContent = meta ? meta.fullTitle : 'KONTUR';
        renderView();
        toast(`Активна роль: ${r.label} (${r.allowScreenshot ? 'скріншоти з логуванням' : 'DLP блокування скріншотів'})`, 'ok');
      });
    });
  }

  // ==================== Audit Score Calculator ====================
  function calcAuditStats() {
    let earned = 0, max = 0, crits = 0, sla = 0, answered = 0;
    for (const c of AUDIT_CRITERIA) {
      const a = STATE.auditDraft.answers[c.id];
      if (!a || !a.val) { max += c.weight; continue; }
      answered++;
      if (a.val === 'NA') continue;
      max += c.weight;
      if (a.val === 'YES') {
        earned += c.weight;
      } else if (a.val === 'NO') {
        if (c.crit) crits++;
        if (!a.fixedOnSite) sla++;
      }
    }
    const pct = max > 0 ? Math.round((earned / max) * 100) : 100;
    return { pct, earned, max, crits, sla, answered, unanswered: AUDIT_CRITERIA.length - answered };
  }

  // ==================== Main View Router ====================
  function renderView() {
    const root = $('#app-content');
    switch (STATE.activeTab) {
      case 'audit': return renderAuditView(root);
      case 'sla': return renderSlaView(root);
      case 'dashboard': return renderDashboardView(root);
      case 'inventory': return renderInventoryView(root);
      case 'assets': return renderAssetsView(root);
      case 'lms': return renderLmsView(root);
      case 'admin': return renderAdminView(root);
    }
  }

  // ==================== 1. Operational Audit View (Zero-Jump Surgical DOM) ====================
  function buildCriterionInnerHtml(c, idx) {
    const a = STATE.auditDraft.answers[c.id] || {};
    return `
      <div class="crit-top">
        <div>
          <div class="crit-title"><span class="mono muted">${String(idx + 1).padStart(2, '0')}.</span> ${escapeHtml(c.title)}</div>
          <div class="crit-meta">
            <span class="pill">${escapeHtml(c.zone)}</span>
            <span class="pill mono">${c.weight} б.</span>
            ${c.crit ? '<span class="pill crit">КРИТ</span>' : ''}
          </div>
        </div>
      </div>
      <div class="seg-group">
        <button type="button" class="seg-btn ${a.val === 'YES' ? 'active-yes' : ''}" data-set="${c.id}:YES">ТАК (Норма)</button>
        <button type="button" class="seg-btn ${a.val === 'NO' ? 'active-no' : ''}" data-set="${c.id}:NO">НІ (Порушення)</button>
        <button type="button" class="seg-btn ${a.val === 'NA' ? 'active-na' : ''}" data-set="${c.id}:NA">Н/Д</button>
      </div>
      ${a.val === 'NO' ? `
        <div class="fail-box">
          <label style="display:flex; align-items:center; gap:8px; font-size:12.5px; cursor:pointer;">
            <input type="checkbox" data-fix="${c.id}" ${a.fixedOnSite ? 'checked' : ''} />
            Усунено на місці під час перевірки (не створювати тікет у SLA)
          </label>
          <input class="input" type="text" data-comment="${c.id}" placeholder="Опис порушення / коментар ревізора..." value="${escapeHtml(a.comment || '')}" />
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <label class="btn btn-sm" style="cursor:pointer;">
              ${ICONS.camera} <span>Фото «До»</span>
              <input type="file" accept="image/*" capture="environment" data-photo="${c.id}" class="hidden" />
            </label>
            ${a.photo ? `
              <img src="${a.photo}" alt="Фото порушення" class="photo-preview" />
              <button type="button" class="btn btn-sm btn-crit" data-del-photo="${c.id}">Видалити фото</button>
            ` : '<span class="muted" style="font-size:11.5px;">Фото не прикріплено</span>'}
          </div>
        </div>
      ` : ''}
    `;
  }

  function refreshAuditHudDom() {
    const st = calcAuditStats();
    const scoreClass = st.crits > 0 || st.pct < 70 ? 'text-crit' : st.pct < 85 ? 'text-warn' : 'text-ok';
    const pctEl = $('#hud-pct');
    if (pctEl) { pctEl.textContent = st.pct + '%'; pctEl.className = 'hud-val ' + scoreClass; }
    const ptsEl = $('#hud-pts');
    if (ptsEl) ptsEl.textContent = `${st.earned}/${st.max}`;
    const critEl = $('#hud-crit');
    if (critEl) { critEl.textContent = String(st.crits); critEl.className = 'hud-val ' + (st.crits ? 'text-crit' : ''); }
    const slaEl = $('#hud-sla');
    if (slaEl) { slaEl.textContent = String(st.sla); slaEl.className = 'hud-val ' + (st.sla ? 'text-warn' : ''); }
    const draftPill = $('#audit-draft-pill');
    if (draftPill) draftPill.textContent = `Чернетка: ${st.answered}/25 · ${estimateDraftSizeKB()} КБ`;
  }

  function bindCriterionCardEvents(cardEl, root) {
    $$('[data-set]', cardEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const [cid, val] = btn.dataset.set.split(':');
        STATE.auditDraft.answers[cid] = Object.assign({ fixedOnSite: false, comment: '', photo: '' }, STATE.auditDraft.answers[cid], { val });
        saveAuditDraft();
        if (STATE.auditFilter !== 'ALL') {
          renderAuditView(root);
        } else {
          const idx = AUDIT_CRITERIA.findIndex((x) => x.id === cid);
          const critObj = AUDIT_CRITERIA[idx];
          cardEl.className = 'crit-item ' + (val === 'NO' ? 'is-no' : val === 'YES' ? 'is-yes' : '');
          cardEl.innerHTML = buildCriterionInnerHtml(critObj, idx);
          bindCriterionCardEvents(cardEl, root);
          refreshAuditHudDom();
        }
      });
    });

    $$('[data-fix]', cardEl).forEach((cb) => {
      cb.addEventListener('change', () => {
        STATE.auditDraft.answers[cb.dataset.fix].fixedOnSite = cb.checked;
        saveAuditDraft();
        refreshAuditHudDom();
      });
    });

    $$('[data-comment]', cardEl).forEach((inp) => {
      inp.addEventListener('input', () => {
        STATE.auditDraft.answers[inp.dataset.comment].comment = inp.value;
        saveAuditDraft();
      });
    });

    $$('[data-del-photo]', cardEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.delPhoto;
        if (STATE.auditDraft.answers[cid]) STATE.auditDraft.answers[cid].photo = '';
        saveAuditDraft();
        const idx = AUDIT_CRITERIA.findIndex((x) => x.id === cid);
        cardEl.innerHTML = buildCriterionInnerHtml(AUDIT_CRITERIA[idx], idx);
        bindCriterionCardEvents(cardEl, root);
        refreshAuditHudDom();
      });
    });

    $$('[data-photo]', cardEl).forEach((inp) => {
      inp.addEventListener('change', async () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        try {
          const cid = inp.dataset.photo;
          const b64 = await compressImage(file);
          STATE.auditDraft.answers[cid].photo = b64;
          saveAuditDraft();
          const idx = AUDIT_CRITERIA.findIndex((x) => x.id === cid);
          cardEl.innerHTML = buildCriterionInnerHtml(AUDIT_CRITERIA[idx], idx);
          bindCriterionCardEvents(cardEl, root);
          refreshAuditHudDom();
          toast('Фото стиснено та прикріплено.', 'ok');
        } catch (err) {
          toast('Не вдалося обробити фото: ' + err.message, 'crit');
        }
      });
    });
  }

  function renderAuditView(root) {
    const st = calcAuditStats();
    const scoreClass = st.crits > 0 || st.pct < 70 ? 'text-crit' : st.pct < 85 ? 'text-warn' : 'text-ok';
    const stores = STATE.data.stores || DEMO_DATA.stores;

    const filteredCriteria = AUDIT_CRITERIA.map((c, idx) => ({ c, idx })).filter(({ c }) => {
      const a = STATE.auditDraft.answers[c.id];
      if (STATE.auditFilter === 'NO') return a && a.val === 'NO';
      if (STATE.auditFilter === 'CRIT') return c.crit;
      if (STATE.auditFilter === 'UNANSWERED') return !a || !a.val;
      return true;
    });

    root.innerHTML = `
      ${renderRoleSwitcherHtml()}
      <div class="audit-hud" id="audit-hud">
        <div class="hud-metrics">
          <div class="hud-metric"><span class="hud-label">Рейтинг</span><span class="hud-val ${scoreClass}" id="hud-pct">${st.pct}%</span></div>
          <div class="hud-metric"><span class="hud-label">Бали</span><span class="hud-val" id="hud-pts">${st.earned}/${st.max}</span></div>
          <div class="hud-metric"><span class="hud-label">Крит</span><span class="hud-val ${st.crits ? 'text-crit' : ''}" id="hud-crit">${st.crits}</span></div>
          <div class="hud-metric"><span class="hud-label">SLA</span><span class="hud-val ${st.sla ? 'text-warn' : ''}" id="hud-sla">${st.sla}</span></div>
        </div>
        <div class="hud-actions">
          <button type="button" class="btn btn-sm btn-ok" id="btn-fill-yes">${ICONS.check} Решта → ТАК</button>
          <button type="button" class="btn btn-sm" id="btn-clear-audit">Очистити</button>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">1. Паспорт операційного аудиту (25 критеріїв · 13 зон)</h2>
            <p class="card-desc">Точкове оновлення без стрибків скролу, контроль квоти пам’яті та передвідправна валідація.</p>
          </div>
          <span class="pill mono" id="audit-draft-pill">Чернетка: ${st.answered}/25 · ${estimateDraftSizeKB()} КБ</span>
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="audit-store">Торгова точка (Магазин) *</label>
            <select id="audit-store" class="input">
              <option value="">— Оберіть торгову точку —</option>
              ${stores.map((s) => `<option value="${escapeHtml(s)}" ${STATE.auditDraft.store === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="audit-mbo">Присутня МВО на ТТ (Керуючий / Старший зміни) *</label>
            <input id="audit-mbo" class="input" type="text" placeholder="ПІБ відповідальної особи" value="${escapeHtml(STATE.auditDraft.mbo)}" />
          </div>
        </div>

        <div class="sub-tabs" style="margin-bottom:0;">
          <button type="button" class="sub-tab ${STATE.auditFilter === 'ALL' ? 'active' : ''}" data-af="ALL">Усі критерії (25)</button>
          <button type="button" class="sub-tab ${STATE.auditFilter === 'UNANSWERED' ? 'active' : ''}" data-af="UNANSWERED">Незаповнені (${st.unanswered})</button>
          <button type="button" class="sub-tab ${STATE.auditFilter === 'NO' ? 'active' : ''}" data-af="NO">Порушення «НІ»</button>
          <button type="button" class="sub-tab ${STATE.auditFilter === 'CRIT' ? 'active' : ''}" data-af="CRIT">Стоп-фактори КРИТ (8)</button>
        </div>
      </div>

      <div id="audit-list">
        ${filteredCriteria.map(({ c, idx }) => {
          const a = STATE.auditDraft.answers[c.id] || {};
          const cls = a.val === 'NO' ? 'is-no' : a.val === 'YES' ? 'is-yes' : '';
          return `<div class="crit-item ${cls}" data-cid="${c.id}">${buildCriterionInnerHtml(c, idx)}</div>`;
        }).join('') || '<div class="card muted">За обраним фільтром пунктів немає.</div>'}
      </div>

      <div class="card" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
        <div>
          <strong>Завершення перевірки та генерація SLA</strong>
          <div class="muted" style="font-size:12px;">Акт записується у БД, а всі не усунені на місці порушення формують тікети SLA.</div>
        </div>
        <button type="button" id="btn-submit-audit" class="btn btn-primary">Завершити та відправити акт</button>
      </div>
    `;

    bindRoleSwitcher(root);
    $('#audit-store').addEventListener('change', (e) => { STATE.auditDraft.store = e.target.value; saveAuditDraft(); });
    $('#audit-mbo').addEventListener('input', (e) => { STATE.auditDraft.mbo = e.target.value; saveAuditDraft(); });

    $$('[data-af]', root).forEach((b) => {
      b.addEventListener('click', () => {
        STATE.auditFilter = b.dataset.af;
        renderAuditView(root);
      });
    });

    $('#btn-fill-yes').addEventListener('click', () => {
      AUDIT_CRITERIA.forEach((c) => {
        if (!STATE.auditDraft.answers[c.id] || !STATE.auditDraft.answers[c.id].val) {
          STATE.auditDraft.answers[c.id] = { val: 'YES', fixedOnSite: false, comment: '', photo: '' };
        }
      });
      saveAuditDraft();
      renderAuditView(root);
      toast('Незаповнені пункти відмічено як «ТАК».', 'ok');
    });

    $('#btn-clear-audit').addEventListener('click', () => {
      STATE.auditDraft.answers = {};
      saveAuditDraft();
      renderAuditView(root);
      toast('Чернетку очищено.');
    });

    $$('.crit-item', root).forEach((cardEl) => bindCriterionCardEvents(cardEl, root));

    const doSendAudit = async (btn) => {
      btn.disabled = true;
      btn.textContent = 'Відправка...';
      try {
        const stats = calcAuditStats();
        const payload = {
          schemaVersion: CFG.SCHEMA_VERSION,
          store: STATE.auditDraft.store,
          mbo: STATE.auditDraft.mbo.trim(),
          auditor: STATE.session.user.name,
          scorePct: stats.pct,
          points: stats.earned,
          maxPoints: stats.max,
          critCount: stats.crits,
          items: STATE.auditDraft.answers
        };
        const res = await RPC.call('submitCheckFromWebApp', [STATE.session.token, payload]);
        AUDIT_CRITERIA.forEach((c) => {
          const ans = STATE.auditDraft.answers[c.id];
          if (ans && ans.val === 'NO' && !ans.fixedOnSite) {
            STATE.data.slaTickets.unshift({
              id: 'SLA-2026-' + Math.floor(200 + Math.random() * 799),
              store: payload.store,
              contour: 'Операційний (24 год)',
              zone: c.zone,
              issue: ans.comment ? `${c.title}: ${ans.comment}` : c.title,
              status: 'Відкрито',
              crit: c.crit,
              recidive: false,
              deadline: '24 год',
              comment: '',
              photoBefore: ans.photo || '',
              photoAfter: ''
            });
          }
        });
        STATE.auditDraft.answers = {};
        saveAuditDraft();
        renderNav();
        toast((res && res.message) || 'Акт аудиту успішно збережено!', 'ok');
        renderAuditView(root);
      } catch (err) {
        toast('Помилка відправки: ' + err.message, 'crit');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Завершити та відправити акт';
      }
    };

    $('#btn-submit-audit').addEventListener('click', (e) => {
      if (!STATE.auditDraft.store || !STATE.auditDraft.mbo.trim()) {
        return toast('Вкажіть торгову точку та ПІБ МВО на зміні.', 'crit');
      }
      const stats = calcAuditStats();
      if (stats.answered === 0) {
        return toast('Заповніть критерії аудиту перед відправкою акта.', 'crit');
      }
      const btn = e.currentTarget;
      if (stats.unanswered > 0) {
        openModal('Незаповнені пункти чек-листа', `
          <p style="margin-top:0;">Залишилось незаповнених критеріїв: <strong class="mono text-warn">${stats.unanswered} з 25</strong>.</p>
          <p class="muted" style="font-size:12.5px;">Ви можете відфільтрувати незаповнені пункти, натиснути «Решта → ТАК» або примусово відправити поточний стан.</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;">
            <button type="button" class="btn btn-primary" id="modal-show-unanswered">Показати незаповнені</button>
            <button type="button" class="btn" id="modal-force-send">Відправити як є</button>
          </div>
        `);
        $('#modal-show-unanswered').addEventListener('click', () => {
          closeModal();
          STATE.auditFilter = 'UNANSWERED';
          renderAuditView(root);
        });
        $('#modal-force-send').addEventListener('click', () => {
          closeModal();
          doSendAudit(btn);
        });
        return;
      }
      doSendAudit(btn);
    });
  }

  // ==================== 2. Two-Contour SLA View (Restored Photo After, Filters & Reject) ====================
  function renderSlaView(root) {
    const roleMeta = getRoleMeta();
    const userStore = STATE.session && STATE.session.user && STATE.session.user.store;
    const allTickets = (STATE.data.slaTickets || []).filter((t) => {
      if ((roleMeta.code === 'store_manager' || roleMeta.code === 'trainee') && userStore && userStore !== 'Всі ТТ') {
        return t.store === userStore;
      }
      return true;
    });

    const tickets = allTickets.filter((t) => {
      if (STATE.slaFilter === 'ACTIVE') return t.status !== 'Закрито';
      if (STATE.slaFilter === 'OP') return t.contour.includes('Операційний') && t.status !== 'Закрито';
      if (STATE.slaFilter === 'SRV') return t.contour.includes('Сервісний') && t.status !== 'Закрито';
      if (STATE.slaFilter === 'REVIEW') return t.status === 'Очікує перевірки';
      if (STATE.slaFilter === 'CLOSED') return t.status === 'Закрито';
      return true;
    });

    const selected = tickets.find((t) => t.id === STATE.selectedSlaId) || tickets[0] || null;
    if (selected) STATE.selectedSlaId = selected.id;

    root.innerHTML = `
      ${renderRoleSwitcherHtml()}
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
        <div class="sub-tabs" style="margin-bottom:0;">
          <button type="button" class="sub-tab ${STATE.slaFilter === 'ACTIVE' ? 'active' : ''}" data-sf="ACTIVE">Активні (${allTickets.filter((t) => t.status !== 'Закрито').length})</button>
          <button type="button" class="sub-tab ${STATE.slaFilter === 'OP' ? 'active' : ''}" data-sf="OP">Операційний 24г</button>
          <button type="button" class="sub-tab ${STATE.slaFilter === 'SRV' ? 'active' : ''}" data-sf="SRV">Сервісний ремонт</button>
          <button type="button" class="sub-tab ${STATE.slaFilter === 'REVIEW' ? 'active' : ''}" data-sf="REVIEW">На перевірці</button>
          <button type="button" class="sub-tab ${STATE.slaFilter === 'CLOSED' ? 'active' : ''}" data-sf="CLOSED">Закриті</button>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-new-service-sla">+ Сервісний SLA</button>
      </div>

      <div class="split-view dlp-no-select">
        <div>
          <div class="card" style="padding: 14px;">
            <div class="card-head" style="margin-bottom: 10px;">
              <h2 class="card-title">Тікети за фільтром (${tickets.length})</h2>
              <span class="pill">2 контури</span>
            </div>
            ${tickets.map((t) => `
              <div class="ticket-row ${selected && selected.id === t.id ? 'selected' : ''}" data-tid="${t.id}">
                <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:4px;">
                  <strong class="mono" style="font-size:12px;">${escapeHtml(t.id)}</strong>
                  <span class="pill ${t.status === 'Закрито' ? 'ok' : t.crit ? 'crit' : 'warn'}">${escapeHtml(t.status)}</span>
                </div>
                <div style="font-weight:600; font-size:13px; margin-bottom:4px;">${escapeHtml(t.store)}</div>
                <div class="muted" style="font-size:12px;">${escapeHtml(t.issue)}</div>
                <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">
                  <span class="pill">${escapeHtml(t.contour)}</span>
                  ${t.recidive ? '<span class="pill crit">РЕЦИДИВ</span>' : ''}
                  ${t.photoAfter ? '<span class="pill ok">Фото «Після» є</span>' : ''}
                </div>
              </div>
            `).join('') || '<p class="muted">Тікетів у цій категорії немає.</p>'}
          </div>
        </div>

        <div class="card">
          ${selected ? `
            <div class="card-head">
              <div>
                <div class="mono muted" style="font-size:12px;">${escapeHtml(selected.id)} · ${escapeHtml(selected.contour)}</div>
                <h2 class="card-title" style="margin-top:4px;">${escapeHtml(selected.store)} — ${escapeHtml(selected.zone)}</h2>
              </div>
              <span class="pill ${selected.crit ? 'crit' : 'warn'}">Дедлайн: ${escapeHtml(selected.deadline)}</span>
            </div>
            <p style="margin-top:0;">${escapeHtml(selected.issue)}</p>
            ${selected.rejectReason ? `<div class="card" style="padding:10px 12px; border-color:var(--crit-border); background:var(--crit-soft); font-size:12.5px;"><strong>Причина повернення ревізором:</strong> ${escapeHtml(selected.rejectReason)}</div>` : ''}

            <div class="photo-pair">
              <div class="photo-slot">
                <strong style="font-size:12px;">Фотофіксація «ДО»</strong>
                ${selected.photoBefore ? `<img src="${selected.photoBefore}" alt="Фото До" />` : '<span class="muted" style="font-size:12px;">Зафіксовано під час аудиту / заявки</span>'}
              </div>
              <div class="photo-slot">
                <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
                  <strong style="font-size:12px;">Фотопідтвердження «ПІСЛЯ»</strong>
                  <label class="btn btn-sm" style="cursor:pointer;">
                    ${ICONS.camera} <span>Завантажити</span>
                    <input type="file" accept="image/*" capture="environment" id="sla-photo-after-input" class="hidden" />
                  </label>
                </div>
                ${selected.photoAfter ? `<img src="${selected.photoAfter}" alt="Фото Після" />` : '<span class="muted" style="font-size:12px;">Очікується фото після усунення від ТТ</span>'}
              </div>
            </div>

            <div class="field">
              <label for="sla-fix-comment">Звіт про виконані дії від ТТ / сервісного інженера</label>
              <textarea id="sla-fix-comment" class="input" placeholder="Опишіть виконані дії...">${escapeHtml(selected.comment || '')}</textarea>
            </div>

            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${selected.status !== 'Закрито' ? `
                <button type="button" class="btn btn-primary" id="btn-sla-fix">Відправити звіт «Після»</button>
              ` : ''}
              ${roleMeta.canReviewSla && selected.status !== 'Закрито' ? `
                <button type="button" class="btn btn-ok" id="btn-sla-approve">${ICONS.check} Прийняти (Закрити SLA)</button>
                <button type="button" class="btn btn-crit" id="btn-sla-reject">Повернути на доопрацювання</button>
              ` : ''}
            </div>
          ` : '<p class="muted">Оберіть тікет зі списку ліворуч.</p>'}
        </div>
      </div>
    `;

    bindRoleSwitcher(root);

    $$('[data-sf]', root).forEach((b) => {
      b.addEventListener('click', () => {
        STATE.slaFilter = b.dataset.sf;
        renderSlaView(root);
      });
    });

    $$('[data-tid]', root).forEach((el) => {
      el.addEventListener('click', () => {
        STATE.selectedSlaId = el.dataset.tid;
        renderSlaView(root);
      });
    });

    const newSlaBtn = $('#btn-new-service-sla', root);
    if (newSlaBtn) {
      newSlaBtn.addEventListener('click', () => {
        const stores = STATE.data.stores || DEMO_DATA.stores;
        openModal('Нова заявка у Сервісний SLA (ремонт / ТО)', `
          <form id="form-create-sla">
            <div class="field">
              <label>Торгова точка</label>
              <select id="new-sla-store" class="input">${stores.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}</select>
            </div>
            <div class="field">
              <label>Вузол / Обладнання</label>
              <input id="new-sla-zone" class="input" required placeholder="Холодильне обладнання / Кавомашина / РРО" />
            </div>
            <div class="field">
              <label>Опис несправності</label>
              <textarea id="new-sla-issue" class="input" required placeholder="Деталі поломки, поточна температура, коди помилок..."></textarea>
            </div>
            <label style="display:flex; align-items:center; gap:8px; margin-bottom:14px; font-size:12.5px;">
              <input type="checkbox" id="new-sla-crit" checked /> Аварійний пріоритет [КРИТ] (ризик псування товару / зупинки ТТ)
            </label>
            <button type="submit" class="btn btn-primary btn-block">Створити сервісний тікет</button>
          </form>
        `);
        $('#form-create-sla').addEventListener('submit', async (e) => {
          e.preventDefault();
          const t = {
            id: 'SLA-2026-' + Math.floor(200 + Math.random() * 799),
            store: $('#new-sla-store').value,
            contour: 'Сервісний (ремонт)',
            zone: $('#new-sla-zone').value.trim(),
            issue: $('#new-sla-issue').value.trim(),
            status: 'Відкрито',
            crit: $('#new-sla-crit').checked,
            recidive: false,
            deadline: $('#new-sla-crit').checked ? '12 год (Аварія)' : '48 год',
            comment: '',
            photoBefore: '',
            photoAfter: ''
          };
          try { await RPC.call('createServiceSlaTicket', [STATE.session.token, t]); } catch (err) {}
          STATE.data.slaTickets.unshift(t);
          STATE.selectedSlaId = t.id;
          STATE.slaFilter = 'ACTIVE';
          closeModal();
          renderNav();
          renderSlaView(root);
          toast(`Сервісний тікет ${t.id} створено.`, 'ok');
        });
      });
    }

    const photoInp = $('#sla-photo-after-input', root);
    if (photoInp && selected) {
      photoInp.addEventListener('change', async () => {
        const file = photoInp.files && photoInp.files[0];
        if (!file) return;
        try {
          selected.photoAfter = await compressImage(file, 1100, 0.7);
          selected.comment = $('#sla-fix-comment').value;
          renderSlaView(root);
          toast('Фото «Після» стиснено та додано до звіту.', 'ok');
        } catch (err) { toast(err.message, 'crit'); }
      });
    }

    const fixBtn = $('#btn-sla-fix', root);
    if (fixBtn && selected) {
      fixBtn.addEventListener('click', async () => {
        const comment = $('#sla-fix-comment').value.trim();
        if (!comment) return toast('Додайте опис виконаних дій у коментар.', 'crit');
        try {
          await RPC.call('submitStoreFixFromWebApp', [STATE.session.token, {
            ticketId: selected.id,
            comment,
            photoAfter: selected.photoAfter || ''
          }]);
          selected.comment = comment;
          selected.status = 'Очікує перевірки';
          toast('Звіт «Після» передано на верифікацію ревізору.', 'ok');
          renderSlaView(root);
        } catch (err) { toast(err.message, 'crit'); }
      });
    }

    const appBtn = $('#btn-sla-approve', root);
    if (appBtn && selected) {
      appBtn.addEventListener('click', async () => {
        try {
          await RPC.call('reviewStoreFixItem', [STATE.session.token, selected.id, 'APPROVE', 'Перевірено та закрито в KONTUR v8.4']);
          selected.status = 'Закрито';
          toast(`Тікет ${selected.id} верифіковано та закрито.`, 'ok');
          renderNav();
          renderSlaView(root);
        } catch (err) { toast(err.message, 'crit'); }
      });
    }

    const rejBtn = $('#btn-sla-reject', root);
    if (rejBtn && selected) {
      rejBtn.addEventListener('click', () => {
        openModal(`Повернення ${selected.id} на доопрацювання`, `
          <form id="form-reject-sla">
            <div class="field">
              <label>Зауваження ревізора для керуючого ТТ *</label>
              <textarea id="reject-sla-reason" class="input" required placeholder="Наприклад: На фото видно лише верхню полицю, надайте фото ротації нижнього ярусу..."></textarea>
            </div>
            <button type="submit" class="btn btn-crit btn-block">Повернути тікет у ТТ</button>
          </form>
        `);
        $('#form-reject-sla').addEventListener('submit', async (e) => {
          e.preventDefault();
          const reason = $('#reject-sla-reason').value.trim();
          try { await RPC.call('reviewStoreFixItem', [STATE.session.token, selected.id, 'REJECT', reason]); } catch (err) {}
          selected.status = 'Доопрацювання';
          selected.rejectReason = reason;
          closeModal();
          renderNav();
          renderSlaView(root);
          toast('Тікет повернуто в ТТ із зауваженням ревізора.', 'ok');
        });
      });
    }
  }

  // ==================== 3. Executive Dashboard View ====================
  function renderDashboardView(root) {
    const d = STATE.data.dashboard || DEMO_DATA.dashboard;
    const activeSla = (STATE.data.slaTickets || []).filter((t) => t.status !== 'Закрито').length;
    root.innerHTML = `
      ${renderRoleSwitcherHtml()}
      <div class="dlp-no-select">
        <div class="grid-4" style="margin-bottom:16px;">
          <div class="kpi-card">
            <div class="kpi-label">Середній рейтинг ТТ</div>
            <div class="kpi-value text-ok">${d.avgScore}%</div>
            <div class="kpi-sub">Ціль мережі ≥ 85%</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Відкриті SLA</div>
            <div class="kpi-value text-warn">${activeSla}</div>
            <div class="kpi-sub">Операційний + Сервісний</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Стоп-фактори [КРИТ]</div>
            <div class="kpi-value text-crit">${d.critCount}</div>
            <div class="kpi-sub">Потребують ескалації</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Середній MTTR</div>
            <div class="kpi-value">${d.mttrHours} год</div>
            <div class="kpi-sub">Час закриття порушень</div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Рейтинг торгових точок та Loss Prevention</h2>
              <p class="card-desc">Консолідована матриця стандартів за 4 контурами контролю (захищено контуром DLP).</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>Торгова точка</th><th>Рейтинг</th><th>Крит</th><th>Активні SLA</th><th>Втрати інв.</th><th>Зона ризику</th></tr>
              </thead>
              <tbody>
                ${(d.storesRank || []).map((r) => `
                  <tr>
                    <td><strong>${escapeHtml(r.store)}</strong></td>
                    <td class="mono">${r.score}%</td>
                    <td class="mono ${r.crit ? 'text-crit' : ''}">${r.crit}</td>
                    <td class="mono">${r.sla}</td>
                    <td class="mono">${escapeHtml(r.invLoss)}</td>
                    <td><span class="pill ${r.score >= 85 && !r.crit ? 'ok' : r.crit ? 'crit' : 'warn'}">${r.score >= 85 && !r.crit ? 'Зелена' : r.crit ? 'Ризик' : 'Увага'}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    bindRoleSwitcher(root);
  }

  // ==================== 4. Night Revision View (Restored 3-Stage Workflow) ====================
  function renderInventoryView(root) {
    const stores = STATE.data.stores || DEMO_DATA.stores;
    const stopFailures = REVISION_ADMISSION_GATES.filter((g) => g.stopFactor && !STATE.admissionChecks[g.id]);
    const warnFailures = REVISION_ADMISSION_GATES.filter((g) => !g.stopFactor && !STATE.admissionChecks[g.id]);
    const isAdmitted = stopFailures.length === 0;

    let shortageSum = 0, surplusSum = 0;
    LOSS_NODES_12.forEach((n) => {
      const v = parseFloat(STATE.lossNodeValues[n.id] || 0);
      if (!isNaN(v)) {
        if (v < 0) shortageSum += v;
        else surplusSum += v;
      }
    });
    const netNodesSum = Math.round((shortageSum + surplusSum) * 100) / 100;

    root.innerHTML = `
      ${renderRoleSwitcherHtml()}
      <div class="sub-tabs">
        <button type="button" class="sub-tab ${STATE.invSubTab === 'admission' ? 'active' : ''}" data-inv-tab="admission">1. Допуск до ревізії (Антифрод-ворота)</button>
        <button type="button" class="sub-tab ${STATE.invSubTab === 'cutoff' ? 'active' : ''}" data-inv-tab="cutoff">2. Відсічка та 12 вузлів втрат</button>
        <button type="button" class="sub-tab ${STATE.invSubTab === 'post' ? 'active' : ''}" data-inv-tab="post">3. Післяревізійний розбір та реєстр</button>
      </div>

      <div class="dlp-no-select">
        ${STATE.invSubTab === 'admission' ? `
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Чек-лист допуску ТТ до нічної інвентаризації</h2>
                <p class="card-desc">Перевірка закриття первинного обліку та ізоляції списань до початку фактичного перерахунку.</p>
              </div>
              <span class="pill ${isAdmitted ? 'ok' : 'crit'}">${isAdmitted ? 'ДОПУЩЕНО ДО ПЕРЕРАХУНКУ' : `СТОП-РЕВІЗІЯ (Блокерів: ${stopFailures.length})`}</span>
            </div>

            <div class="grid-2">
              <div class="field">
                <label>Торгова точка *</label>
                <select id="adm-store" class="input">${stores.map((s) => `<option>${escapeHtml(s)}</option>`).join('')}</select>
              </div>
              <div class="field">
                <label>Старший ревізійної групи / МВО</label>
                <input id="adm-lead" class="input" type="text" placeholder="ПІБ ревізора та присутньої МВО" value="${escapeHtml(STATE.session.user.name)}" />
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
              ${REVISION_ADMISSION_GATES.map((g) => `
                <label class="crit-item ${STATE.admissionChecks[g.id] ? 'is-yes' : 'is-no'}" style="margin-bottom:0; display:flex; align-items:center; justify-content:space-between; gap:10px; cursor:pointer;">
                  <div style="display:flex; align-items:center; gap:10px;">
                    <input type="checkbox" data-adm-gate="${g.id}" ${STATE.admissionChecks[g.id] ? 'checked' : ''} />
                    <span style="font-size:13px; font-weight:500;">${escapeHtml(g.title)}</span>
                  </div>
                  <span class="pill ${g.stopFactor ? 'crit' : 'warn'}">${g.stopFactor ? 'БЛОКЕР' : 'КОНТРОЛЬ'}</span>
                </label>
              `).join('')}
            </div>

            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
              <div class="muted" style="font-size:12px;">
                ${isAdmitted
                  ? (warnFailures.length ? `Допуск із зауваженням (${warnFailures.length} некритичний пункт).` : 'Усі 6 передумов виконані. Дозволено фіксувати відсічку.')
                  : 'Виявлено блокуючі порушення! Старт перерахунку заборонено до усунення або рішення Головного ревізора.'}
              </div>
              <button type="button" id="btn-save-admission" class="btn ${isAdmitted ? 'btn-primary' : 'btn-crit'}">
                ${isAdmitted ? 'Зафіксувати ДОПУСК → Перейти до відсічки' : 'Оформити АКТ ВІДМОВИ (Стоп-ревізія)'}
              </button>
            </div>
          </div>
        ` : ''}

        ${STATE.invSubTab === 'cutoff' ? `
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Антифрод-відсічка лічильників та матриця 12 вузлів втрат</h2>
                <p class="card-desc">Введіть відхилення План/Факт (1С vs Факт, грн: мінус = нестача, плюс = надлишок) по кожному вузлу гастромаркету.</p>
              </div>
              <span class="pill ${netNodesSum < 0 ? 'crit' : 'ok'} mono">Сальдо: ${netNodesSum > 0 ? '+' : ''}${netNodesSum} грн</span>
            </div>

            <form id="form-inv">
              <div class="grid-4" style="margin-bottom:12px;">
                <div class="field">
                  <label>Торгова точка *</label>
                  <select id="inv-store" class="input">${stores.map((s) => `<option>${escapeHtml(s)}</option>`).join('')}</select>
                </div>
                <div class="field">
                  <label>Z-звіт / Готівка РРО (грн)</label>
                  <input id="inv-rro" class="input mono" type="number" step="0.01" placeholder="18450.00" required />
                </div>
                <div class="field">
                  <label>Лічильник кавомашини (порц.)</label>
                  <input id="inv-coffee" class="input mono" type="number" placeholder="14520" required />
                </div>
                <div class="field">
                  <label>Водомір води на розлив (л)</label>
                  <input id="inv-water" class="input mono" type="number" placeholder="8310" required />
                </div>
              </div>

              <div class="node-grid">
                ${LOSS_NODES_12.map((n) => `
                  <div class="field" style="margin-bottom:0;">
                    <label>${escapeHtml(n.label)} (+/- грн)</label>
                    <input class="input mono" type="number" step="0.01" data-loss-node="${n.id}" placeholder="0.00" value="${escapeHtml(STATE.lossNodeValues[n.id] || '')}" />
                  </div>
                `).join('')}
              </div>

              <div class="grid-3" style="margin-bottom:14px;">
                <div class="kpi-card"><div class="kpi-label">Валова нестача (-)</div><div class="kpi-value text-crit" id="inv-kpi-short">${shortageSum.toFixed(2)} ₴</div></div>
                <div class="kpi-card"><div class="kpi-label">Валовий надлишок (+)</div><div class="kpi-value text-warn" id="inv-kpi-surp">+${surplusSum.toFixed(2)} ₴</div></div>
                <div class="kpi-card"><div class="kpi-label">Чистий підсумок акта</div><div class="kpi-value ${netNodesSum < 0 ? 'text-crit' : 'text-ok'}" id="inv-kpi-net">${netNodesSum.toFixed(2)} ₴</div></div>
              </div>

              <div class="field">
                <label>Коментар ревізора / виявлені схеми та аномалії</label>
                <input id="inv-note" class="input" type="text" placeholder="Деталізація по пивних кегах, ваговій рибі, акцизу..." />
              </div>
              <button type="submit" class="btn btn-primary">Зафіксувати акт ревізії та передати у післяревізійний блок</button>
            </form>
          </div>
        ` : ''}

        ${STATE.invSubTab === 'post' ? `
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Післяревізійний розбір: пересорти, норми убутку та рішення по МВО</h2>
                <p class="card-desc">Розрахунок фінальної суми до утримання після заліку документально підтвердженого пересорту.</p>
              </div>
            </div>
            <form id="form-post-rev" style="margin-bottom:18px;">
              <div class="grid-4">
                <div class="field">
                  <label>Торгова точка</label>
                  <select id="post-store" class="input">${stores.map((s) => `<option>${escapeHtml(s)}</option>`).join('')}</select>
                </div>
                <div class="field">
                  <label>Валове відхилення (+/- грн)</label>
                  <input id="post-gross" class="input mono" type="number" step="0.01" value="${netNodesSum || -4820}" required />
                </div>
                <div class="field">
                  <label>Залік пересорту (+ грн)</label>
                  <input id="post-resort" class="input mono" type="number" step="0.01" value="1150" />
                </div>
                <div class="field">
                  <label>Норма природного списання (+ грн)</label>
                  <input id="post-norm" class="input mono" type="number" step="0.01" value="900" />
                </div>
              </div>
              <div class="field">
                <label>Пояснювальна МВО та висновок Служби безпеки / Головного ревізора</label>
                <input id="post-note" class="input" type="text" required placeholder="Підстава заліку пересорту, графік утримання або передача в СБ..." />
              </div>
              <button type="submit" class="btn btn-primary">Затвердити післяревізійне рішення</button>
            </form>

            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Акт №</th><th>Дата</th><th>Торгова точка</th><th>Допуск</th><th>Валове</th><th>Пересорт</th><th>Норма</th><th>До утримання МВО</th><th>Статус</th></tr>
                </thead>
                <tbody>
                  ${(STATE.data.revisions || []).map((r) => `
                    <tr>
                      <td class="mono">${escapeHtml(r.id)}</td>
                      <td class="mono">${escapeHtml(r.date)}</td>
                      <td><strong>${escapeHtml(r.store)}</strong></td>
                      <td><span class="pill ${r.admission.includes('Відмова') ? 'crit' : 'ok'}">${escapeHtml(r.admission)}</span></td>
                      <td class="mono text-crit">${r.grossDiff} ₴</td>
                      <td class="mono">+${r.resortOffset} ₴</td>
                      <td class="mono">+${r.normWriteoff} ₴</td>
                      <td class="mono ${r.netMbo < 0 ? 'text-crit' : 'text-ok'}"><strong>${r.netMbo} ₴</strong></td>
                      <td><span class="pill">${escapeHtml(r.status)}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    bindRoleSwitcher(root);

    $$('[data-inv-tab]', root).forEach((b) => {
      b.addEventListener('click', () => {
        STATE.invSubTab = b.dataset.invTab;
        renderInventoryView(root);
      });
    });

    $$('[data-adm-gate]', root).forEach((cb) => {
      cb.addEventListener('change', () => {
        STATE.admissionChecks[cb.dataset.admGate] = cb.checked;
        renderInventoryView(root);
      });
    });

    const admBtn = $('#btn-save-admission', root);
    if (admBtn) {
      admBtn.addEventListener('click', async () => {
        const store = $('#adm-store').value;
        const payload = { store, lead: $('#adm-lead').value, admitted: isAdmitted, gates: STATE.admissionChecks };
        try { await RPC.call('submitInventoryAdmissionFromWebApp', [STATE.session.token, payload]); } catch (e) {}
        if (isAdmitted) {
          toast(`Допуск ТТ (${store}) зафіксовано. Перехід до відсічки.`, 'ok');
          STATE.invSubTab = 'cutoff';
          renderInventoryView(root);
        } else {
          STATE.data.revisions.unshift({
            id: 'REV-STOP-' + Math.floor(100 + Math.random() * 899),
            date: new Date().toLocaleDateString('uk-UA'),
            store,
            admission: 'Відмова (Стоп)',
            grossDiff: 0, resortOffset: 0, normWriteoff: 0, netMbo: 0,
            status: 'Ескалація СБ'
          });
          toast(`Оформлено СТОП-РЕВІЗІЮ по ${store}. Сповіщення відправлено.`, 'crit');
          STATE.invSubTab = 'post';
          renderInventoryView(root);
        }
      });
    }

    $$('[data-loss-node]', root).forEach((inp) => {
      inp.addEventListener('input', () => {
        STATE.lossNodeValues[inp.dataset.lossNode] = inp.value;
        let sh = 0, su = 0;
        LOSS_NODES_12.forEach((n) => {
          const v = parseFloat(STATE.lossNodeValues[n.id] || 0);
          if (!isNaN(v)) { if (v < 0) sh += v; else su += v; }
        });
        const net = sh + su;
        const elS = $('#inv-kpi-short'); if (elS) elS.textContent = sh.toFixed(2) + ' ₴';
        const elP = $('#inv-kpi-surp'); if (elP) elP.textContent = '+' + su.toFixed(2) + ' ₴';
        const elN = $('#inv-kpi-net'); if (elN) { elN.textContent = net.toFixed(2) + ' ₴'; elN.className = 'kpi-value ' + (net < 0 ? 'text-crit' : 'text-ok'); }
      });
    });

    const invForm = $('#form-inv', root);
    if (invForm) {
      invForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const store = $('#inv-store').value;
        try {
          await RPC.call('submitInventoryResultFromWebApp', [STATE.session.token, {
            store,
            rro: $('#inv-rro').value,
            coffeeCounter: $('#inv-coffee').value,
            waterCounter: $('#inv-water').value,
            diffSum: netNodesSum,
            nodes: STATE.lossNodeValues,
            note: $('#inv-note').value
          }]);
          toast('Відсічку та матрицю 12 вузлів збережено. Перехід до післяревізійного розбору.', 'ok');
          STATE.invSubTab = 'post';
          renderInventoryView(root);
        } catch (err) { toast(err.message, 'crit'); }
      });
    }

    const postForm = $('#form-post-rev', root);
    if (postForm) {
      postForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const gross = parseFloat($('#post-gross').value || 0);
        const resort = Math.abs(parseFloat($('#post-resort').value || 0));
        const norm = Math.abs(parseFloat($('#post-norm').value || 0));
        const netMbo = gross < 0 ? Math.min(0, Math.round((gross + resort + norm) * 100) / 100) : 0;
        const rec = {
          id: 'REV-2026-' + Math.floor(100 + Math.random() * 899),
          date: new Date().toLocaleDateString('uk-UA'),
          store: $('#post-store').value,
          admission: 'Допущено',
          grossDiff: gross,
          resortOffset: resort,
          normWriteoff: norm,
          netMbo,
          status: netMbo < 0 ? 'До утримання з МВО' : 'Закрито (В нормі)',
          mboNote: $('#post-note').value.trim()
        };
        try { await RPC.call('submitPostInventoryResolution', [STATE.session.token, rec]); } catch (err) {}
        STATE.data.revisions.unshift(rec);
        STATE.lossNodeValues = {};
        renderInventoryView(root);
        toast(`Післяревізійне рішення збережено (До утримання: ${netMbo} грн).`, 'ok');
      });
    }
  }

  // ==================== 5. Fixed Assets View (Restored Store Selector & 1-Click Service SLA) ====================
  function renderAssetsView(root) {
    const stores = STATE.data.stores || DEMO_DATA.stores;
    const allAssets = STATE.data.assets || [];
    const assets = STATE.ozStoreFilter === 'ALL' ? allAssets : allAssets.filter((a) => a.store === STATE.ozStoreFilter);

    root.innerHTML = `
      ${renderRoleSwitcherHtml()}
      <div class="card dlp-no-select">
        <div class="card-head">
          <div>
            <h2 class="card-title">Паспортний реєстр основних засобів (ОЗ) та радар ТО</h2>
            <p class="card-desc">Облік торгового обладнання з прив’язкою до ТТ та миттєвим запуском сервісного тікета SLA.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <select id="oz-filter-store" class="input" style="width:auto; padding:6px 10px; font-size:12px;">
              <option value="ALL">Усі ТТ (${allAssets.length})</option>
              ${stores.map((s) => `<option value="${escapeHtml(s)}" ${STATE.ozStoreFilter === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-sm btn-primary" id="btn-add-oz">+ Додати ОЗ</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>ID</th><th>Торгова точка</th><th>Обладнання</th><th>Серійний №</th><th>Наступне ТО</th><th>Статус</th><th>Дія</th></tr>
            </thead>
            <tbody>
              ${assets.map((a) => `
                <tr>
                  <td class="mono">${escapeHtml(a.id)}</td>
                  <td>${escapeHtml(a.store)}</td>
                  <td><strong>${escapeHtml(a.name)}</strong></td>
                  <td class="mono muted">${escapeHtml(a.serial)}</td>
                  <td class="mono ${a.nextService === 'Прострочено' ? 'text-crit' : ''}">${escapeHtml(a.nextService)}</td>
                  <td><span class="pill ${a.status === 'Справний' ? 'ok' : a.status === 'В ремонті' ? 'crit' : 'warn'}">${escapeHtml(a.status)}</span></td>
                  <td><button type="button" class="btn btn-sm" data-oz-sla="${escapeHtml(a.id)}">⚡ В Сервісний SLA</button></td>
                </tr>
              `).join('') || '<tr><td colspan="7" class="muted">Об’єктів ОЗ для обраної ТТ немає.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    bindRoleSwitcher(root);

    $('#oz-filter-store', root).addEventListener('change', (e) => {
      STATE.ozStoreFilter = e.target.value;
      renderAssetsView(root);
    });

    $('#btn-add-oz', root).addEventListener('click', () => {
      openModal('Новий об’єкт основних засобів (ОЗ)', `
        <form id="form-new-oz">
          <div class="field">
            <label>Торгова точка *</label>
            <select id="oz-store" class="input">${stores.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}</select>
          </div>
          <div class="field"><label>Назва обладнання *</label><input id="oz-name" class="input" required placeholder="Холодильна вітрина, кавомашина, ваги..." /></div>
          <div class="field"><label>Інвентарний / Серійний номер *</label><input id="oz-serial" class="input mono" required placeholder="SN-2026-001" /></div>
          <div class="field"><label>Планова дата наступного ТО</label><input id="oz-next" class="input mono" placeholder="15.06.2027" value="01.06.2027" /></div>
          <button type="submit" class="btn btn-primary btn-block">Зберегти в паспортний реєстр</button>
        </form>
      `);
      $('#form-new-oz').addEventListener('submit', async (e) => {
        e.preventDefault();
        const item = {
          id: 'OZ-' + Math.floor(100 + Math.random() * 900),
          store: $('#oz-store').value,
          name: $('#oz-name').value.trim(),
          serial: $('#oz-serial').value.trim(),
          status: 'Справний',
          nextService: $('#oz-next').value.trim() || 'За графіком'
        };
        try { await RPC.call('addOzRegistryItem', [STATE.session.token, item]); } catch (err) {}
        STATE.data.assets.unshift(item);
        closeModal();
        renderAssetsView(root);
        toast(`Об’єкт ${item.id} прив’язано до ${item.store}.`, 'ok');
      });
    });

    $$('[data-oz-sla]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        const asset = (STATE.data.assets || []).find((x) => x.id === btn.dataset.ozSla);
        if (!asset) return;
        openModal(`Сервісний SLA для ${asset.id}`, `
          <form id="form-oz-to-sla">
            <p class="muted" style="margin-top:0; font-size:12.5px;"><strong>${escapeHtml(asset.store)}</strong> · ${escapeHtml(asset.name)} (${escapeHtml(asset.serial)})</p>
            <div class="field">
              <label>Опис поломки / симптомів *</label>
              <textarea id="oz-sla-desc" class="input" required placeholder="Компресор не тримає температуру, помилка датчика, потрібне ТО..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Відкрити сервісний тікет SLA</button>
          </form>
        `);
        $('#form-oz-to-sla').addEventListener('submit', async (e) => {
          e.preventDefault();
          asset.status = 'В ремонті';
          const ticket = {
            id: 'SLA-SRV-' + Math.floor(100 + Math.random() * 899),
            store: asset.store,
            contour: 'Сервісний (ремонт)',
            zone: `${asset.name} [${asset.serial}]`,
            issue: $('#oz-sla-desc').value.trim(),
            status: 'Відкрито',
            crit: true,
            recidive: false,
            deadline: '24 год (Сервіс ОЗ)',
            comment: '',
            photoBefore: '',
            photoAfter: ''
          };
          try { await RPC.call('createServiceSlaTicket', [STATE.session.token, ticket]); } catch (err) {}
          STATE.data.slaTickets.unshift(ticket);
          STATE.selectedSlaId = ticket.id;
          closeModal();
          renderNav();
          toast(`Створено сервісний тікет ${ticket.id}. Статус ОЗ змінено на «В ремонті».`, 'ok');
          switchTab('sla');
        });
      });
    });
  }

  // ==================== 6. Corporate LMS View (3 Tracks + Interactive Twin-Cases + DLP No-Select) ====================
  function renderLmsView(root) {
    const roleMeta = getRoleMeta();
    const allStaff = STATE.data.lms || [];
    const staff = STATE.lmsTrackFilter === 'ALL' ? allStaff : allStaff.filter((s) => s.role === STATE.lmsTrackFilter);

    root.innerHTML = `
      ${renderRoleSwitcherHtml()}
      <div class="sub-tabs">
        <button type="button" class="sub-tab ${STATE.lmsSubTab === 'tracks' ? 'active' : ''}" data-lms-tab="tracks">1. Карта адаптації 30 днів (3 треки)</button>
        <button type="button" class="sub-tab ${STATE.lmsSubTab === 'quiz' ? 'active' : ''}" data-lms-tab="quiz">2. Стрес-тест та кейси-«близнюки» (DLP)</button>
      </div>

      <div class="dlp-no-select">
        ${STATE.lmsSubTab === 'tracks' ? `
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Корпоративна LMS · 30-денна карта стажування</h2>
                <p class="card-desc">Контроль проходження 3 професійних треків та допуск до самостійних змін.</p>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${['ALL', 'Касир-продавець', 'Старший зміни', 'Керуючий ТТ'].map((tr) => `
                  <button type="button" class="btn btn-sm ${STATE.lmsTrackFilter === tr ? 'btn-primary' : ''}" data-lms-tr="${escapeHtml(tr)}">${tr === 'ALL' ? 'Усі треки' : escapeHtml(tr)}</button>
                `).join('')}
              </div>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Співробітник</th><th>Трек (Роль)</th><th>ТТ</th><th>День</th><th>Поточний етап</th><th>Бал тесту</th><th>Статус</th>${roleMeta.canAttestLms ? '<th>Атестація</th>' : ''}</tr>
                </thead>
                <tbody>
                  ${staff.map((s) => `
                    <tr>
                      <td><strong>${escapeHtml(s.name)}</strong></td>
                      <td>${escapeHtml(s.role)}</td>
                      <td>${escapeHtml(s.store)}</td>
                      <td class="mono">${s.day}/30</td>
                      <td>${escapeHtml(s.stage)}</td>
                      <td class="mono">${escapeHtml(s.score)}</td>
                      <td><span class="pill ${s.status === 'Допущено' ? 'ok' : 'warn'}">${escapeHtml(s.status)}</span></td>
                      ${roleMeta.canAttestLms ? `
                        <td>
                          ${s.status !== 'Допущено'
                            ? `<button type="button" class="btn btn-sm btn-ok" data-attest="${escapeHtml(s.id)}">✓ Допустити</button>`
                            : '<span class="muted" style="font-size:12px;">Атестовано</span>'}
                        </td>
                      ` : ''}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}

        ${STATE.lmsSubTab === 'quiz' ? `
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">Антифрод стрес-тест · Кейси-«близнюки»</h2>
                <p class="card-desc">Копіювання питань, контекстне меню та скріншоти на цьому екрані заблоковані політикою DLP (прохідний бал ≥ 75%).</p>
              </div>
              <span class="pill ${roleMeta.allowScreenshot ? 'warn' : 'ok'}">${roleMeta.allowScreenshot ? 'DLP Аудит' : 'DLP Захист активний'}</span>
            </div>

            ${LMS_TWIN_CASES.map((q, idx) => `
              <div class="crit-item ${STATE.lmsQuizResult ? (STATE.lmsAnswers[q.id] === q.correct ? 'is-yes' : 'is-no') : ''}">
                <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:6px;">
                  <strong style="font-size:13.5px;">${idx + 1}. ${escapeHtml(q.question)}</strong>
                  <span class="pill">${escapeHtml(q.track)}</span>
                </div>
                <div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
                  ${q.options.map((opt, oi) => `
                    <label style="display:flex; align-items:flex-start; gap:8px; padding:8px 10px; border-radius:6px; border:1px solid var(--border); background:var(--surface); cursor:pointer; font-size:13px;">
                      <input type="radio" name="lms_${q.id}" data-q="${q.id}" value="${oi}" ${STATE.lmsAnswers[q.id] === oi ? 'checked' : ''} />
                      <span>${escapeHtml(opt)}</span>
                    </label>
                  `).join('')}
                </div>
                ${STATE.lmsQuizResult ? `
                  <div style="margin-top:8px; font-size:12px; color:${STATE.lmsAnswers[q.id] === q.correct ? 'var(--ok)' : 'var(--crit)'};">
                    <strong>Регламент KONTUR:</strong> ${escapeHtml(q.rule)}
                  </div>
                ` : ''}
              </div>
            `).join('')}

            <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-top:14px;">
              <div>
                ${STATE.lmsQuizResult ? `
                  <strong class="${STATE.lmsQuizResult.passed ? 'text-ok' : 'text-crit'}">
                    Результат: ${STATE.lmsQuizResult.pct}% (${STATE.lmsQuizResult.right}/${LMS_TWIN_CASES.length}) — ${STATE.lmsQuizResult.passed ? 'СКЛАДЕНО (Допуск підтверджено)' : 'НЕ СКЛАДЕНО (Потрібна перездача)'}
                  </strong>
                ` : '<span class="muted" style="font-size:12.5px;">Оберіть відповіді на всі 4 практичні кейси.</span>'}
              </div>
              <div style="display:flex; gap:8px;">
                ${STATE.lmsQuizResult ? '<button type="button" class="btn" id="btn-reset-quiz">Скинути тест</button>' : ''}
                <button type="button" class="btn btn-primary" id="btn-submit-quiz">Перевірити та зберегти результат</button>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    bindRoleSwitcher(root);

    $$('[data-lms-tab]', root).forEach((b) => {
      b.addEventListener('click', () => {
        STATE.lmsSubTab = b.dataset.lmsTab;
        renderLmsView(root);
      });
    });

    $$('[data-lms-tr]', root).forEach((b) => {
      b.addEventListener('click', () => {
        STATE.lmsTrackFilter = b.dataset.lmsTr;
        renderLmsView(root);
      });
    });

    $$('[data-attest]', root).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const rec = (STATE.data.lms || []).find((x) => x.id === btn.dataset.attest);
        if (!rec) return;
        rec.status = 'Допущено';
        rec.day = 30;
        rec.stage = 'Завершено';
        try { await RPC.call('attestLmsCandidate', [STATE.session.token, rec.id]); } catch (e) {}
        renderLmsView(root);
        toast(`Співробітника ${rec.name} атестовано та допущено до зміни.`, 'ok');
      });
    });

    $$('[data-q]', root).forEach((rad) => {
      rad.addEventListener('change', () => {
        STATE.lmsAnswers[rad.dataset.q] = parseInt(rad.value, 10);
      });
    });

    const resetBtn = $('#btn-reset-quiz', root);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        STATE.lmsAnswers = {};
        STATE.lmsQuizResult = null;
        renderLmsView(root);
      });
    }

    const submitQuizBtn = $('#btn-submit-quiz', root);
    if (submitQuizBtn) {
      submitQuizBtn.addEventListener('click', async () => {
        if (Object.keys(STATE.lmsAnswers).length < LMS_TWIN_CASES.length) {
          return toast('Дайте відповідь на всі 4 кейси перед завершенням атестації.', 'crit');
        }
        let right = 0;
        LMS_TWIN_CASES.forEach((q) => { if (STATE.lmsAnswers[q.id] === q.correct) right++; });
        const pct = Math.round((right / LMS_TWIN_CASES.length) * 100);
        STATE.lmsQuizResult = { right, pct, passed: pct >= 75 };
        try {
          await RPC.call('submitLmsTestResult', [STATE.session.token, {
            user: STATE.session.user.email || STATE.session.user.name,
            scorePct: pct,
            passed: pct >= 75
          }]);
        } catch (e) {}
        renderLmsView(root);
        toast(`Тест завершено: ${pct}% (${pct >= 75 ? 'Складено' : 'Не складено'}).`, pct >= 75 ? 'ok' : 'crit');
      });
    }
  }

  // ==================== 7. System, RBAC, GAS Profiler & DLP Security Log View ====================
  function renderAdminView(root) {
    const roleMeta = getRoleMeta();
    if (!roleMeta.canManageSystem) {
      root.innerHTML = `<div class="card"><h2 class="card-title">Доступ обмежено</h2><p class="muted">Керування шлюзом, ролями та журналом DLP доступне лише Системному адміністратору та Головному ревізору.</p></div>`;
      return;
    }

    const apiUrl = getApiUrl();
    const hasNativeBridge = Boolean(window.KonturNativeBridge);

    root.innerHTML = `
      ${renderRoleSwitcherHtml()}
      <div class="grid-2">
        <div class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Профайлер шлюзу GAS API (Stage A Аудит)</h2>
              <p class="card-desc">Роздільний замір часу мережі/редиректу (t_total) та виконання скрипта (t_server).</p>
            </div>
            <button type="button" class="btn btn-sm btn-primary" id="btn-ping-api">⚡ Замір швидкості (Ping)</button>
          </div>
          <div class="table-wrap" style="max-height:210px; overflow-y:auto;">
            <table class="data-table">
              <thead>
                <tr><th>Час</th><th>Дія (Action)</th><th>Режим</th><th>t_total</th><th>t_server</th><th>Обсяг</th></tr>
              </thead>
              <tbody>
                ${STATE.telemetry.map((m) => `
                  <tr>
                    <td class="mono muted">${escapeHtml(m.ts)}</td>
                    <td class="mono">${escapeHtml(m.action)}</td>
                    <td><span class="pill ${m.ok ? 'ok' : 'crit'}">${escapeHtml(m.mode)}</span></td>
                    <td class="mono">${m.tTotalMs} мс</td>
                    <td class="mono">${m.tServerMs != null ? m.tServerMs + ' мс' : '—'}</td>
                    <td class="mono">${m.kb} КБ</td>
                  </tr>
                `).join('') || '<tr><td colspan="6" class="muted">Запитів у поточній сесії ще не зафіксовано.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">Периметр безпеки та URL Google Apps Script</h2>
          <p class="card-desc">Версія схеми: <strong class="mono">v${CFG.SCHEMA_VERSION}</strong> · Нативний Android FLAG_SECURE міст: <strong class="${hasNativeBridge ? 'text-ok' : 'text-warn'}">${hasNativeBridge ? 'Активний (APK)' : 'Веб-режим (DLP браузера)'}</strong></p>
          <div class="field" style="margin-top:12px;">
            <label for="admin-api-url">URL корпоративного шлюзу (/exec)</label>
            <input id="admin-api-url" class="input mono" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(apiUrl)}" />
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" id="btn-save-api" class="btn btn-primary">Зберегти URL</button>
            <button type="button" id="btn-clear-api" class="btn">Скинути до базового</button>
            <button type="button" id="btn-logout-admin" class="btn btn-crit">Завершити сесію</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Керування користувачами та матриця ролей (RBAC)</h2>
            <p class="card-desc">Дозвіл на скріншоти всередині додатку мають виключно Системний адміністратор та Головний ревізор.</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Співробітник</th><th>Email</th><th>Роль у системі</th><th>Закріплена ТТ</th><th>Скріншоти</th><th>Статус</th><th>Дія</th></tr>
            </thead>
            <tbody>
              ${(STATE.data.users || []).map((u, idx) => {
                const rc = resolveRoleCode(u);
                const rm = ROLES[rc];
                return `
                  <tr>
                    <td><strong>${escapeHtml(u.name)}</strong></td>
                    <td class="mono">${escapeHtml(u.email)}</td>
                    <td>${escapeHtml(rm.label)}</td>
                    <td>${escapeHtml(u.store || 'Всі ТТ')}</td>
                    <td><span class="pill ${rm.allowScreenshot ? 'warn' : 'ok'}">${rm.allowScreenshot ? 'Дозволено (Аудит)' : 'Заблоковано'}</span></td>
                    <td><span class="pill ${u.status === 'Активний' ? 'ok' : 'warn'}">${escapeHtml(u.status)}</span></td>
                    <td>
                      <button type="button" class="btn btn-sm" data-toggle-user="${idx}">
                        ${u.status === 'Активний' ? 'Призупинити' : 'Активувати'}
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Журнал подій безпеки та DLP-аудиту (${STATE.securityLog.length})</h2>
            <p class="card-desc">Фіксація спроб скріншотів, копіювання закритих модулів, входів та перемикання ролей.</p>
          </div>
          <button type="button" class="btn btn-sm" id="btn-sim-screen">Тест події скріншоту</button>
        </div>
        <div class="table-wrap" style="max-height:220px; overflow-y:auto;">
          <table class="data-table">
            <thead>
              <tr><th>ID</th><th>Час</th><th>Тип події</th><th>Користувач</th><th>Роль</th><th>Екран</th><th>Деталі</th></tr>
            </thead>
            <tbody>
              ${STATE.securityLog.map((ev) => `
                <tr>
                  <td class="mono">${escapeHtml(ev.id)}</td>
                  <td class="mono muted">${escapeHtml(ev.ts)}</td>
                  <td><span class="pill ${ev.type.includes('BLOCKED') || ev.type.includes('ATTEMPT') ? 'crit' : 'warn'}">${escapeHtml(ev.type)}</span></td>
                  <td class="mono">${escapeHtml(ev.user)}</td>
                  <td>${escapeHtml(ev.role)}</td>
                  <td class="mono">${escapeHtml(ev.screen)}</td>
                  <td>${escapeHtml(ev.details)}</td>
                </tr>
              `).join('') || '<tr><td colspan="7" class="muted">Інцидентів безпеки не зафіксовано.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    bindRoleSwitcher(root);

    $('#btn-ping-api', root).addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Замір...';
      try {
        await RPC.call('pingGatewayHealth', []);
        toast('Тестовий замір шлюзу v8.4 виконано.', 'ok');
      } catch (err) {
        try {
          await RPC.call('getPublicStoresForRegister', []);
          toast('Шлюз відповідає (режим сумісності v8.3). Оновіть doPost до v8.4 для точного t_server.', 'info');
        } catch (err2) {
          toast('Помилка заміру: ' + err2.message, 'crit');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = '⚡ Замір швидкості (Ping)';
        renderAdminView(root);
      }
    });

    $('#btn-save-api', root).addEventListener('click', () => {
      const val = $('#admin-api-url').value.trim();
      localStorage.setItem(STORAGE_KEYS.API_OVERRIDE, val);
      recordSecurityEvent('API_URL_UPDATED', 'Оновлено адресу корпоративного шлюзу GAS', true);
      updateNetworkIndicator();
      toast('URL шлюзу збережено.', 'ok');
    });

    $('#btn-clear-api', root).addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEYS.API_OVERRIDE);
      updateNetworkIndicator();
      renderAdminView(root);
      toast('Відновлено штатний URL шлюзу KONTUR.', 'ok');
    });

    $$('[data-toggle-user]', root).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const u = STATE.data.users[parseInt(btn.dataset.toggleUser, 10)];
        if (!u) return;
        u.status = u.status === 'Активний' ? 'Призупинено' : 'Активний';
        try { await RPC.call('techManageUser', [STATE.session.token, u.email, u.status]); } catch (e) {}
        recordSecurityEvent('USER_STATUS_CHANGE', `${u.email} → ${u.status}`, true);
        renderAdminView(root);
        toast(`Статус ${u.name}: ${u.status}`, 'ok');
      });
    });

    $('#btn-sim-screen', root).addEventListener('click', () => {
      window.onKonturNativeScreenshot('manual-test-trigger');
      renderAdminView(root);
    });

    $('#btn-logout-admin', root).addEventListener('click', logout);
  }

  // ==================== Sync & Session Lifecycle ====================
  async function syncData(silent = false) {
    if (!STATE.session) return;
    try {
      const fresh = await RPC.call('getAppDataSecure', [STATE.session.token]);
      if (fresh && typeof fresh === 'object') {
        const normStores = normalizeStoresList(fresh.stores);
        STATE.data = Object.assign({}, STATE.data, fresh, normStores ? { stores: normStores } : {});
        saveCache(STATE.data);
        renderNav();
        renderView();
        if (!silent) toast('Дані синхронізовано з сервером.', 'ok');
      }
    } catch (err) {
      if (!silent) toast('Помилка синхронізації: ' + err.message, 'crit');
    }
  }

  function enterApp(session) {
    STATE.session = session;
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    $('#auth-screen').classList.add('hidden');
    $('#app-shell').classList.remove('hidden');

    const roleMeta = getRoleMeta();
    $('#user-name-pill').textContent = (session.user && session.user.isDemo)
      ? roleMeta.label
      : ((session.user && session.user.name) || roleMeta.label);

    const cached = loadCache();
    if (cached) STATE.data = Object.assign({}, STATE.data, cached);
    loadAuditDraft();

    if (!roleMeta.tabs.includes(STATE.activeTab)) {
      STATE.activeTab = roleMeta.tabs[0] || 'lms';
    }
    const meta = NAV_ITEMS.find((i) => i.id === STATE.activeTab);
    $('#topbar-title').textContent = meta ? meta.fullTitle : 'KONTUR';

    syncDlpPolicy();
    renderNav();
    renderView();
    updateNetworkIndicator();
    syncData(true);
  }

  function logout() {
    recordSecurityEvent('USER_LOGOUT', 'Сесію завершено, локальний кеш даних очищено', false);
    STATE.session = null;
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.removeItem('kontur_v83_session');
    localStorage.removeItem(STORAGE_KEYS.CACHE);
    localStorage.removeItem('kontur_v83_cache');
    $('#app-shell').classList.add('hidden');
    $('#auth-screen').classList.remove('hidden');
    $('#dlp-blur-shield').classList.add('hidden');
    syncDlpPolicy();
    updateNetworkIndicator();
  }

  // ==================== Initialization ====================
  function init() {
    loadSecurityLog();
    applyTheme(localStorage.getItem(STORAGE_KEYS.THEME) || localStorage.getItem('kontur_v83_theme') || 'dark');
    $('#btn-sync').innerHTML = ICONS.sync;
    $('#btn-install-pwa').innerHTML = ICONS.download;

    initPasswordToggles();
    initDlpListeners();
    syncDlpPolicy();

    RPC.call('getPublicStoresForRegister').then((rawStores) => {
      const stores = normalizeStoresList(rawStores) || DEMO_DATA.stores;
      STATE.data.stores = stores;
      const sel = $('#reg-store');
      if (sel) {
        sel.innerHTML = stores.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
      }
    }).catch(() => {
      const sel = $('#reg-store');
      if (sel) {
        sel.innerHTML = DEMO_DATA.stores.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
      }
    });

    $$('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        $$('[data-auth-tab]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.authTab;
        $('#form-login').classList.toggle('hidden', target !== 'login');
        $('#form-pin').classList.toggle('hidden', target !== 'pin');
        $('#form-register').classList.toggle('hidden', target !== 'register');
      });
    });

    $('#form-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const email = $('#login-email').value.trim();
        const res = await RPC.call('loginWithUserCredentials', [email, $('#login-pass').value]);
        const sess = normalizeSession(res, email);
        recordSecurityEvent('AUTH_LOGIN_OK', `Вхід за логіном (${email})`, false);
        enterApp(sess);
      } catch (err) {
        recordSecurityEvent('AUTH_LOGIN_FAIL', err.message, false);
        toast(err.message, 'crit');
      }
    });

    $('#form-pin').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await RPC.call('loginWithPin', [$('#login-pin').value.trim()]);
        const sess = normalizeSession(res, 'PIN-Ревізор');
        recordSecurityEvent('AUTH_PIN_OK', 'Вхід за Майстер-PIN', false);
        enterApp(sess);
      } catch (err) {
        recordSecurityEvent('AUTH_PIN_FAIL', err.message, false);
        toast(err.message, 'crit');
      }
    });

    $('#form-register').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await RPC.call('registerUserAccount', [{
          name: $('#reg-name').value.trim(),
          email: $('#reg-email').value.trim(),
          store: $('#reg-store').value,
          password: $('#reg-pass').value
        }]);
        toast('Заявку на реєстрацію відправлено адміністратору на верифікацію.', 'ok');
      } catch (err) { toast(err.message, 'crit'); }
    });

    $('#btn-demo-mode').addEventListener('click', async () => {
      const mockRes = await RPC.mock('loginDemoMode', []);
      recordSecurityEvent('DEMO_STAND_START', 'Запущено інтерактивний стенд v8.4', false);
      enterApp(normalizeSession(mockRes, 'chief@kontur.ua'));
      toast('Активовано стенд v8.4 (використовуйте панель ролей зверху для тесту прав та DLP).', 'ok');
    });

    $('#btn-config-api').addEventListener('click', () => {
      openModal('Підключення корпоративного шлюзу Google Apps Script', `
        <p class="muted" style="margin-top:0; font-size:12.5px;">Зміна URL шлюзу призначена для системного адміністратора під час розгортання мережі.</p>
        <div class="field">
          <label>GAS Web App URL (/exec)</label>
          <input id="modal-api-url" class="input mono" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(getApiUrl())}" />
        </div>
        <button type="button" id="modal-save-api" class="btn btn-primary btn-block">Зберегти підключення</button>
      `);
      $('#modal-save-api').addEventListener('click', () => {
        localStorage.setItem(STORAGE_KEYS.API_OVERRIDE, $('#modal-api-url').value.trim());
        updateNetworkIndicator();
        closeModal();
        toast('URL шлюзу оновлено.', 'ok');
      });
    });

    $('#btn-theme').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });
    $('#btn-sync').addEventListener('click', () => syncData(false));
    $('#btn-logout-sidebar').addEventListener('click', logout);
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal-root').addEventListener('click', (e) => { if (e.target.id === 'modal-root') closeModal(); });

    window.addEventListener('online', updateNetworkIndicator);
    window.addEventListener('offline', updateNetworkIndicator);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      STATE.deferredPrompt = e;
      $('#btn-install-pwa').classList.remove('hidden');
    });
    $('#btn-install-pwa').addEventListener('click', async () => {
      if (!STATE.deferredPrompt) return;
      STATE.deferredPrompt.prompt();
      await STATE.deferredPrompt.userChoice;
      STATE.deferredPrompt = null;
      $('#btn-install-pwa').classList.add('hidden');
    });

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.expiresAt || Date.now() < parsed.expiresAt) {
          enterApp(parsed);
          return;
        } else {
          localStorage.removeItem(STORAGE_KEYS.SESSION);
        }
      }
    } catch (e) {}
    updateNetworkIndicator();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
