/**
 * KONTUR v8.3 PWA — Linear Graphite · Titanium Ice
 * Dual-Mode RPC (GitHub Pages HTTPS JSON Gateway + GAS google.script.run fallback + Offline Demo)
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    SESSION: 'kontur_v83_session',
    CACHE: 'kontur_v83_cache',
    DRAFT_AUDIT: 'kontur_v83_draft_audit',
    THEME: 'kontur_v83_theme',
    API_OVERRIDE: 'kontur_v83_api_url'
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
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
  };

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

  const NAV_ITEMS = [
    { id: 'audit', label: 'Аудит', fullTitle: 'Операційний Аудит ТТ', icon: 'audit', mobile: true },
    { id: 'sla', label: 'SLA ТТ', fullTitle: 'Двоконтурний SLA та фотоконтроль', icon: 'sla', mobile: true },
    { id: 'dashboard', label: 'Дашборд', fullTitle: 'Executive Дашборд мережі', icon: 'dashboard', mobile: true },
    { id: 'inventory', label: 'Ревізія', fullTitle: 'Допуск та підсумки нічної ревізії', icon: 'inventory', mobile: false },
    { id: 'assets', label: 'ОЗ', fullTitle: 'Реєстр основних засобів та інвентар', icon: 'assets', mobile: false },
    { id: 'lms', label: 'Навчання', fullTitle: 'LMS-адаптація та стрес-тести', icon: 'lms', mobile: true },
    { id: 'admin', label: 'Система', fullTitle: 'Керування доступом та налаштування', icon: 'admin', mobile: false }
  ];

  // ==================== Demo Data (works offline without API_URL) ====================
  const DEMO_DATA = {
    stores: ['ТТ-01 Гастромаркет Центр', 'ТТ-04 Лівобережний', 'ТТ-07 Перемога', 'ТТ-12 Тополя'],
    slaTickets: [
      { id: 'SLA-2026-104', store: 'ТТ-01 Гастромаркет Центр', contour: 'Операційний (24 год)', zone: 'Молочна група', issue: 'Порушення ротації FIFO, виявлено 2 позиції з граничним терміном', status: 'Відкрито', crit: true, recidive: true, deadline: 'Сьогодні 18:00', comment: 'Потрібне фото після перебору вітрини' },
      { id: 'SLA-2026-105', store: 'ТТ-04 Лівобережний', contour: 'Сервісний (ремонт)', zone: 'Холодильне обладнання', issue: 'Підтікання конденсату в пивній холодильній камері (+8°C)', status: 'Очікує перевірки', crit: true, recidive: false, deadline: 'Завтра 12:00', comment: 'Майстер прочистив дренаж, фото «Після» завантажено' },
      { id: 'SLA-2026-106', store: 'ТТ-07 Перемога', contour: 'Операційний (24 год)', zone: 'Цінники та промо', issue: 'Невідповідність 4 цінників у відділі снеків', status: 'Відкрито', crit: false, recidive: false, deadline: 'Сьогодні 21:00', comment: 'Замінити цінники та надати фото' }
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
      { email: 'auditor@kontur.ua', name: 'Старший ревізор', role: 'Адмін / Ревізор', store: 'Всі ТТ', status: 'Активний' },
      { email: 'tt01@kontur.ua', name: 'Керуючий ТТ-01', role: 'Керуючий ТТ', store: 'ТТ-01 Гастромаркет Центр', status: 'Активний' }
    ]
  };

  // ==================== App State ====================
  const STATE = {
    session: null,
    activeTab: 'audit',
    data: structuredClone(DEMO_DATA),
    selectedSlaId: DEMO_DATA.slaTickets[0].id,
    auditDraft: {
      store: '',
      mbo: '',
      answers: {} // { C01: { val: 'YES'|'NO'|'NA', fixedOnSite: false, comment: '', photo: '' } }
    },
    deferredPrompt: null
  };

  // ==================== Helpers ====================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbw21rLh5MVYFkMctLTCaGYfsoYqZKnKDfkRh4TY5ZmqE-NB53an6fhCzDDDnKacZOlrGw/exec';

  function getApiUrl() {
    const override = localStorage.getItem(STORAGE_KEYS.API_OVERRIDE);
    if (override === '__DEMO__') return '';
    if (override !== null && override.trim() !== '') return override.trim();
    return ((window.KONTUR_CONFIG && window.KONTUR_CONFIG.API_URL) || DEFAULT_API_URL || '').trim();
  }

  function normalizeSession(res, fallbackEmail) {
    if (!res || res.ok === false || res.success === false || res.error) {
      throw new Error((res && (res.message || res.error)) || 'Помилка авторизації.');
    }
    const token = res.token || res.sessionToken || ('SESSION_' + Date.now());
    const user = res.user || {
      name: res.userName || res.name || fallbackEmail || 'Ревізор',
      role: res.role || 'Користувач',
      email: res.email || fallbackEmail || '',
      store: res.store || ''
    };
    return Object.assign({}, res, { ok: true, token, user });
  }

  function normalizeStoresList(raw) {
    const arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.stores) ? raw.stores : null);
    if (!arr || !arr.length) return null;
    return arr.map((s) => (typeof s === 'string' ? s : (s && (s.name || s.store || s.title)) || String(s)));
  }

  function toast(msg, type = 'info') {
    const wrap = $('#toast-container');
    const el = document.createElement('div');
    el.className = 'toast ' + (type === 'ok' ? 'ok' : type === 'crit' ? 'crit' : '');
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3600);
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

  // Memory-safe client-side image compression (Android/iOS friendly)
  function compressImage(file, maxW = 1200, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const ratio = Math.min(1, maxW / Math.max(img.width, img.height));
          const w = Math.round(img.width * ratio);
          const h = Math.round(img.height * ratio);
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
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

  // ==================== Dual-Mode RPC Engine ====================
  const RPC = {
    async call(action, args = []) {
      // 1. Inside Google Apps Script HtmlService (/exec)
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        return new Promise((resolve, reject) => {
          google.script.run
            .withSuccessHandler(resolve)
            .withFailureHandler((err) => reject(new Error(err && err.message ? err.message : String(err))))
            [action](...args);
        });
      }

      // 2. External PWA via CORS-free text/plain POST to GAS doPost(e)
      const apiUrl = getApiUrl();
      if (apiUrl) {
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action, args }),
          redirect: 'follow'
        });
        if (!res.ok) throw new Error('HTTP ' + res.status + ' від шлюзу GAS');
        const text = await res.text();
        let json;
        try {
          json = JSON.parse(text);
        } catch (parseErr) {
          throw new Error('Шлюз GAS повернув HTML замість JSON. Перевірте, що doPost додано в 01_Core_Router.gs і опубліковано «Нову версію» з доступом «Усі».');
        }
        if (!json.ok) throw new Error(json.error || 'Помилка API');
        return json.result;
      }

      // 3. Offline / Demo Fallback
      return RPC.mock(action, args);
    },

    async mock(action, args) {
      await new Promise((r) => setTimeout(r, 180));
      if (action === 'getPublicStoresForRegister') return DEMO_DATA.stores;
      if (action === 'loginDemoMode' || action === 'loginWithPin' || action === 'loginWithUserCredentials') {
        return {
          ok: true,
          token: 'DEMO_TOKEN_' + Date.now(),
          user: { name: 'Старший ревізор', role: 'Ревізор (Демо)', email: args[0] || 'demo@kontur.ua', isDemo: true }
        };
      }
      if (action === 'getAppDataSecure') return structuredClone(STATE.data);
      if (action === 'submitCheckFromWebApp') {
        return { ok: true, id: 'ACT-' + Math.floor(1000 + Math.random() * 9000), message: 'Акт аудиту збережено локально (Демо).' };
      }
      return { ok: true, message: 'Операцію виконано (Демо-режим).' };
    }
  };

  // ==================== Draft & Cache Persistence ====================
  function saveAuditDraft() {
    try { localStorage.setItem(STORAGE_KEYS.DRAFT_AUDIT, JSON.stringify(STATE.auditDraft)); } catch (e) {}
  }

  function loadAuditDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DRAFT_AUDIT);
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
      return parsed && parsed.data ? parsed.data : null;
    } catch (e) { return null; }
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
          ? '<span class="dot"></span> API підключено'
          : '<span class="dot warn"></span> Демо-режим';
    }
    const badge = $('#api-status-badge');
    if (badge) {
      badge.innerHTML = apiUrl
        ? '<span class="dot"></span><span>Шлюз GAS API підключено</span>'
        : '<span class="dot warn"></span><span>Демо-режим · URL /exec не задано</span>';
    }
  }

  // ==================== Navigation Rendering ====================
  function renderNav() {
    const openSlaCount = (STATE.data.slaTickets || []).filter((t) => t.status !== 'Закрито').length;

    // Desktop Sidebar
    $('#sidebar-nav').innerHTML = NAV_ITEMS.map((item) => `
      <button class="nav-item ${STATE.activeTab === item.id ? 'active' : ''}" data-nav="${item.id}">
        ${ICONS[item.icon]}
        <span>${item.label}</span>
        ${item.id === 'sla' && openSlaCount ? `<span class="nav-badge">${openSlaCount}</span>` : ''}
      </button>
    `).join('');

    // Mobile Bottom Tabbar (4 primary + More)
    const mobileItems = NAV_ITEMS.filter((i) => i.mobile);
    $('#mobile-tabbar').innerHTML = mobileItems.map((item) => `
      <button class="tab-btn ${STATE.activeTab === item.id ? 'active' : ''}" data-nav="${item.id}">
        ${ICONS[item.icon]}
        <span>${item.label}</span>
      </button>
    `).join('') + `
      <button class="tab-btn ${['inventory', 'assets', 'admin'].includes(STATE.activeTab) ? 'active' : ''}" id="btn-mobile-more">
        ${ICONS.more}
        <span>Ще (7)</span>
      </button>
    `;

    $$('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.nav));
    });

    const moreBtn = $('#btn-mobile-more');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        openModal('Усі модулі KONTUR v8.3', `
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${NAV_ITEMS.map((i) => `
              <button class="btn btn-block" style="justify-content:flex-start;" data-modal-nav="${i.id}">
                ${ICONS[i.icon]} <span>${i.fullTitle}</span>
              </button>
            `).join('')}
            <hr style="border:none; border-top:1px solid var(--border); margin:6px 0;" />
            <button class="btn btn-crit btn-block" id="btn-logout-modal">Вийти з акаунту</button>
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
    STATE.activeTab = tabId;
    const meta = NAV_ITEMS.find((i) => i.id === tabId);
    $('#topbar-title').textContent = meta ? meta.fullTitle : 'KONTUR';
    renderNav();
    renderView();
    window.scrollTo({ top: 0, behavior: 'instant' });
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
    return { pct, earned, max, crits, sla, answered };
  }

  // ==================== Views ====================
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

  function renderAuditView(root) {
    const st = calcAuditStats();
    const scoreClass = st.crits > 0 || st.pct < 70 ? 'text-crit' : st.pct < 85 ? 'text-warn' : 'text-ok';
    const stores = STATE.data.stores || DEMO_DATA.stores;

    root.innerHTML = `
      <div class="audit-hud" id="audit-hud">
        <div class="hud-metrics">
          <div class="hud-metric"><span class="hud-label">Рейтинг</span><span class="hud-val ${scoreClass}" id="hud-pct">${st.pct}%</span></div>
          <div class="hud-metric"><span class="hud-label">Бали</span><span class="hud-val" id="hud-pts">${st.earned}/${st.max}</span></div>
          <div class="hud-metric"><span class="hud-label">Крит</span><span class="hud-val ${st.crits ? 'text-crit' : ''}" id="hud-crit">${st.crits}</span></div>
          <div class="hud-metric"><span class="hud-label">SLA</span><span class="hud-val ${st.sla ? 'text-warn' : ''}" id="hud-sla">${st.sla}</span></div>
        </div>
        <div class="hud-actions">
          <button class="btn btn-sm btn-ok" id="btn-fill-yes">${ICONS.check} Решта → ТАК</button>
          <button class="btn btn-sm" id="btn-clear-audit">Очистити</button>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">1. Паспорт операційного аудиту (25 критеріїв · 13 зон)</h2>
            <p class="card-desc">Авто-чернетка зберігається локально після кожного кліку. Клієнтське стиснення фото «До».</p>
          </div>
          <span class="pill">Чернетка: ${st.answered}/25</span>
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
      </div>

      <div id="audit-list">
        ${AUDIT_CRITERIA.map((c, idx) => {
          const a = STATE.auditDraft.answers[c.id] || {};
          const cls = a.val === 'NO' ? 'is-no' : a.val === 'YES' ? 'is-yes' : '';
          return `
            <div class="crit-item ${cls}" data-cid="${c.id}">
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
                    Усунено на місці (не створювати тікет у SLA)
                  </label>
                  <input class="input" type="text" data-comment="${c.id}" placeholder="Опис порушення / коментар ревізора..." value="${escapeHtml(a.comment || '')}" />
                  <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                    <label class="btn btn-sm" style="cursor:pointer;">
                      ${ICONS.camera} <span>Фото «До»</span>
                      <input type="file" accept="image/*" capture="environment" data-photo="${c.id}" class="hidden" />
                    </label>
                    ${a.photo ? `<img src="${a.photo}" alt="Фото" class="photo-preview" />` : '<span class="muted" style="font-size:11.5px;">Фото не прикріплено</span>'}
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>

      <div class="card" style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
        <div>
          <strong>Завершення перевірки</strong>
          <div class="muted" style="font-size:12px;">Акт запишеться у БД, а PDF-версія та SLA-тікети сформуються у фоні.</div>
        </div>
        <button id="btn-submit-audit" class="btn btn-primary">Завершити та відправити акт</button>
      </div>
    `;

    $('#audit-store').addEventListener('change', (e) => { STATE.auditDraft.store = e.target.value; saveAuditDraft(); });
    $('#audit-mbo').addEventListener('input', (e) => { STATE.auditDraft.mbo = e.target.value; saveAuditDraft(); });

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

    $$('[data-set]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        const [cid, val] = btn.dataset.set.split(':');
        STATE.auditDraft.answers[cid] = Object.assign({ fixedOnSite: false, comment: '', photo: '' }, STATE.auditDraft.answers[cid], { val });
        saveAuditDraft();
        renderAuditView(root);
      });
    });

    $$('[data-fix]', root).forEach((cb) => {
      cb.addEventListener('change', () => {
        STATE.auditDraft.answers[cb.dataset.fix].fixedOnSite = cb.checked;
        saveAuditDraft();
        renderAuditView(root);
      });
    });

    $$('[data-comment]', root).forEach((inp) => {
      inp.addEventListener('input', () => {
        STATE.auditDraft.answers[inp.dataset.comment].comment = inp.value;
        saveAuditDraft();
      });
    });

    $$('[data-photo]', root).forEach((inp) => {
      inp.addEventListener('change', async () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        try {
          const b64 = await compressImage(file);
          STATE.auditDraft.answers[inp.dataset.photo].photo = b64;
          saveAuditDraft();
          renderAuditView(root);
          toast('Фото стиснено та прикріплено.', 'ok');
        } catch (err) {
          toast('Не вдалося обробити фото: ' + err.message, 'crit');
        }
      });
    });

    $('#btn-submit-audit').addEventListener('click', async (e) => {
      if (!STATE.auditDraft.store || !STATE.auditDraft.mbo.trim()) {
        return toast('Вкажіть торгову точку та ПІБ МВО на зміні.', 'crit');
      }
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Відправка...';
      try {
        const stats = calcAuditStats();
        const payload = {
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
        STATE.auditDraft.answers = {};
        saveAuditDraft();
        toast((res && res.message) || 'Акт аудиту успішно збережено!', 'ok');
        renderAuditView(root);
      } catch (err) {
        toast('Помилка відправки: ' + err.message, 'crit');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Завершити та відправити акт';
      }
    });
  }

  function renderSlaView(root) {
    const tickets = STATE.data.slaTickets || [];
    const selected = tickets.find((t) => t.id === STATE.selectedSlaId) || tickets[0];

    root.innerHTML = `
      <div class="split-view">
        <div>
          <div class="card" style="padding: 14px;">
            <div class="card-head" style="margin-bottom: 10px;">
              <h2 class="card-title">Активні тікети SLA (${tickets.length})</h2>
              <span class="pill">24 год / Сервіс</span>
            </div>
            ${tickets.map((t) => `
              <div class="ticket-row ${selected && selected.id === t.id ? 'selected' : ''}" data-tid="${t.id}">
                <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:4px;">
                  <strong class="mono" style="font-size:12px;">${escapeHtml(t.id)}</strong>
                  <span class="pill ${t.crit ? 'crit' : 'warn'}">${escapeHtml(t.status)}</span>
                </div>
                <div style="font-weight:600; font-size:13px; margin-bottom:4px;">${escapeHtml(t.store)}</div>
                <div class="muted" style="font-size:12px;">${escapeHtml(t.issue)}</div>
                <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">
                  <span class="pill">${escapeHtml(t.contour)}</span>
                  ${t.recidive ? '<span class="pill crit">РЕЦИДИВ</span>' : ''}
                </div>
              </div>
            `).join('') || '<p class="muted">Відкритих тікетів немає.</p>'}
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
            <div class="field">
              <label>Коментар / звіт усунення від ТТ</label>
              <textarea id="sla-fix-comment" class="input" placeholder="Опишіть виконані дії...">${escapeHtml(selected.comment || '')}</textarea>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-primary" id="btn-sla-fix">Відправити звіт «Після»</button>
              <button class="btn btn-ok" id="btn-sla-approve">${ICONS.check} Прийняти (Закрити SLA)</button>
            </div>
          ` : '<p class="muted">Оберіть тікет зі списку.</p>'}
        </div>
      </div>
    `;

    $$('[data-tid]', root).forEach((el) => {
      el.addEventListener('click', () => {
        STATE.selectedSlaId = el.dataset.tid;
        renderSlaView(root);
      });
    });

    const fixBtn = $('#btn-sla-fix', root);
    if (fixBtn) {
      fixBtn.addEventListener('click', async () => {
        try {
          await RPC.call('submitStoreFixFromWebApp', [STATE.session.token, { ticketId: selected.id, comment: $('#sla-fix-comment').value }]);
          selected.status = 'Очікує перевірки';
          toast('Звіт усунення відправлено на перевірку ревізору.', 'ok');
          renderSlaView(root);
        } catch (err) { toast(err.message, 'crit'); }
      });
    }

    const appBtn = $('#btn-sla-approve', root);
    if (appBtn) {
      appBtn.addEventListener('click', async () => {
        try {
          await RPC.call('reviewStoreFixItem', [STATE.session.token, selected.id, 'APPROVE', 'Перевірено в KONTUR PWA']);
          selected.status = 'Закрито';
          toast('Тікет SLA закрито.', 'ok');
          renderNav();
          renderSlaView(root);
        } catch (err) { toast(err.message, 'crit'); }
      });
    }
  }

  function renderDashboardView(root) {
    const d = STATE.data.dashboard || DEMO_DATA.dashboard;
    root.innerHTML = `
      <div class="grid-4" style="margin-bottom:16px;">
        <div class="kpi-card">
          <div class="kpi-label">Середній рейтинг ТТ</div>
          <div class="kpi-value text-ok">${d.avgScore}%</div>
          <div class="kpi-sub">Ціль мережі ≥ 85%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Відкриті SLA</div>
          <div class="kpi-value text-warn">${d.openSla}</div>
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
            <p class="card-desc">Консолідована матриця стандартів за 4 контурами контролю.</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Торгова точка</th><th>Рейтинг</th><th>Крит</th><th>Активні SLA</th><th>Втрати інв.</th><th>Зона</th></tr>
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
    `;
  }

  function renderInventoryView(root) {
    const stores = STATE.data.stores || DEMO_DATA.stores;
    root.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Антифрод-відсічка та зведення нічної ревізії</h2>
            <p class="card-desc">Фіксація лічильників до початку перерахунку та підсумки по вузлах втрат (1С / План-Факт).</p>
          </div>
          <span class="pill">12 вузлів втрат</span>
        </div>
        <form id="form-inv">
          <div class="grid-2">
            <div class="field">
              <label>Торгова точка *</label>
              <select id="inv-store" class="input">${stores.map((s) => `<option>${escapeHtml(s)}</option>`).join('')}</select>
            </div>
            <div class="field">
              <label>Z-звіт / Готівка в касі РРО (грн)</label>
              <input id="inv-rro" class="input mono" type="number" step="0.01" placeholder="0.00" />
            </div>
            <div class="field">
              <label>Лічильник кавомашини (порцій)</label>
              <input id="inv-coffee" class="input mono" type="number" placeholder="14520" />
            </div>
            <div class="field">
              <label>Лічильник очищеної води (літри)</label>
              <input id="inv-water" class="input mono" type="number" placeholder="8310" />
            </div>
            <div class="field">
              <label>Підсумок інвентаризації (+/- грн)</label>
              <input id="inv-diff" class="input mono" type="number" step="0.01" placeholder="-4200.00" />
            </div>
            <div class="field">
              <label>Коментар / виявлені пересорти</label>
              <input id="inv-note" class="input" type="text" placeholder="Пиво на розлив, риба, тютюн..." />
            </div>
          </div>
          <button type="submit" class="btn btn-primary">Зафіксувати підсумок ревізії</button>
        </form>
      </div>
    `;

    $('#form-inv', root).addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await RPC.call('submitInventoryResultFromWebApp', [STATE.session.token, {
          store: $('#inv-store').value,
          rro: $('#inv-rro').value,
          coffeeCounter: $('#inv-coffee').value,
          waterCounter: $('#inv-water').value,
          diffSum: $('#inv-diff').value,
          note: $('#inv-note').value
        }]);
        toast('Дані ревізії успішно записано.', 'ok');
      } catch (err) { toast(err.message, 'crit'); }
    });
  }

  function renderAssetsView(root) {
    const assets = STATE.data.assets || [];
    root.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Паспортний реєстр основних засобів (ОЗ)</h2>
            <p class="card-desc">Облік торгового обладнання, радар ТО/повірки та швидке створення сервісного SLA.</p>
          </div>
          <button class="btn btn-sm btn-primary" id="btn-add-oz">+ Додати ОЗ</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>ID</th><th>Торгова точка</th><th>Обладнання</th><th>Серійний №</th><th>Наступне ТО</th><th>Статус</th></tr>
            </thead>
            <tbody>
              ${assets.map((a) => `
                <tr>
                  <td class="mono">${escapeHtml(a.id)}</td>
                  <td>${escapeHtml(a.store)}</td>
                  <td><strong>${escapeHtml(a.name)}</strong></td>
                  <td class="mono muted">${escapeHtml(a.serial)}</td>
                  <td class="mono">${escapeHtml(a.nextService)}</td>
                  <td><span class="pill ${a.status === 'Справний' ? 'ok' : 'warn'}">${escapeHtml(a.status)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $('#btn-add-oz', root).addEventListener('click', () => {
      openModal('Новий об’єкт ОЗ', `
        <form id="form-new-oz">
          <div class="field"><label>Назва обладнання</label><input id="oz-name" class="input" required placeholder="Холодильник, кавомашина..." /></div>
          <div class="field"><label>Серійний номер</label><input id="oz-serial" class="input mono" required placeholder="SN-0001" /></div>
          <button type="submit" class="btn btn-primary btn-block">Зберегти в реєстр</button>
        </form>
      `);
      $('#form-new-oz').addEventListener('submit', async (e) => {
        e.preventDefault();
        const item = { id: 'OZ-' + Math.floor(100 + Math.random() * 900), store: STATE.data.stores[0], name: $('#oz-name').value, serial: $('#oz-serial').value, status: 'Справний', nextService: 'За графіком' };
        try {
          await RPC.call('addOzRegistryItem', [STATE.session.token, item]);
          STATE.data.assets.unshift(item);
          closeModal();
          renderAssetsView(root);
          toast('Обладнання додано до реєстру ОЗ.', 'ok');
        } catch (err) { toast(err.message, 'crit'); }
      });
    });
  }

  function renderLmsView(root) {
    const staff = STATE.data.lms || [];
    root.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Корпоративна LMS · 30-денна карта адаптації</h2>
            <p class="card-desc">Контроль стажування за 3 треками, кейси-«близнюки» та позапланові стрес-тести.</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Співробітник</th><th>Роль</th><th>ТТ</th><th>День</th><th>Етап</th><th>Бал</th><th>Статус</th></tr>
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
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminView(root) {
    const apiUrl = getApiUrl();
    root.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h2 class="card-title">Підключення до Google Apps Script API</h2>
          <p class="card-desc">Вкажіть URL веб-додатку (/exec) з функцією doPost для роботи з реальною Google Таблицею.</p>
          <div class="field" style="margin-top:12px;">
            <label for="admin-api-url">URL розгортання (/exec)</label>
            <input id="admin-api-url" class="input mono" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(apiUrl)}" />
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button id="btn-save-api" class="btn btn-primary">Зберегти URL</button>
            <button id="btn-clear-api" class="btn">Скинути до базового URL</button>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">KONTUR v8.3 · Titanium Ice PWA</h2>
          <p class="card-desc">Архітектура: GitHub Pages Static Shell + GAS JSON Gateway + Service Worker.</p>
          <ul style="padding-left:18px; color:var(--text-secondary); font-size:13px; margin:12px 0;">
            <li>Офлайн-оболонка та авто-чернетки аудиту в localStorage</li>
            <li>Оптимізація під iOS Safe Area, Android WebAPK, Windows та macOS</li>
            <li>Стиснення фото на клієнті без перевантаження пам’яті</li>
          </ul>
          <button id="btn-logout-admin" class="btn btn-crit btn-sm">Вийти з системи</button>
        </div>
      </div>
    `;

    $('#btn-save-api', root).addEventListener('click', () => {
      const val = $('#admin-api-url').value.trim();
      localStorage.setItem(STORAGE_KEYS.API_OVERRIDE, val);
      updateNetworkIndicator();
      toast('URL шлюзу збережено. Оновіть дані кнопкою синхронізації.', 'ok');
    });

    $('#btn-clear-api', root).addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEYS.API_OVERRIDE);
      updateNetworkIndicator();
      renderAdminView(root);
      toast('Відновлено вшитий URL Google Apps Script.', 'ok');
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
        if (!silent) toast('Дані синхронізовано.', 'ok');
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
    $('#user-name-pill').textContent = (session.user && session.user.name) || 'Ревізор';

    // Stale-While-Revalidate: show cached immediately, refresh in background
    const cached = loadCache();
    if (cached) STATE.data = Object.assign({}, STATE.data, cached);
    loadAuditDraft();
    renderNav();
    renderView();
    updateNetworkIndicator();
    syncData(true);
  }

  function logout() {
    STATE.session = null;
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    $('#app-shell').classList.add('hidden');
    $('#auth-screen').classList.remove('hidden');
    updateNetworkIndicator();
  }

  // ==================== Initialization ====================
  function init() {
    // Theme
    applyTheme(localStorage.getItem(STORAGE_KEYS.THEME) || 'dark');
    $('#btn-sync').innerHTML = ICONS.sync;
    $('#btn-install-pwa').innerHTML = ICONS.download;

    // Populate register stores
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

    // Auth Tabs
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

    // Auth Forms
    $('#form-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const email = $('#login-email').value.trim();
        const res = await RPC.call('loginWithUserCredentials', [email, $('#login-pass').value]);
        enterApp(normalizeSession(res, email));
      } catch (err) { toast(err.message, 'crit'); }
    });

    $('#form-pin').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await RPC.call('loginWithPin', [$('#login-pin').value.trim()]);
        enterApp(normalizeSession(res, 'PIN-Ревізор'));
      } catch (err) { toast(err.message, 'crit'); }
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
        toast('Заявку на реєстрацію відправлено адміністратору.', 'ok');
      } catch (err) { toast(err.message, 'crit'); }
    });

    $('#btn-demo-mode').addEventListener('click', async () => {
      try {
        const res = await RPC.call('loginDemoMode', []);
        enterApp(normalizeSession(res, 'demo@kontur.ua'));
        toast('Активовано Демо-режим через сервер KONTUR.', 'ok');
      } catch (err) {
        const mockRes = await RPC.mock('loginDemoMode', []);
        enterApp(mockRes);
        toast('Активовано локальний Демо-режим.', 'ok');
      }
    });

    $('#btn-config-api').addEventListener('click', () => {
      openModal('Налаштування шлюзу Google Apps Script', `
        <p class="muted" style="margin-top:0; font-size:13px;">Вставте URL розгортання (/exec) після додавання функції <code>doPost</code> у <code>01_Core_Router.gs</code>.</p>
        <div class="field">
          <label>GAS Web App URL (/exec)</label>
          <input id="modal-api-url" class="input mono" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(getApiUrl())}" />
        </div>
        <button id="modal-save-api" class="btn btn-primary btn-block">Зберегти підключення</button>
      `);
      $('#modal-save-api').addEventListener('click', () => {
        localStorage.setItem(STORAGE_KEYS.API_OVERRIDE, $('#modal-api-url').value.trim());
        updateNetworkIndicator();
        closeModal();
        toast('URL API збережено.', 'ok');
      });
    });

    // Topbar & Modal actions
    $('#btn-theme').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });
    $('#btn-sync').addEventListener('click', () => syncData(false));
    $('#btn-logout-sidebar').addEventListener('click', logout);
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal-root').addEventListener('click', (e) => { if (e.target.id === 'modal-root') closeModal(); });

    // Online/Offline events
    window.addEventListener('online', updateNetworkIndicator);
    window.addEventListener('offline', updateNetworkIndicator);

    // PWA Install prompt (Android / Chrome / Edge)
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

    // Register Service Worker
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Restore session if present
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (saved) {
        enterApp(JSON.parse(saved));
        return;
      }
    } catch (e) {}
    updateNetworkIndicator();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
