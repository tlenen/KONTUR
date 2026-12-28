/**
 * KONTUR v8.4.0 PWA (Stage A: Stabilization, RBAC/DLP Perimeter & Restored Modules)
 * Конфігурація шлюзу Google Apps Script (/exec), версії схеми та політик безпеки.
 */
window.KONTUR_CONFIG = {
  API_URL: "https://script.google.com/macros/s/AKfycbw21rLh5MVYFkMctLTCaGYfsoYqZKnKDfkRh4TY5ZmqE-NB53an6fhCzDDDnKacZOlrGw/exec",
  APP_VERSION: "v8.4.0 PWA",
  SCHEMA_VERSION: "8.4",
  BRAND_NAME: "KONTUR",
  BRAND_SUBTITLE: "Операційний контроль та Loss Prevention мережі ТТ",
  CACHE_TTL_MS: 1000 * 60 * 30,        // 30 хв кеш Stale-While-Revalidate
  SESSION_TTL_MS: 1000 * 60 * 60 * 12, // 12 год час життя клієнтської сесії
  RPC_TIMEOUT_MS: 20000,               // 20 сек таймаут запиту до шлюзу GAS
  MAX_DRAFT_KB: 3600,                  // Ліміт авто-чернетки в localStorage (~3.6 МБ)
  DLP_ENABLED: true,                   // Увімкнути DLP-контур (водяний знак, анти-друк, міст FLAG_SECURE)
  PRIVILEGED_CAPTURE_ROLES: ["admin", "chief_auditor"] // Ролі з дозволом скріншотів усередині додатку
};
