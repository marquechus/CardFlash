const LEGACY_STORAGE_KEY = "minianki_db_v1";
const IDB_NAME = "cardflash_idb";
const IDB_VERSION = 1;
const IDB_STORE = "kv";
const IDB_KEY = "main_db";

const MIN_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// Parámetros estándar FSRS-4.5/5 (DSR)
const FSRS_W = [
  0.4072, 1.1829, 3.1262, 15.4722, 7.2102, 0.5316, 1.0651, 0.0234,
  1.616, 0.1544, 1.0824, 1.9813, 0.0953, 0.2975, 2.2042, 0.2407, 2.9466
];

const DEFAULT_DECK_SETTINGS = {
  algorithm: "fsrs",
  desiredRetention: 0.90,
  learningSteps: [1, 10],
  relearningSteps: [10],
  newPerDay: 20,
  reviewsPerDay: 150,
  newOrder: "random",
  leechThreshold: 6,
  ttsLang: "",
  ttsAuto: false,
  genderColors: false
};

const DEFAULT_GRAMMAR_NOTES = [
  {
    id: "gram_articulos_de",
    title: "Géneros en alemán: der, die, das",
    category: "Alemán · Artículos",
    content:
      "• Masculino (der): días, meses, estaciones, profesiones en -er (der Lehrer), terminaciones -ling, -ig, -ismus.\n" +
      "• Femenino (die): mayoría en -e (die Lampe), -ung, -heit, -keit, -schaft, -tion, -tät y todos los plurales (die Bücher).\n" +
      "• Neutro (das): infinitivos sustantivados (das Essen), diminutivos -chen/-lein (das Mädchen), -ment, -um."
  },
  {
    id: "gram_casos_de",
    title: "Los 4 casos: Nominativo, Acusativo, Dativo, Genitivo",
    category: "Alemán · Casos",
    content:
      "• Nominativo (¿quién?): der / die / das / die (pl.) — Sujeto de la oración.\n" +
      "• Acusativo (¿qué/a quién?): den / die / das / die — Objeto directo (solo cambia der → den).\n" +
      "• Dativo (¿a quién/dónde?): dem / der / dem / den (+n en sustantivo) — Objeto indirecto.\n" +
      "• Genitivo (¿de quién?): des (+s) / der / des (+s) / der — Posesión."
  },
  {
    id: "gram_preposiciones_de",
    title: "Preposiciones frecuentes (Acusativo vs Dativo)",
    category: "Alemán · Preposiciones",
    content:
      "• Siempre Acusativo: durch, für, gegen, ohne, um.\n" +
      "• Siempre Dativo: aus, außer, bei, mit, nach, seit, von, zu.\n" +
      "• Mixtas (Wechselpräpositionen): an, auf, hinter, in, neben, über, unter, vor, zwischen → Acusativo si hay movimiento/dirección (wohin?), Dativo si es posición fija (wo?)."
  },
  {
    id: "gram_verbo_de",
    title: "Orden del verbo: Posición 2 y subordinadas",
    category: "Alemán · Sintaxis",
    content:
      "• Oración principal: el verbo conjugado va siempre en 2.ª posición (Heute lerne ich Deutsch).\n" +
      "• Con modal o Perfekt: verbo conjugado en 2.ª posición y el infinitivo/participio al final (Ich muss heute Deutsch lernen).\n" +
      "• Subordinada (weil, dass, wenn, obwohl): el verbo conjugado salta al final de la frase (..., weil ich Deutsch lerne)."
  }
];

const AVATAR_PRESETS = [
  { id: "indigo", bg: "linear-gradient(135deg, #5b8def, #8b5cf6)" },
  { id: "gold", bg: "linear-gradient(135deg, #fbbf24, #f97316)" },
  { id: "emerald", bg: "linear-gradient(135deg, #34d399, #059669)" },
  { id: "coral", bg: "linear-gradient(135deg, #fb7185, #ef4444)" },
  { id: "ocean", bg: "linear-gradient(135deg, #38bdf8, #2563eb)" },
  { id: "violet", bg: "linear-gradient(135deg, #c084fc, #7c3aed)" },
  { id: "pink", bg: "linear-gradient(135deg, #f472b6, #db2777)" },
  { id: "slate", bg: "linear-gradient(135deg, #64748b, #334155)" }
];

const FONT_STYLE_MAP = {
  sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  serif: 'Georgia, "New York", "Times New Roman", serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace'
};

const DEFAULT_APP_SETTINGS = {
  profileName: "Mi perfil",
  avatarPreset: "indigo",
  theme: "dark",
  fontStyle: "sans",
  fontScale: 1,
  dailyGoal: 20,
  swipeEnabled: true
};

const ICON_EDIT_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
const ICON_PAUSE_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>`;
const ICON_PLAY_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
const ICON_TRASH_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>`;

let db = {
  schemaVersion: 4,
  meta: { createdAt: Date.now(), lastBackupAt: null },
  decks: {},
  deckSettings: {},
  dailyStats: {},
  grammar: [],
  appSettings: { ...DEFAULT_APP_SETTINGS }
};

let storageBackend = "indexeddb";
let isPersistentStorage = false;
let saveQueue = Promise.resolve();
let toastTimer = null;
let activeDialogResolver = null;

let activeView = "decks"; // "decks" | "study" | "browser" | "grammar"
let currentDeckName = null;
let studySession = null;
let currentCard = null;
let showingFront = true;
let undoStack = [];
let waitingTimerId = null;
let deckToDelete = null;
let editingCardRef = null;
let settingsDeckName = null;
let browserDeckName = null;
let browserFilter = "all";
let editingGrammarId = null;
let lastSelectedCardType = "basic";

function on(id, event, handler) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(event, handler);
}

/* ---------------- Utilidades de fecha, texto y saneamiento ---------------- */

function getLocalDayKey(ts = Date.now()) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getEndOfLocalDay(ts = Date.now()) {
  const d = new Date(ts);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function normalizeWord(text) {
  return String(text || "").trim().toLowerCase();
}

function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHTML(html) {
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
  return (doc.body.textContent || "").trim();
}

function sanitizeCardHTML(html) {
  const allowedTags = new Set(["B", "I", "STRONG", "EM", "BR", "U", "SMALL", "SPAN"]);
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");

  function cleanNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeHTML(node.textContent);
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }
    const tag = node.tagName.toUpperCase();
    const children = Array.from(node.childNodes).map(cleanNode).join("");
    if (!allowedTags.has(tag)) return children;
    if (tag === "BR") return "<br>";
    const lower = tag.toLowerCase();
    return `<${lower}>${children}</${lower}>`;
  }

  return Array.from(doc.body.childNodes).map(cleanNode).join("");
}

function buildBackHTML(meaning, example) {
  let html = `<b>${escapeHTML(meaning)}</b>`;
  if (example) {
    html += `<br><br><i>${escapeHTML(example)}</i>`;
  }
  return html;
}

function extractMeaningAndExample(card) {
  if (typeof card.meaning === "string" && card.meaning.trim()) {
    return {
      meaning: card.meaning.trim(),
      example: typeof card.example === "string" ? card.example.trim() : ""
    };
  }
  const doc = new DOMParser().parseFromString(String(card.back || ""), "text/html");
  const boldEl = doc.body.querySelector("b, strong");
  const italicEl = doc.body.querySelector("i, em");
  if (boldEl) {
    return {
      meaning: (boldEl.textContent || "").trim(),
      example: italicEl ? (italicEl.textContent || "").trim() : ""
    };
  }
  return {
    meaning: stripHTML(card.back),
    example: ""
  };
}

function formatDuration(ms) {
  const mins = Math.max(1, Math.round(ms / MIN_MS));
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(ms / DAY_MS);
  if (days < 30) return `${days}d`;
  if (days < 365) {
    const months = (days / 30).toFixed(1).replace(/\.0$/, "");
    return `${months}mes`;
  }
  const years = (days / 365).toFixed(1).replace(/\.0$/, "");
  return `${years}a`;
}

function parseStepsInput(raw, fallback) {
  const nums = String(raw || "")
    .split(/[,;\s]+/)
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 1440);
  return nums.length > 0 ? nums : [...fallback];
}

function isGermanDeckName(deckName) {
  return /alem|deutsch|german/i.test(String(deckName || ""));
}

/* ---------------- Colores de género, Cloze, Type-in y TTS ---------------- */

function applyGenderColorsHTML(escapedText, enabled) {
  if (!enabled) return escapedText;
  return escapedText.replace(/^(\s*)(der|die|das)\b/i, (full, space, art) => {
    const lower = art.toLowerCase();
    const cls = lower === "der" ? "gender-m" : lower === "die" ? "gender-f" : "gender-n";
    return `${space}<span class="${cls}">${art}</span>`;
  });
}

function escapeRegExp(str) {
  return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseLegacyCloze(rawFront) {
  const regex = /\{\{c\d+\s*::?\s*(.*?)\}\}/gi;
  const targets = [];
  const cleaned = String(rawFront || "").replace(regex, (_, word) => {
    const cleanWord = String(word || "").trim();
    if (cleanWord) targets.push(cleanWord);
    return cleanWord;
  });
  return { cleaned, targets };
}

function formatFrontHTML(card, settings, revealed) {
  const { cleaned: raw, targets: legacyTargets } = parseLegacyCloze(card.front);
  if (card.cardType === "cloze") {
    const rawTargets = String(card.clozeTarget || "").trim()
      ? String(card.clozeTarget).split(/[,;]+/).map((s) => s.trim()).filter(Boolean)
      : legacyTargets;

    if (rawTargets.length > 0) {
      const pattern = new RegExp(`(${rawTargets.map(escapeRegExp).join("|")})`, "gi");
      const parts = raw.split(pattern);
      return parts
        .map((part, idx) => {
          if (idx % 2 === 1) {
            return revealed
              ? `<span class="cloze-reveal">${escapeHTML(part)}</span>`
              : `<span class="cloze-blank">[...]</span>`;
          }
          return applyGenderColorsHTML(escapeHTML(part), settings.genderColors);
        })
        .join("");
    }
  }
  return applyGenderColorsHTML(escapeHTML(raw), settings.genderColors);
}

function renderTypeAnswerDiff(typedRaw, expectedRaw) {
  const typed = String(typedRaw || "").trim();
  const expected = String(expectedRaw || "").trim();
  if (!typed) {
    return `<span class="diff-miss">${escapeHTML(expected)}</span>`;
  }
  const maxLen = Math.max(typed.length, expected.length);
  let html = "";
  for (let i = 0; i < maxLen; i++) {
    const tc = typed[i];
    const ec = expected[i];
    if (tc === ec) {
      html += `<span class="diff-ok">${escapeHTML(ec)}</span>`;
    } else if (tc !== undefined && ec !== undefined) {
      html += `<span class="diff-bad">${escapeHTML(tc)}</span><span class="diff-miss">${escapeHTML(ec)}</span>`;
    } else if (ec !== undefined) {
      html += `<span class="diff-miss">${escapeHTML(ec)}</span>`;
    } else {
      html += `<span class="diff-bad">${escapeHTML(tc)}</span>`;
    }
  }
  return html;
}

function speakText(text, lang) {
  if (!("speechSynthesis" in window) || !lang) return;
  try {
    const clean = String(text || "")
      .replace(/\{\{c\d+\s*::?\s*(.*?)\}\}/gi, "$1")
      .replace(/,\s*-[a-zäöüß]+/gi, "")
      .trim();
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(clean);
    utt.lang = lang;
    utt.rate = 0.95;
    window.speechSynthesis.speak(utt);
  } catch {
    // Ignorar si el navegador bloquea síntesis
  }
}

/* ---------------- Persistencia IndexedDB + migración ---------------- */

function withTimeout(promise, ms, label = "Operación") {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} excedió ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function openIDB() {
  const openPromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      reject(new Error("IndexedDB no disponible"));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains(IDB_STORE)) {
        idb.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Error abriendo IndexedDB"));
    req.onblocked = () => reject(new Error("IndexedDB bloqueado"));
  });
  return withTimeout(openPromise, 1500, "openIDB");
}

async function idbGet(key) {
  const idb = await openIDB();
  const getPromise = new Promise((resolve, reject) => {
    const tx = idb.transaction(IDB_STORE, "readonly");
    const store = tx.objectStore(IDB_STORE);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error || new Error("Error leyendo IndexedDB"));
    tx.onabort = () => reject(tx.error || new Error("Transacción abortada"));
    tx.onerror = () => reject(tx.error || new Error("Error en transacción"));
    tx.oncomplete = () => idb.close();
  });
  return withTimeout(getPromise, 1500, "idbGet");
}

async function idbSet(key, value) {
  const idb = await openIDB();
  const setPromise = new Promise((resolve, reject) => {
    const tx = idb.transaction(IDB_STORE, "readwrite");
    const store = tx.objectStore(IDB_STORE);
    const req = store.put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error("Error escribiendo IndexedDB"));
    tx.onabort = () => reject(tx.error || new Error("Transacción abortada"));
    tx.onerror = () => reject(tx.error || new Error("Error en transacción"));
    tx.oncomplete = () => idb.close();
  });
  return withTimeout(setPromise, 1500, "idbSet");
}

function normalizeDeckSettings(raw, deckName = "") {
  const s = raw && typeof raw === "object" ? raw : {};
  const autoGerman = isGermanDeckName(deckName);
  return {
    algorithm: s.algorithm === "sm2" ? "sm2" : "fsrs",
    desiredRetention: clamp(Number(s.desiredRetention) || 0.90, 0.80, 0.97),
    learningSteps: Array.isArray(s.learningSteps) && s.learningSteps.length
      ? s.learningSteps.map((n) => Math.max(1, Number(n) || 1))
      : [...DEFAULT_DECK_SETTINGS.learningSteps],
    relearningSteps: Array.isArray(s.relearningSteps) && s.relearningSteps.length
      ? s.relearningSteps.map((n) => Math.max(1, Number(n) || 10))
      : [...DEFAULT_DECK_SETTINGS.relearningSteps],
    newPerDay: Number.isFinite(Number(s.newPerDay)) ? clamp(Number(s.newPerDay), 0, 999) : 20,
    reviewsPerDay: Number.isFinite(Number(s.reviewsPerDay)) ? clamp(Number(s.reviewsPerDay), 0, 9999) : 150,
    newOrder: s.newOrder === "sequential" ? "sequential" : "random",
    leechThreshold: Number.isFinite(Number(s.leechThreshold)) ? clamp(Number(s.leechThreshold), 2, 50) : 6,
    ttsLang: typeof s.ttsLang === "string" ? s.ttsLang : (autoGerman ? "de-DE" : ""),
    ttsAuto: typeof s.ttsAuto === "boolean" ? s.ttsAuto : false,
    genderColors: typeof s.genderColors === "boolean" ? s.genderColors : autoGerman
  };
}

function normalizeCard(card, fallbackIdx = 0) {
  if (!card || typeof card !== "object") return null;
  const front = String(card.front ?? "").trim();
  const back = String(card.back ?? "").trim();
  if (!front || !back) return null;

  const reps = Number.isFinite(Number(card.reps)) ? Math.max(0, Number(card.reps)) : 0;
  const interval = Number.isFinite(Number(card.interval)) ? Math.max(0, Number(card.interval)) : 0;
  const ease = Number.isFinite(Number(card.ease)) ? clamp(Number(card.ease), 1.3, 3.5) : 2.5;
  const due = Number.isFinite(Number(card.due)) ? Number(card.due) : Date.now();

  let state = card.state;
  if (!["new", "learning", "review", "relearning"].includes(state)) {
    if (reps === 0) state = "new";
    else if (interval < 1) state = "learning";
    else state = "review";
  }

  const legacyCloze = parseLegacyCloze(front);
  const cleanFront = legacyCloze.targets.length > 0 ? legacyCloze.cleaned : front;

  let cardType = card.cardType;
  if (!["basic", "reverse", "typein", "cloze"].includes(cardType)) {
    cardType = legacyCloze.targets.length > 0 ? "cloze" : "basic";
  }

  const clozeTarget = typeof card.clozeTarget === "string" && card.clozeTarget.trim()
    ? card.clozeTarget.trim()
    : legacyCloze.targets.join(", ");

  const stability = Number.isFinite(Number(card.stability)) && Number(card.stability) > 0
    ? Number(card.stability)
    : (state === "review" ? Math.max(1, interval) : 0);

  const difficulty = Number.isFinite(Number(card.difficulty)) && Number(card.difficulty) > 0
    ? clamp(Number(card.difficulty), 1, 10)
    : clamp(10 - (ease - 1.3) * 3.5, 2, 9);

  const extracted = extractMeaningAndExample({ back, meaning: card.meaning, example: card.example });

  return {
    id: String(card.id || `card_${Date.now()}_${fallbackIdx}_${Math.random().toString(36).slice(2, 6)}`),
    cardType,
    pairId: card.pairId ? String(card.pairId) : null,
    clozeTarget,
    front: cleanFront,
    back,
    meaning: extracted.meaning,
    example: extracted.example,
    state,
    stepIndex: Number.isFinite(Number(card.stepIndex)) ? Math.max(0, Number(card.stepIndex)) : 0,
    reps,
    lapses: Number.isFinite(Number(card.lapses)) ? Math.max(0, Number(card.lapses)) : 0,
    interval,
    prevInterval: Number.isFinite(Number(card.prevInterval)) ? Math.max(0, Number(card.prevInterval)) : interval,
    ease,
    stability,
    difficulty,
    lastReview: Number.isFinite(Number(card.lastReview))
      ? Number(card.lastReview)
      : (state === "review" ? due - interval * DAY_MS : null),
    due,
    suspended: Boolean(card.suspended),
    buriedUntil: Number.isFinite(Number(card.buriedUntil)) ? Number(card.buriedUntil) : 0
  };
}

function normalizeDatabase(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  if (!raw.decks || typeof raw.decks !== "object" || Array.isArray(raw.decks)) return null;

  const cleanDecks = {};
  const cleanSettings = {};
  for (const [deckName, cards] of Object.entries(raw.decks)) {
    const cleanName = String(deckName || "").trim();
    if (!cleanName || !Array.isArray(cards)) continue;
    cleanDecks[cleanName] = cards.map((c, idx) => normalizeCard(c, idx)).filter(Boolean);
    cleanSettings[cleanName] = normalizeDeckSettings(
      raw.deckSettings?.[cleanName] || raw.deckSettings?.[deckName],
      cleanName
    );
  }

  const cleanDailyStats = {};
  if (raw.dailyStats && typeof raw.dailyStats === "object" && !Array.isArray(raw.dailyStats)) {
    const keys = Object.keys(raw.dailyStats).sort().slice(-400);
    for (const day of keys) {
      if (raw.dailyStats[day] && typeof raw.dailyStats[day] === "object") {
        cleanDailyStats[day] = raw.dailyStats[day];
      }
    }
  }

  let cleanGrammar = DEFAULT_GRAMMAR_NOTES.map((g) => ({ ...g }));
  if (Array.isArray(raw.grammar)) {
    cleanGrammar = raw.grammar
      .filter((g) => g && typeof g === "object" && String(g.title || "").trim())
      .map((g, idx) => ({
        id: String(g.id || `gram_${Date.now()}_${idx}`),
        title: String(g.title).trim(),
        category: String(g.category || "General").trim(),
        content: String(g.content || "").trim()
      }));
  }

  const rawApp = raw.appSettings && typeof raw.appSettings === "object" ? raw.appSettings : {};
  const validPresetIds = new Set(AVATAR_PRESETS.map((p) => p.id));
  const cleanAppSettings = {
    profileName: String(rawApp.profileName || "Mi perfil").trim().slice(0, 24) || "Mi perfil",
    avatarPreset: validPresetIds.has(rawApp.avatarPreset) ? rawApp.avatarPreset : "indigo",
    theme: ["dark", "oled", "light"].includes(rawApp.theme) ? rawApp.theme : "dark",
    fontStyle: ["sans", "serif", "mono"].includes(rawApp.fontStyle) ? rawApp.fontStyle : "sans",
    fontScale: clamp(Number(rawApp.fontScale) || 1, 0.85, 1.4),
    dailyGoal: clamp(Number(rawApp.dailyGoal) || 20, 1, 1000),
    swipeEnabled: typeof rawApp.swipeEnabled === "boolean" ? rawApp.swipeEnabled : true
  };

  return {
    schemaVersion: 4,
    meta: {
      createdAt: raw.meta?.createdAt || Date.now(),
      lastBackupAt: raw.meta?.lastBackupAt || null,
      installedExamPackIds: Array.isArray(raw.meta?.installedExamPackIds) ? raw.meta.installedExamPackIds : [],
      installedExamPackVersions:
        raw.meta?.installedExamPackVersions && typeof raw.meta.installedExamPackVersions === "object"
          ? raw.meta.installedExamPackVersions
          : {},
      dismissedExamPackIds: Array.isArray(raw.meta?.dismissedExamPackIds) ? raw.meta.dismissedExamPackIds : []
    },
    decks: cleanDecks,
    deckSettings: cleanSettings,
    dailyStats: cleanDailyStats,
    grammar: cleanGrammar,
    appSettings: cleanAppSettings
  };
}

function getDeckSettings(deckName) {
  if (!db.deckSettings) db.deckSettings = {};
  if (!db.deckSettings[deckName]) {
    db.deckSettings[deckName] = normalizeDeckSettings({}, deckName);
  }
  return db.deckSettings[deckName];
}

function getTodayDeckStats(deckName, dayKey = getLocalDayKey()) {
  if (!db.dailyStats) db.dailyStats = {};
  if (!db.dailyStats[dayKey]) db.dailyStats[dayKey] = {};
  if (!db.dailyStats[dayKey][deckName]) {
    db.dailyStats[dayKey][deckName] = {
      newStudied: 0,
      reviewed: 0,
      again: 0,
      hard: 0,
      good: 0,
      easy: 0
    };
  }
  return db.dailyStats[dayKey][deckName];
}

function requestPersistentStorage() {
  try {
    if (navigator.storage && typeof navigator.storage.persist === "function") {
      navigator.storage
        .persist()
        .then((granted) => {
          isPersistentStorage = Boolean(granted);
        })
        .catch(() => {
          isPersistentStorage = false;
        });
    }
  } catch {
    isPersistentStorage = false;
  }
}

function hydrateSyncFromLocalStorage() {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return false;
    const parsed = normalizeDatabase(JSON.parse(raw));
    if (parsed) {
      db = parsed;
      return true;
    }
  } catch {
    // Ignorar errores de parseo inicial
  }
  return false;
}

async function initDatabase() {
  requestPersistentStorage();

  try {
    const stored = await idbGet(IDB_KEY);
    const normalizedIDB = normalizeDatabase(stored);
    if (normalizedIDB) {
      db = normalizedIDB;
      storageBackend = "indexeddb";
      return;
    }

    const rawLegacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawLegacy) {
      const parsedLegacy = normalizeDatabase(JSON.parse(rawLegacy));
      if (parsedLegacy) {
        db = parsedLegacy;
        await idbSet(IDB_KEY, db);
        storageBackend = "indexeddb";
        showToast("Datos migrados a almacenamiento seguro offline", "success");
        return;
      }
    }

    db = normalizeDatabase({
      meta: { createdAt: Date.now(), lastBackupAt: null },
      decks: { "Alemán B1": [] }
    });
    await idbSet(IDB_KEY, db);
    storageBackend = "indexeddb";
  } catch (err) {
    console.warn("IndexedDB no disponible, usando localStorage:", err);
    storageBackend = "localstorage";
    if (hydrateSyncFromLocalStorage()) return;
    db = normalizeDatabase({
      meta: { createdAt: Date.now(), lastBackupAt: null },
      decks: { "Alemán B1": [] }
    });
    saveDatabase();
  }
}

function saveDatabase(data = db) {
  const snapshot = JSON.parse(JSON.stringify(data));
  saveQueue = saveQueue
    .then(async () => {
      if (storageBackend === "indexeddb") {
        await idbSet(IDB_KEY, snapshot);
      }
      try {
        localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignorar QuotaExceededError en espejo secundario
      }
    })
    .catch((err) => {
      console.error("Error guardando base de datos:", err);
      showToast("Error al guardar datos localmente", "error");
    });
  return saveQueue;
}

/* ---------------- Motor SRS: FSRS + SM-2 mejorado ---------------- */

function fsrsInitStability(grade) {
  return FSRS_W[clamp(grade - 1, 0, 3)];
}

function fsrsInitDifficulty(grade) {
  return clamp(FSRS_W[4] - Math.exp(FSRS_W[5] * (grade - 1)) + 1, 1, 10);
}

function fsrsRetrievability(elapsedDays, stability) {
  if (!stability || stability <= 0) return 0.9;
  return Math.pow(1 + (19 / 81) * (Math.max(0, elapsedDays) / stability), -0.5);
}

function fsrsInterval(stability, desiredRetention) {
  const r = clamp(desiredRetention || 0.90, 0.80, 0.97);
  const raw = (81 / 19) * stability * (Math.pow(r, -2) - 1);
  return Math.max(1, Math.round(raw));
}

function fsrsNextDifficulty(d, grade) {
  const d0Good = fsrsInitDifficulty(3);
  const next = d - FSRS_W[6] * (grade - 3);
  return clamp(FSRS_W[7] * d0Good + (1 - FSRS_W[7]) * next, 1, 10);
}

function fsrsRecallStability(d, s, r, grade) {
  const hardPenalty = grade === 2 ? FSRS_W[15] : 1;
  const easyBonus = grade === 4 ? FSRS_W[16] : 1;
  const factor =
    Math.exp(FSRS_W[8]) *
    (11 - d) *
    Math.pow(Math.max(0.1, s), -FSRS_W[9]) *
    (Math.exp(FSRS_W[10] * (1 - r)) - 1) *
    hardPenalty *
    easyBonus;
  return Math.max(0.1, s * (1 + factor));
}

function fsrsForgetStability(d, s, r) {
  const sNew =
    FSRS_W[11] *
    Math.pow(d, -FSRS_W[12]) *
    (Math.pow(Math.max(0.1, s) + 1, FSRS_W[13]) - 1) *
    Math.exp(FSRS_W[14] * (1 - r));
  return clamp(sNew, 0.1, Math.max(0.1, s));
}

function computeNextSchedule(card, rate, settings, now = Date.now()) {
  const s = normalizeDeckSettings(settings);
  const isFSRS = s.algorithm === "fsrs";
  const gradeMap = { again: 1, hard: 2, good: 3, easy: 4 };
  const grade = gradeMap[rate];

  const next = {
    state: card.state || "new",
    stepIndex: card.stepIndex || 0,
    reps: (card.reps || 0) + 1,
    lapses: card.lapses || 0,
    interval: card.interval || 0,
    prevInterval: card.prevInterval || card.interval || 0,
    ease: card.ease || 2.5,
    stability: card.stability || 0,
    difficulty: card.difficulty || 5,
    lastReview: now,
    due: now
  };

  if (next.state === "new" || next.state === "learning") {
    const steps = s.learningSteps;
    const stepIdx = next.state === "new" ? 0 : clamp(next.stepIndex, 0, steps.length - 1);

    if (rate === "again") {
      next.state = "learning";
      next.stepIndex = 0;
      const mins = steps[0];
      next.interval = mins / 1440;
      next.due = now + mins * MIN_MS;
      if (isFSRS && card.state === "new") {
        next.stability = fsrsInitStability(1);
        next.difficulty = fsrsInitDifficulty(1);
      }
      return { next, label: formatDuration(mins * MIN_MS) };
    }

    if (rate === "hard") {
      next.state = "learning";
      next.stepIndex = stepIdx;
      const mins = stepIdx === 0 && steps.length > 1
        ? Math.round((steps[0] + steps[1]) / 2)
        : steps[stepIdx];
      next.interval = mins / 1440;
      next.due = now + mins * MIN_MS;
      if (isFSRS && card.state === "new") {
        next.stability = fsrsInitStability(2);
        next.difficulty = fsrsInitDifficulty(2);
      }
      return { next, label: formatDuration(mins * MIN_MS) };
    }

    if (rate === "good") {
      if (stepIdx + 1 < steps.length) {
        next.state = "learning";
        next.stepIndex = stepIdx + 1;
        const mins = steps[next.stepIndex];
        next.interval = mins / 1440;
        next.due = now + mins * MIN_MS;
        return { next, label: formatDuration(mins * MIN_MS) };
      }
      next.state = "review";
      next.stepIndex = 0;
      if (isFSRS) {
        const initS = card.stability > 0 ? Math.max(card.stability, fsrsInitStability(3)) : fsrsInitStability(3);
        const initD = card.state === "new" ? fsrsInitDifficulty(3) : next.difficulty;
        next.stability = initS;
        next.difficulty = initD;
        next.interval = Math.max(1, fsrsInterval(initS, s.desiredRetention));
      } else {
        next.interval = 1;
      }
      next.prevInterval = next.interval;
      next.due = now + next.interval * DAY_MS;
      return { next, label: formatDuration(next.interval * DAY_MS) };
    }

    next.state = "review";
    next.stepIndex = 0;
    if (isFSRS) {
      const initS = fsrsInitStability(4);
      next.stability = initS;
      next.difficulty = fsrsInitDifficulty(4);
      next.interval = Math.max(2, fsrsInterval(initS, s.desiredRetention));
    } else {
      next.interval = 4;
    }
    next.prevInterval = next.interval;
    next.due = now + next.interval * DAY_MS;
    return { next, label: formatDuration(next.interval * DAY_MS) };
  }

  if (next.state === "relearning") {
    const steps = s.relearningSteps;
    const stepIdx = clamp(next.stepIndex, 0, steps.length - 1);

    if (rate === "again") {
      next.state = "relearning";
      next.stepIndex = 0;
      const mins = steps[0];
      next.due = now + mins * MIN_MS;
      return { next, label: formatDuration(mins * MIN_MS) };
    }

    if (rate === "hard") {
      next.state = "relearning";
      next.stepIndex = stepIdx;
      const mins = steps[stepIdx];
      next.due = now + mins * MIN_MS;
      return { next, label: formatDuration(mins * MIN_MS) };
    }

    if (rate === "good") {
      if (stepIdx + 1 < steps.length) {
        next.state = "relearning";
        next.stepIndex = stepIdx + 1;
        const mins = steps[next.stepIndex];
        next.due = now + mins * MIN_MS;
        return { next, label: formatDuration(mins * MIN_MS) };
      }
      next.state = "review";
      next.stepIndex = 0;
      if (isFSRS) {
        next.interval = Math.max(1, fsrsInterval(Math.max(0.5, next.stability), s.desiredRetention));
      } else {
        next.interval = Math.max(1, Math.round((card.prevInterval || 2) * 0.5));
      }
      next.prevInterval = next.interval;
      next.due = now + next.interval * DAY_MS;
      return { next, label: formatDuration(next.interval * DAY_MS) };
    }

    next.state = "review";
    next.stepIndex = 0;
    const baseGood = isFSRS
      ? Math.max(1, fsrsInterval(Math.max(0.5, next.stability), s.desiredRetention))
      : Math.max(1, Math.round((card.prevInterval || 2) * 0.5));
    next.interval = Math.max(2, baseGood + 1);
    next.prevInterval = next.interval;
    next.due = now + next.interval * DAY_MS;
    return { next, label: formatDuration(next.interval * DAY_MS) };
  }

  const curIvl = Math.max(1, card.interval || 1);
  if (rate === "again") {
    next.lapses += 1;
    next.prevInterval = curIvl;
    if (isFSRS) {
      const elapsed = card.lastReview ? Math.max(0, (now - card.lastReview) / DAY_MS) : curIvl;
      const r = fsrsRetrievability(elapsed, Math.max(0.5, next.stability || curIvl));
      next.stability = fsrsForgetStability(next.difficulty, Math.max(0.5, next.stability || curIvl), r);
      next.difficulty = fsrsNextDifficulty(next.difficulty, 1);
    } else {
      next.ease = Math.max(1.3, next.ease - 0.2);
    }
    const mins = s.relearningSteps[0];
    next.state = "relearning";
    next.stepIndex = 0;
    next.interval = mins / 1440;
    next.due = now + mins * MIN_MS;
    return { next, label: formatDuration(mins * MIN_MS) };
  }

  if (isFSRS) {
    const elapsed = card.lastReview ? Math.max(0.1, (now - card.lastReview) / DAY_MS) : curIvl;
    const baseS = Math.max(0.5, next.stability || curIvl);
    const r = fsrsRetrievability(elapsed, baseS);

    const hardS = fsrsRecallStability(next.difficulty, baseS, r, 2);
    const goodS = fsrsRecallStability(next.difficulty, baseS, r, 3);
    const easyS = fsrsRecallStability(next.difficulty, baseS, r, 4);

    const hardIvl = Math.max(1, fsrsInterval(hardS, s.desiredRetention));
    const goodIvl = Math.max(hardIvl + 1, fsrsInterval(goodS, s.desiredRetention));
    const easyIvl = Math.max(goodIvl + 1, fsrsInterval(easyS, s.desiredRetention));

    next.difficulty = fsrsNextDifficulty(next.difficulty, grade);
    if (rate === "hard") {
      next.stability = hardS;
      next.interval = hardIvl;
    } else if (rate === "good") {
      next.stability = goodS;
      next.interval = goodIvl;
    } else {
      next.stability = easyS;
      next.interval = easyIvl;
    }
  } else {
    if (rate === "hard") {
      next.ease = Math.max(1.3, next.ease - 0.15);
      next.interval = Math.max(curIvl + 1, Math.round(curIvl * 1.2));
    } else if (rate === "good") {
      next.interval = Math.max(curIvl + 1, Math.round(curIvl * next.ease));
    } else {
      next.ease = Math.min(3.5, next.ease + 0.15);
      next.interval = Math.max(curIvl + 2, Math.round(curIvl * next.ease * 1.3));
    }
  }

  next.state = "review";
  next.stepIndex = 0;
  next.prevInterval = next.interval;
  next.due = now + next.interval * DAY_MS;
  return { next, label: formatDuration(next.interval * DAY_MS) };
}

/* ---------------- Navegación entre vistas ---------------- */

function playElementAnim(el, cls) {
  if (!el) return;
  el.classList.remove("view-anim-fade", "view-anim-slide", "card-anim-enter", "reveal-anim");
  void el.offsetWidth;
  el.classList.add(cls);
}

function triggerBoltCelebration() {
  const el = document.getElementById("bolt-celebration");
  if (!el) return;
  el.classList.remove("hidden");
  const svg = el.querySelector("svg");
  if (svg) {
    svg.style.animation = "none";
    void svg.offsetWidth;
    svg.style.animation = "";
  }
  setTimeout(() => el.classList.add("hidden"), 950);
}

function switchView(viewName, title = "Card Flash") {
  activeView = viewName;
  clearWaitingTimer();

  const topTabs = new Set(["decks", "grammar", "settings"]);
  const isTopTab = topTabs.has(viewName);

  const views = ["decks-view", "grammar-view", "stats-view", "settings-view", "study-view", "browser-view"];
  const footers = ["study-footer", "browser-footer"];
  views.forEach((id) => document.getElementById(id)?.classList.add("hidden"));
  footers.forEach((id) => document.getElementById(id)?.classList.add("hidden"));

  const targetView = document.getElementById(`${viewName}-view`);
  if (targetView) {
    targetView.classList.remove("hidden");
    playElementAnim(targetView, isTopTab ? "view-anim-fade" : "view-anim-slide");
  }
  document.getElementById(`${viewName}-footer`)?.classList.remove("hidden");

  document.getElementById("header-title").textContent = title;
  document.getElementById("header-title").classList.toggle("hidden", isTopTab);
  document.getElementById("profile-header-btn")?.classList.toggle("hidden", !isTopTab);
  document.getElementById("back-btn").classList.toggle("hidden", isTopTab);
  document.getElementById("home-header-actions").classList.toggle("hidden", !isTopTab);
  document.getElementById("study-header-actions").classList.toggle("hidden", viewName !== "study");
  document.getElementById("floating-tabbar")?.classList.toggle("hidden", !isTopTab);

  if (isTopTab) {
    document.querySelectorAll("#floating-tabbar .tab-item").forEach((btn) => {
      const active = btn.getAttribute("data-tab") === viewName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-current", active ? "page" : "false");
    });
    updateHeaderStreak();
  }
}

on("profile-header-btn", "click", () => {
  openStatsView();
});

document.querySelectorAll("#floating-tabbar .tab-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.getAttribute("data-tab");
    if (tab === "decks") {
      switchView("decks", "Card Flash");
      renderDecks();
    } else if (tab === "grammar") {
      openGrammarView();
    } else if (tab === "settings") {
      openSettingsView();
    }
  });
});

on("streak-pill-btn", "click", () => {
  openStreakSheet();
});

on("back-btn", "click", () => {
  if (activeView === "study") exitStudy();
  else {
    switchView("decks", "Card Flash");
    renderDecks();
  }
});

/* ---------------- Notificaciones Toast y Diálogos in-app ---------------- */

function showToast(message, type = "info", duration = 2600) {
  const toast = document.getElementById("app-toast");
  if (!toast) return;
  if (toastTimer) clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = "app-toast";
  if (type === "success") toast.classList.add("toast-success");
  if (type === "error") toast.classList.add("toast-error");
  toast.classList.remove("hidden");
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, duration);
}

function closeDialog(result = null) {
  closeModal("dialog-modal");
  if (activeDialogResolver) {
    const resolve = activeDialogResolver;
    activeDialogResolver = null;
    resolve(result);
  }
}

function showDialog({ title = "Aviso", message = "", buttons = [{ label: "Aceptar", value: true, variant: "primary" }] }) {
  if (activeDialogResolver) closeDialog(null);

  const titleEl = document.getElementById("dialog-title");
  const msgEl = document.getElementById("dialog-message");
  const actionsEl = document.getElementById("dialog-actions");
  if (!titleEl || !msgEl || !actionsEl) return Promise.resolve(null);

  titleEl.textContent = title;
  msgEl.textContent = message;
  actionsEl.innerHTML = "";
  actionsEl.className = buttons.length > 2 ? "modal-actions-stack" : "modal-actions";

  return new Promise((resolve) => {
    activeDialogResolver = resolve;
    buttons.forEach((btnCfg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn-${btnCfg.variant || "secondary"}`;
      if (buttons.length > 2) btn.classList.add("full-width");
      btn.textContent = btnCfg.label;
      btn.addEventListener("click", () => closeDialog(btnCfg.value));
      actionsEl.appendChild(btn);
    });
    openModal("dialog-modal");
  });
}

function showAlert(message, title = "Aviso") {
  return showDialog({
    title,
    message,
    buttons: [{ label: "Entendido", value: true, variant: "primary" }]
  });
}

function showConfirm(message, title = "Confirmar", confirmLabel = "Confirmar", danger = false) {
  return showDialog({
    title,
    message,
    buttons: [
      { label: "Cancelar", value: false, variant: "secondary" },
      { label: confirmLabel, value: true, variant: danger ? "danger" : "primary" }
    ]
  });
}

on("dialog-close-x", "click", () => closeDialog(null));

/* ---------------- Estado de red / offline ---------------- */

function updateOfflineBadge() {
  const badge = document.getElementById("offline-badge");
  if (!badge) return;
  badge.classList.toggle("hidden", navigator.onLine);
}

window.addEventListener("online", () => {
  updateOfflineBadge();
  showToast("Conexión restablecida", "success", 2000);
});

window.addEventListener("offline", () => {
  updateOfflineBadge();
  showToast("Modo sin conexión activo", "info", 2200);
});

/* ---------------- Conteos y render de mazos ---------------- */

function isCardBuried(card, now = Date.now()) {
  return Boolean(card.buriedUntil && card.buriedUntil > now);
}

function getDeckCounts(deckName, ignoreLimits = false, now = Date.now()) {
  const cards = db.decks[deckName] || [];
  const settings = getDeckSettings(deckName);
  const today = getTodayDeckStats(deckName);

  let rawNew = 0;
  let learnCount = 0;
  let rawReview = 0;

  for (const c of cards) {
    if (c.suspended || isCardBuried(c, now)) continue;
    if (c.state === "new") {
      rawNew++;
    } else if (c.state === "learning" || c.state === "relearning") {
      if ((c.due || 0) <= now + 20 * MIN_MS) learnCount++;
    } else if ((c.due || 0) <= now) {
      rawReview++;
    }
  }

  const newCap = !ignoreLimits && settings.newPerDay > 0
    ? Math.max(0, settings.newPerDay - (today.newStudied || 0))
    : rawNew;
  const revCap = !ignoreLimits && settings.reviewsPerDay > 0
    ? Math.max(0, settings.reviewsPerDay - (today.reviewed || 0))
    : rawReview;

  return {
    newCount: Math.min(rawNew, newCap),
    learnCount,
    reviewCount: Math.min(rawReview, revCap),
    rawNew,
    rawReview
  };
}

function renderDecks() {
  const deckListEl = document.getElementById("deck-list");
  if (!deckListEl) return;
  deckListEl.innerHTML = "";
  const deckNames = Object.keys(db.decks);

  if (deckNames.length === 0) {
    deckListEl.innerHTML = `
      <div class="empty-state">
        No tienes mazos creados todavía.<br>
        Pulsa <strong>+ Nuevo Mazo</strong> abajo para empezar.
      </div>`;
    return;
  }

  deckNames.forEach((name) => {
    const cards = db.decks[name] || [];
    const settings = getDeckSettings(name);
    const { newCount, learnCount, reviewCount } = getDeckCounts(name);

    const cardEl = document.createElement("div");
    cardEl.className = "deck-card";
    cardEl.innerHTML = `
      <div class="deck-info">
        <div class="deck-title">${escapeHTML(name)}</div>
        <div class="deck-subtitle">
          <span>${cards.length} ${cards.length === 1 ? "tarjeta" : "tarjetas"}</span>
          <span class="deck-algo-tag">${settings.algorithm.toUpperCase()}</span>
        </div>
      </div>
      <div class="deck-right">
        <span class="deck-count ${newCount > 0 ? "has-new" : ""}">${newCount}</span>
        <span class="deck-count ${learnCount > 0 ? "has-learn" : ""}">${learnCount}</span>
        <span class="deck-count ${reviewCount > 0 ? "has-review" : ""}">${reviewCount}</span>
        <button type="button" class="deck-icon-action deck-more-btn" title="Más opciones" aria-label="Opciones de ${escapeHTML(name)}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="5" cy="12" r="1.8"></circle>
            <circle cx="12" cy="12" r="1.8"></circle>
            <circle cx="19" cy="12" r="1.8"></circle>
          </svg>
        </button>
      </div>`;

    cardEl.addEventListener("click", () => startStudy(name, false));
    cardEl.querySelector(".deck-more-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      openDeckActionMenu(name);
    });
    deckListEl.appendChild(cardEl);
  });
}

async function openDeckActionMenu(name) {
  const action = await showDialog({
    title: name,
    message: "Elige una acción para este mazo:",
    buttons: [
      { label: "Ver y buscar tarjetas", value: "browse", variant: "primary" },
      { label: "Estudio personalizado / Examen", value: "custom", variant: "secondary" },
      { label: "Opciones del mazo", value: "settings", variant: "secondary" },
      { label: "Eliminar mazo", value: "delete", variant: "danger" }
    ]
  });

  if (action === "browse") openCardBrowser(name);
  else if (action === "custom") promptCustomStudyForDeck(name);
  else if (action === "settings") openDeckSettingsModal(name);
  else if (action === "delete") openDeleteDeckModal(name);
}

/* ---------------- Gestión de modales ---------------- */

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("hidden");
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("hidden");
}

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close")));
});

document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target !== backdrop) return;
    if (backdrop.id === "dialog-modal") {
      closeDialog(null);
    } else {
      closeModal(backdrop.id);
    }
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const openBackdrops = Array.from(document.querySelectorAll(".modal-backdrop:not(.hidden)"));
  if (openBackdrops.length === 0) return;
  const topModal = openBackdrops[openBackdrops.length - 1];
  if (topModal.id === "dialog-modal") {
    closeDialog(null);
  } else {
    closeModal(topModal.id);
  }
});

function populateDeckSelect(selectId, preferredDeck = null) {
  const select = document.getElementById(selectId);
  if (!select) return;
  select.innerHTML = "";
  Object.keys(db.decks).forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    select.appendChild(opt);
  });
  if (preferredDeck && db.decks[preferredDeck]) select.value = preferredDeck;
}

/* ---------------- Opciones del mazo ---------------- */

function syncRetentionVisibility() {
  const algo = document.getElementById("settings-algorithm")?.value;
  const group = document.getElementById("settings-retention-group");
  if (group) group.classList.toggle("hidden", algo !== "fsrs");
}

on("settings-algorithm", "change", syncRetentionVisibility);

function openDeckSettingsModal(deckName) {
  settingsDeckName = deckName;
  const s = getDeckSettings(deckName);
  const cards = db.decks[deckName] || [];
  const now = Date.now();
  const hiddenCount = cards.filter((c) => c.suspended || isCardBuried(c, now)).length;

  document.getElementById("settings-deck-name").value = deckName;
  document.getElementById("settings-algorithm").value = s.algorithm;
  document.getElementById("settings-retention").value = s.desiredRetention.toFixed(2);
  document.getElementById("settings-new-limit").value = s.newPerDay;
  document.getElementById("settings-review-limit").value = s.reviewsPerDay;
  document.getElementById("settings-learning-steps").value = s.learningSteps.join(", ");
  document.getElementById("settings-relearning-steps").value = s.relearningSteps.join(", ");
  document.getElementById("settings-new-order").value = s.newOrder;
  document.getElementById("settings-tts-lang").value = s.ttsLang || "";
  document.getElementById("settings-gender-colors").value = s.genderColors ? "on" : "off";
  document.getElementById("settings-tts-auto").checked = Boolean(s.ttsAuto);

  const hiddenBox = document.getElementById("settings-hidden-cards-box");
  const hiddenText = document.getElementById("settings-hidden-cards-text");
  if (hiddenCount > 0) {
    hiddenText.textContent = `${hiddenCount} ${hiddenCount === 1 ? "tarjeta suspendida o enterrada" : "tarjetas suspendidas o enterradas"}`;
    hiddenBox.classList.remove("hidden");
  } else {
    hiddenBox.classList.add("hidden");
  }

  syncRetentionVisibility();
  openModal("deck-settings-modal");
}

on("settings-unhide-btn", "click", () => {
  if (!settingsDeckName || !db.decks[settingsDeckName]) return;
  let restored = 0;
  for (const c of db.decks[settingsDeckName]) {
    if (c.suspended || c.buriedUntil) {
      c.suspended = false;
      c.buriedUntil = 0;
      restored++;
    }
  }
  saveDatabase();
  renderDecks();
  document.getElementById("settings-hidden-cards-box").classList.add("hidden");
  showToast(`${restored} ${restored === 1 ? "tarjeta reactivada" : "tarjetas reactivadas"}`, "success");
});

on("deck-settings-form", "submit", async (e) => {
  e.preventDefault();
  if (!settingsDeckName || !db.decks[settingsDeckName]) return;

  const newName = document.getElementById("settings-deck-name").value.trim();
  if (!newName) {
    await showAlert("El nombre del mazo no puede estar vacío.", "Nombre requerido");
    return;
  }

  if (newName !== settingsDeckName) {
    const conflict = Object.keys(db.decks).find(
      (d) => d !== settingsDeckName && d.toLowerCase() === newName.toLowerCase()
    );
    if (conflict) {
      await showAlert(`Ya existe otro mazo llamado "${conflict}".`, "Nombre duplicado");
      return;
    }
  }

  const nextSettings = normalizeDeckSettings({
    algorithm: document.getElementById("settings-algorithm").value,
    desiredRetention: Number(document.getElementById("settings-retention").value),
    newPerDay: Number(document.getElementById("settings-new-limit").value),
    reviewsPerDay: Number(document.getElementById("settings-review-limit").value),
    learningSteps: parseStepsInput(document.getElementById("settings-learning-steps").value, [1, 10]),
    relearningSteps: parseStepsInput(document.getElementById("settings-relearning-steps").value, [10]),
    newOrder: document.getElementById("settings-new-order").value,
    ttsLang: document.getElementById("settings-tts-lang").value,
    ttsAuto: document.getElementById("settings-tts-auto").checked,
    genderColors: document.getElementById("settings-gender-colors").value === "on"
  }, newName);

  if (newName !== settingsDeckName) {
    const newDecks = {};
    const newAllSettings = {};
    for (const k of Object.keys(db.decks)) {
      if (k === settingsDeckName) {
        newDecks[newName] = db.decks[k];
        newAllSettings[newName] = nextSettings;
      } else {
        newDecks[k] = db.decks[k];
        newAllSettings[k] = getDeckSettings(k);
      }
    }
    db.decks = newDecks;
    db.deckSettings = newAllSettings;

    for (const dayStats of Object.values(db.dailyStats || {})) {
      if (dayStats[settingsDeckName]) {
        dayStats[newName] = dayStats[settingsDeckName];
        delete dayStats[settingsDeckName];
      }
    }
    if (currentDeckName === settingsDeckName) currentDeckName = newName;
    if (browserDeckName === settingsDeckName) browserDeckName = newName;
  } else {
    db.deckSettings[settingsDeckName] = nextSettings;
  }

  await saveDatabase();
  renderDecks();
  closeModal("deck-settings-modal");
  showToast("Opciones guardadas", "success");
});

/* ---------------- Crear y eliminar mazos ---------------- */

on("new-deck-btn", "click", () => {
  const input = document.getElementById("new-deck-name");
  if (input) input.value = "";
  openModal("new-deck-modal");
  setTimeout(() => input && input.focus(), 60);
});

on("new-deck-form", "submit", async (e) => {
  e.preventDefault();
  const input = document.getElementById("new-deck-name");
  const name = input ? input.value.trim() : "";
  if (!name) return;
  const existing = Object.keys(db.decks).find((d) => d.toLowerCase() === name.toLowerCase());
  if (existing) {
    await showAlert(`Ya existe un mazo llamado "${existing}".`, "Nombre duplicado");
    return;
  }
  db.decks[name] = [];
  db.deckSettings[name] = normalizeDeckSettings({}, name);
  saveDatabase();
  renderDecks();
  closeModal("new-deck-modal");
  showToast(`Mazo "${name}" creado`, "success");
});

function openDeleteDeckModal(name) {
  deckToDelete = name;
  const count = (db.decks[name] || []).length;
  const msg = document.getElementById("delete-deck-message");
  if (msg) {
    msg.textContent = `¿Seguro que quieres eliminar el mazo "${name}" y sus ${count} ${count === 1 ? "tarjeta" : "tarjetas"}? Esta acción no se puede deshacer.`;
  }
  openModal("delete-deck-modal");
}

on("confirm-delete-deck-btn", "click", () => {
  if (!deckToDelete) return;
  const deletedName = deckToDelete;
  delete db.decks[deckToDelete];
  if (db.deckSettings) delete db.deckSettings[deckToDelete];
  saveDatabase();
  deckToDelete = null;
  renderDecks();
  closeModal("delete-deck-modal");
  showToast(`Mazo "${deletedName}" eliminado`);
});

/* ---------------- Añadir y editar palabra (Básica, Inversa, Type-in, Cloze) ---------------- */

function syncWordTypeUI() {
  const type = document.getElementById("word-type-select")?.value || "basic";
  const frontLabel = document.getElementById("word-front-label");
  const meaningLabel = document.getElementById("word-meaning-label");
  const exampleLabel = document.getElementById("word-example-label");
  const frontInput = document.getElementById("word-front-input");
  const meaningInput = document.getElementById("word-meaning-input");
  const exampleInput = document.getElementById("word-example-input");

  if (type === "cloze") {
    if (frontLabel) frontLabel.textContent = "Frase completa";
    if (meaningLabel) meaningLabel.textContent = "Palabra a ocultar en el hueco";
    if (exampleLabel) exampleLabel.innerHTML = 'Traducción o pista <span class="optional-tag">(opcional)</span>';
    if (frontInput) frontInput.placeholder = "Ej. Ich gehe morgen ins Kino.";
    if (meaningInput) meaningInput.placeholder = "Ej. morgen";
    if (exampleInput) exampleInput.placeholder = "Ej. Voy mañana al cine.";
  } else if (type === "typein") {
    if (frontLabel) frontLabel.textContent = "Pregunta (lo que verás)";
    if (meaningLabel) meaningLabel.textContent = "Respuesta exacta a escribir";
    if (exampleLabel) exampleLabel.innerHTML = 'Frase de ejemplo o pista <span class="optional-tag">(opcional)</span>';
    if (frontInput) frontInput.placeholder = "Ej. la mesa";
    if (meaningInput) meaningInput.placeholder = "Ej. der Tisch";
    if (exampleInput) exampleInput.placeholder = "Ej. Der Tisch ist groß.";
  } else {
    if (frontLabel) frontLabel.textContent = "Palabra o expresión";
    if (meaningLabel) meaningLabel.textContent = "Significado";
    if (exampleLabel) exampleLabel.innerHTML = 'Frase de ejemplo <span class="optional-tag">(opcional)</span>';
    if (frontInput) frontInput.placeholder = "Ej. die Voraussetzung, -en";
    if (meaningInput) meaningInput.placeholder = "Ej. el requisito / la condición";
    if (exampleInput) exampleInput.placeholder = "Ej. Gute Deutschkenntnisse sind eine Voraussetzung.";
  }
}

on("word-type-select", "change", syncWordTypeUI);

function checkDuplicateWord() {
  const deckName = editingCardRef ? editingCardRef.deckName : document.getElementById("word-deck-select")?.value;
  const frontVal = document.getElementById("word-front-input")?.value;
  const warningEl = document.getElementById("duplicate-warning");
  const normFront = normalizeWord(frontVal);
  if (!warningEl) return null;

  if (!deckName || !normFront || !db.decks[deckName]) {
    warningEl.classList.add("hidden");
    return null;
  }
  const found = db.decks[deckName].find(
    (card) => normalizeWord(card.front) === normFront && (!editingCardRef || card.id !== editingCardRef.card.id)
  );
  if (found) {
    warningEl.innerHTML = `⚠️ Esta palabra ya existe en <strong>${escapeHTML(deckName)}</strong>:<br>«${escapeHTML(stripHTML(found.back))}»`;
    warningEl.classList.remove("hidden");
    return found;
  }
  warningEl.classList.add("hidden");
  return null;
}

on("word-front-input", "input", () => {
  document.getElementById("word-saved-toast")?.classList.add("hidden");
  checkDuplicateWord();
});

on("word-deck-select", "change", () => {
  document.getElementById("word-saved-toast")?.classList.add("hidden");
  checkDuplicateWord();
});

function openAddWordModal(preferredDeck = null) {
  editingCardRef = null;
  document.getElementById("add-word-title").textContent = "Añadir palabra";
  document.getElementById("word-deck-group").classList.remove("hidden");
  document.getElementById("save-word-next-btn").classList.remove("hidden");
  populateDeckSelect("word-deck-select", preferredDeck || currentDeckName || browserDeckName);
  document.getElementById("word-type-select").value = lastSelectedCardType || "basic";
  document.getElementById("word-front-input").value = "";
  document.getElementById("word-meaning-input").value = "";
  document.getElementById("word-example-input").value = "";
  document.getElementById("duplicate-warning")?.classList.add("hidden");
  document.getElementById("word-saved-toast")?.classList.add("hidden");
  syncWordTypeUI();
  openModal("add-word-modal");
  setTimeout(() => document.getElementById("word-front-input")?.focus(), 60);
}

on("add-word-btn", "click", async () => {
  if (Object.keys(db.decks).length === 0) {
    await showAlert("Primero crea un mazo pulsando '+ Nuevo Mazo'.", "Sin mazos");
    return;
  }
  openAddWordModal();
});

on("browser-add-word-btn", "click", () => {
  openAddWordModal(browserDeckName);
});

function openEditCardModal(deckName, card) {
  editingCardRef = { deckName, card };
  const { meaning, example } = extractMeaningAndExample(card);
  const cardType = card.cardType || "basic";
  document.getElementById("add-word-title").textContent = "Editar tarjeta";
  document.getElementById("word-deck-group").classList.add("hidden");
  document.getElementById("save-word-next-btn").classList.add("hidden");
  document.getElementById("word-type-select").value = cardType;
  document.getElementById("word-front-input").value = card.front;
  document.getElementById("word-meaning-input").value = cardType === "cloze" ? (card.clozeTarget || meaning) : meaning;
  document.getElementById("word-example-input").value = example;
  document.getElementById("duplicate-warning")?.classList.add("hidden");
  document.getElementById("word-saved-toast")?.classList.add("hidden");
  syncWordTypeUI();
  openModal("add-word-modal");
  setTimeout(() => document.getElementById("word-front-input")?.focus(), 60);
}

on("edit-card-btn", "click", () => {
  if (currentCard && currentDeckName) openEditCardModal(currentDeckName, currentCard);
});

async function handleSaveWord(keepOpen) {
  const deckName = editingCardRef ? editingCardRef.deckName : document.getElementById("word-deck-select").value;
  const selectedType = document.getElementById("word-type-select").value;
  const rawFront = document.getElementById("word-front-input").value.trim();
  const meaning = document.getElementById("word-meaning-input").value.trim();
  const example = document.getElementById("word-example-input").value.trim();

  if (!deckName || !rawFront || !meaning) {
    await showAlert(
      selectedType === "cloze"
        ? "Escribe la frase completa y la palabra que quieres ocultar."
        : "Escribe al menos la palabra y su significado.",
      "Campos obligatorios"
    );
    return;
  }

  const parsedLegacy = parseLegacyCloze(rawFront);
  const front = parsedLegacy.targets.length > 0 ? parsedLegacy.cleaned : rawFront;
  let clozeTarget = "";

  if (selectedType === "cloze") {
    clozeTarget = parsedLegacy.targets.length > 0 ? parsedLegacy.targets.join(", ") : meaning;
    const targets = clozeTarget.split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
    const hasMatch = targets.some((t) => front.toLowerCase().includes(t.toLowerCase()));
    if (!hasMatch) {
      await showAlert(
        `La palabra «${clozeTarget}» no aparece dentro de la frase.\nEscribe en «Palabra a ocultar» exactamente la palabra que está en tu frase.`,
        "No coincide con la frase"
      );
      return;
    }
  }

  const duplicate = checkDuplicateWord();
  if (duplicate) {
    const proceed = await showConfirm(
      `La palabra "${front}" ya está en "${deckName}". ¿Quieres guardarla de todas formas?`,
      "Palabra duplicada",
      "Guardar igual"
    );
    if (!proceed) return;
  }

  if (editingCardRef) {
    const card = editingCardRef.card;
    const isReverse = selectedType === "reverse";
    const pairId = isReverse ? (card.pairId || `pair_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`) : null;

    card.cardType = selectedType;
    card.pairId = pairId;
    card.clozeTarget = selectedType === "cloze" ? clozeTarget : "";
    card.front = front;
    card.meaning = meaning;
    card.example = example;
    card.back = buildBackHTML(meaning, example);

    let createdReverse = false;
    if (isReverse) {
      const sibling = (db.decks[deckName] || []).find(
        (c) => c.id !== card.id && ((c.pairId && c.pairId === pairId) || normalizeWord(c.front) === normalizeWord(meaning))
      );
      if (sibling) {
        sibling.cardType = "reverse";
        sibling.pairId = pairId;
        sibling.front = meaning;
        sibling.meaning = front;
        sibling.example = example;
        sibling.back = buildBackHTML(front, example);
      } else {
        const revCard = normalizeCard({
          id: `card_rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          cardType: "reverse",
          pairId,
          front: meaning,
          back: buildBackHTML(front, example),
          meaning: front,
          example,
          state: "new",
          due: Date.now()
        });
        db.decks[deckName].push(revCard);
        if (activeView === "study" && studySession && studySession.deckName === deckName) {
          studySession.newQueue.push(revCard);
          updateStudyCounters();
        }
        createdReverse = true;
      }
    }

    editingCardRef = null;
    lastSelectedCardType = selectedType;
    saveDatabase();
    closeModal("add-word-modal");
    if (activeView === "study") {
      renderCurrentCardText();
      const typeBox = document.getElementById("type-answer-box");
      const typeInput = document.getElementById("type-answer-input");
      const typeResult = document.getElementById("type-answer-result");
      const isTypeIn = card.cardType === "typein";
      if (typeBox) typeBox.classList.toggle("hidden", !(isTypeIn && showingFront));
      if (typeResult) typeResult.classList.add("hidden");
      if (isTypeIn && showingFront && typeInput) {
        typeInput.value = "";
        setTimeout(() => typeInput.focus(), 60);
      }
    }
    if (activeView === "browser") renderCardBrowser();
    renderDecks();
    showToast(createdReverse ? "Guardada como Básica + Inversa (2 tarjetas)" : "Tarjeta actualizada", "success");
    return;
  }

  lastSelectedCardType = selectedType;
  const pairId = selectedType === "reverse" ? `pair_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` : null;

  db.decks[deckName].push(
    normalizeCard({
      id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      cardType: selectedType,
      pairId,
      clozeTarget: selectedType === "cloze" ? clozeTarget : "",
      front,
      back: buildBackHTML(meaning, example),
      meaning,
      example,
      state: "new",
      due: Date.now()
    })
  );

  if (selectedType === "reverse") {
    db.decks[deckName].push(
      normalizeCard({
        id: `card_rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        cardType: "reverse",
        pairId,
        front: meaning,
        back: buildBackHTML(front, example),
        meaning: front,
        example,
        state: "new",
        due: Date.now()
      })
    );
  }

  saveDatabase();
  renderDecks();
  if (activeView === "browser") renderCardBrowser();

  if (keepOpen) {
    document.getElementById("word-front-input").value = "";
    document.getElementById("word-meaning-input").value = "";
    document.getElementById("word-example-input").value = "";
    document.getElementById("duplicate-warning")?.classList.add("hidden");
    const toast = document.getElementById("word-saved-toast");
    if (toast) {
      toast.textContent = selectedType === "reverse"
        ? `✓ "${front}" (ambas direcciones) guardada en ${deckName}`
        : `✓ "${front}" guardada en ${deckName}`;
      toast.classList.remove("hidden");
    }
    document.getElementById("word-front-input")?.focus();
  } else {
    closeModal("add-word-modal");
    showToast(selectedType === "reverse" ? "2 tarjetas (directa e inversa) guardadas" : "Tarjeta guardada", "success");
  }
}

on("save-word-next-btn", "click", () => handleSaveWord(true));
on("add-word-form", "submit", (e) => {
  e.preventDefault();
  handleSaveWord(false);
});

/* ---------------- Explorador de tarjetas ---------------- */

function openCardBrowser(deckName) {
  browserDeckName = deckName;
  browserFilter = "all";
  document.getElementById("browser-search-input").value = "";
  document.querySelectorAll("#browser-filters .filter-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.getAttribute("data-filter") === "all");
  });
  switchView("browser", `${deckName} · Tarjetas`);
  renderCardBrowser();
}

on("browser-search-input", "input", renderCardBrowser);
document.querySelectorAll("#browser-filters .filter-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    browserFilter = chip.getAttribute("data-filter") || "all";
    document.querySelectorAll("#browser-filters .filter-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    renderCardBrowser();
  });
});

function renderCardBrowser() {
  const listEl = document.getElementById("browser-list");
  const countEl = document.getElementById("browser-count-label");
  if (!listEl || !browserDeckName) return;

  const query = normalizeWord(document.getElementById("browser-search-input")?.value);
  const allCards = db.decks[browserDeckName] || [];
  const settings = getDeckSettings(browserDeckName);

  const filtered = allCards.filter((c) => {
    if (browserFilter === "new" && c.state !== "new") return false;
    if (browserFilter === "learning" && c.state !== "learning" && c.state !== "relearning") return false;
    if (browserFilter === "review" && c.state !== "review") return false;
    if (browserFilter === "suspended" && !c.suspended) return false;

    if (!query) return true;
    const hay = `${c.front} ${c.meaning || ""} ${c.example || ""} ${stripHTML(c.back)}`.toLowerCase();
    return hay.includes(query);
  });

  if (countEl) {
    countEl.textContent = `Mostrando ${filtered.length} de ${allCards.length} tarjetas`;
  }

  listEl.innerHTML = "";
  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty-state">No hay tarjetas que coincidan con este filtro.</div>`;
    return;
  }

  filtered.forEach((card) => {
    const item = document.createElement("div");
    item.className = "browser-item";
    const stateLabel = card.suspended
      ? "Suspendida"
      : card.state === "new"
        ? "Nueva"
        : card.state === "review"
          ? `Repaso · ${card.interval}d`
          : "Aprendiendo";
    const badgeCls = card.suspended
      ? "badge-leech"
      : card.state === "new"
        ? "badge-new"
        : card.state === "review"
          ? "badge-review"
          : "badge-learn";

    const typeBadgeMap = { reverse: "Inversa", cloze: "Hueco", typein: "Escribir" };
    const typeLabel = typeBadgeMap[card.cardType] || "";
    const frontDisplay = card.cardType === "cloze"
      ? formatFrontHTML(card, settings, true)
      : applyGenderColorsHTML(escapeHTML(card.front), settings.genderColors);

    item.innerHTML = `
      <div class="browser-item-text">
        <div class="browser-item-front">${frontDisplay}</div>
        <div class="browser-item-back">${escapeHTML(card.meaning || stripHTML(card.back))}</div>
        <div class="browser-item-meta">
          <span class="card-badge ${badgeCls}">${stateLabel}</span>
          ${typeLabel ? `<span class="card-badge badge-type">${typeLabel}</span>` : ""}
        </div>
      </div>
      <div class="browser-item-actions">
        <button type="button" class="deck-icon-action browser-edit-btn" title="Editar" aria-label="Editar">${ICON_EDIT_SVG}</button>
        <button type="button" class="deck-icon-action browser-suspend-btn" title="${card.suspended ? "Reactivar" : "Suspender"}" aria-label="${card.suspended ? "Reactivar" : "Suspender"}">${card.suspended ? ICON_PLAY_SVG : ICON_PAUSE_SVG}</button>
        <button type="button" class="deck-icon-action delete-deck-btn browser-del-btn" title="Eliminar" aria-label="Eliminar">${ICON_TRASH_SVG}</button>
      </div>`;

    item.querySelector(".browser-edit-btn")?.addEventListener("click", () => {
      openEditCardModal(browserDeckName, card);
    });
    item.querySelector(".browser-suspend-btn")?.addEventListener("click", () => {
      card.suspended = !card.suspended;
      saveDatabase();
      renderCardBrowser();
      showToast(card.suspended ? "Tarjeta suspendida" : "Tarjeta reactivada");
    });
    item.querySelector(".browser-del-btn")?.addEventListener("click", async () => {
      const ok = await showConfirm(`¿Eliminar "${card.front}"?`, "Eliminar tarjeta", "Eliminar", true);
      if (!ok) return;
      db.decks[browserDeckName] = db.decks[browserDeckName].filter((c) => c.id !== card.id);
      saveDatabase();
      renderCardBrowser();
      showToast("Tarjeta eliminada");
    });

    listEl.appendChild(item);
  });
}

/* ---------------- Sección de Gramática ---------------- */

function openGrammarView() {
  document.getElementById("grammar-search-input").value = "";
  switchView("grammar", "Gramática");
  renderGrammarList();
}

on("grammar-search-input", "input", renderGrammarList);

function renderGrammarList() {
  const listEl = document.getElementById("grammar-list");
  if (!listEl) return;
  const query = normalizeWord(document.getElementById("grammar-search-input")?.value);
  const notes = (db.grammar || []).filter((g) => {
    if (!query) return true;
    return `${g.title} ${g.category} ${g.content}`.toLowerCase().includes(query);
  });

  listEl.innerHTML = "";
  if (notes.length === 0) {
    listEl.innerHTML = `<div class="empty-state">No hay apuntes de gramática que coincidan.</div>`;
    return;
  }

  notes.forEach((note) => {
    const card = document.createElement("div");
    card.className = "grammar-card";
    card.innerHTML = `
      <div class="grammar-card-header">
        <div>
          <div class="grammar-card-cat">${escapeHTML(note.category || "General")}</div>
          <div class="grammar-card-title">${escapeHTML(note.title)}</div>
        </div>
        <div class="browser-item-actions">
          <button type="button" class="deck-icon-action gram-edit-btn" title="Editar apunte" aria-label="Editar apunte">${ICON_EDIT_SVG}</button>
          <button type="button" class="deck-icon-action delete-deck-btn gram-del-btn" title="Eliminar apunte" aria-label="Eliminar apunte">${ICON_TRASH_SVG}</button>
        </div>
      </div>
      <div class="grammar-card-body">${escapeHTML(note.content)}</div>`;

    card.querySelector(".gram-edit-btn")?.addEventListener("click", () => openGrammarModal(note));
    card.querySelector(".gram-del-btn")?.addEventListener("click", async () => {
      const ok = await showConfirm(`¿Eliminar el apunte "${note.title}"?`, "Eliminar apunte", "Eliminar", true);
      if (!ok) return;
      db.grammar = (db.grammar || []).filter((g) => g.id !== note.id);
      saveDatabase();
      renderGrammarList();
      showToast("Apunte eliminado");
    });
    listEl.appendChild(card);
  });
}

function openGrammarModal(note = null) {
  editingGrammarId = note ? note.id : null;
  document.getElementById("grammar-modal-title").textContent = note ? "Editar apunte" : "Nuevo apunte de gramática";
  document.getElementById("grammar-title-input").value = note ? note.title : "";
  document.getElementById("grammar-category-input").value = note ? note.category : "Alemán · Gramática";
  document.getElementById("grammar-content-input").value = note ? note.content : "";
  openModal("grammar-modal");
  setTimeout(() => document.getElementById("grammar-title-input")?.focus(), 60);
}

on("new-grammar-btn", "click", () => openGrammarModal(null));

on("grammar-form", "submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("grammar-title-input").value.trim();
  const category = document.getElementById("grammar-category-input").value.trim() || "General";
  const content = document.getElementById("grammar-content-input").value.trim();

  if (!title || !content) {
    await showAlert("Escribe un título y la explicación del apunte.", "Campos obligatorios");
    return;
  }

  if (!db.grammar) db.grammar = [];
  if (editingGrammarId) {
    const existing = db.grammar.find((g) => g.id === editingGrammarId);
    if (existing) {
      existing.title = title;
      existing.category = category;
      existing.content = content;
    }
  } else {
    db.grammar.unshift({
      id: `gram_${Date.now()}`,
      title,
      category,
      content
    });
  }

  editingGrammarId = null;
  saveDatabase();
  closeModal("grammar-modal");
  renderGrammarList();
  showToast("Apunte guardado", "success");
});

/* ---------------- Importar CSV (con vista previa) y respaldos JSON ---------------- */

on("menu-import-csv", "click", () => {
  if (Object.keys(db.decks).length === 0) {
    db.decks["Alemán B1"] = [];
    db.deckSettings["Alemán B1"] = normalizeDeckSettings({}, "Alemán B1");
    saveDatabase();
    renderDecks();
  }
  populateDeckSelect("csv-deck-select");
  document.getElementById("csv-file-input").value = "";
  document.getElementById("csv-preview-box")?.classList.add("hidden");
  openModal("import-csv-modal");
});

function parseCSV(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  let delimiter = ",";
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\n" || text[i] === "\r") break;
    if (text[i] === ";") { delimiter = ";"; break; }
    if (text[i] === "\t") { delimiter = "\t"; break; }
  }
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === delimiter) {
        row.push(field);
        field = "";
      } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
        if (ch === "\r") i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else if (ch === "\r") {
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function extractValidCSVRows(text) {
  const rows = parseCSV(text);
  const headerWords = new Set(["frente", "front", "palabra", "word", "pregunta", "term", "término"]);
  const valid = [];
  rows.forEach((cols, idx) => {
    if (cols.length < 2) return;
    const front = String(cols[0] || "").trim();
    const meaning = String(cols[1] || "").trim();
    const example = String(cols[2] || "").trim();
    if (!front || !meaning) return;
    if (idx === 0 && headerWords.has(normalizeWord(front))) return;
    valid.push({ front, meaning, example });
  });
  return valid;
}

on("csv-file-input", "change", () => {
  const file = document.getElementById("csv-file-input").files[0];
  const previewBox = document.getElementById("csv-preview-box");
  if (!previewBox) return;
  if (!file) {
    previewBox.classList.add("hidden");
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    const valid = extractValidCSVRows(String(e.target.result || ""));
    if (valid.length === 0) {
      previewBox.textContent = "No se detectaron filas válidas (se necesitan al menos 2 columnas).";
    } else {
      const sample = valid.slice(0, 3).map((r, i) => `${i + 1}. ${r.front} → ${r.meaning}`).join("\n");
      previewBox.textContent = `Detectadas ${valid.length} tarjetas válidas:\n${sample}${valid.length > 3 ? "\n..." : ""}`;
    }
    previewBox.classList.remove("hidden");
  };
  reader.readAsText(file, "UTF-8");
});

on("confirm-import-csv-btn", "click", async () => {
  const deckName = document.getElementById("csv-deck-select").value;
  const file = document.getElementById("csv-file-input").files[0];
  if (!file) {
    await showAlert("Selecciona un archivo .CSV primero.", "Falta archivo");
    return;
  }
  if (!deckName || !db.decks[deckName]) {
    await showAlert("Selecciona un mazo válido.", "Error");
    return;
  }

  const reader = new FileReader();
  reader.onload = async (e) => {
    const validRows = extractValidCSVRows(String(e.target.result || ""));
    const existingSet = new Set(db.decks[deckName].map((c) => normalizeWord(c.front)));
    let added = 0;
    let skipped = 0;

    validRows.forEach((item, idx) => {
      const norm = normalizeWord(item.front);
      if (existingSet.has(norm)) {
        skipped++;
        return;
      }
      existingSet.add(norm);
      db.decks[deckName].push(
        normalizeCard({
          id: `csv_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
          cardType: "basic",
          front: item.front,
          back: buildBackHTML(item.meaning, item.example),
          meaning: item.meaning,
          example: item.example,
          state: "new",
          due: Date.now()
        })
      );
      added++;
    });

    saveDatabase();
    renderDecks();
    closeModal("import-csv-modal");
    await showAlert(
      `Importación completada en "${deckName}":\n• ${added} palabras nuevas añadidas\n• ${skipped} duplicadas omitidas`,
      "CSV importado"
    );
  };
  reader.onerror = () => {
    showAlert("No se pudo leer el archivo seleccionado.", "Error de lectura");
  };
  reader.readAsText(file, "UTF-8");
});

on("menu-export-json", "click", async () => {
  db.meta.lastBackupAt = Date.now();
  await saveDatabase();
  if (activeView === "settings") renderSettingsStorageCard();

  const filename = `cardflash_respaldo_${new Date().toISOString().slice(0, 10)}.json`;
  const payload = JSON.stringify(db, null, 2);
  const blob = new Blob([payload], { type: "application/json" });

  try {
    if (typeof File === "function" && navigator.canShare) {
      const file = new File([blob], filename, { type: "application/json" });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Respaldo Card Flash"
        });
        showToast("Respaldo compartido/guardado", "success");
        return;
      }
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 10000);
  showToast("Respaldo .JSON generado", "success");
});

on("menu-import-json", "click", () => {
  const input = document.getElementById("json-file-input");
  if (input) {
    input.value = "";
    input.click();
  }
});

on("json-file-input", "change", () => {
  const file = document.getElementById("json-file-input").files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const parsed = normalizeDatabase(JSON.parse(String(e.target.result || "")));
      if (!parsed) throw new Error("Formato inválido");

      const incomingDecks = Object.keys(parsed.decks).length;
      const incomingCards = Object.values(parsed.decks).reduce((acc, arr) => acc + arr.length, 0);

      const mode = await showDialog({
        title: "Restaurar respaldo",
        message: `El archivo contiene ${incomingDecks} mazos y ${incomingCards} tarjetas.\n¿Cómo quieres importarlo?`,
        buttons: [
          { label: "Fusionar con mis mazos", value: "merge", variant: "primary" },
          { label: "Reemplazar todo", value: "replace", variant: "danger" },
          { label: "Cancelar", value: "cancel", variant: "secondary" }
        ]
      });

      if (!mode || mode === "cancel") return;

      if (mode === "replace") {
        db = parsed;
      } else {
        for (const [name, cards] of Object.entries(parsed.decks)) {
          if (!db.decks[name]) {
            db.decks[name] = cards;
            db.deckSettings[name] = parsed.deckSettings[name] || normalizeDeckSettings({}, name);
          } else {
            const existing = new Set(db.decks[name].map((c) => normalizeWord(c.front)));
            for (const c of cards) {
              const norm = normalizeWord(c.front);
              if (!existing.has(norm)) {
                existing.add(norm);
                db.decks[name].push(c);
              }
            }
          }
        }
      }

      await saveDatabase();
      renderDecks();
      if (activeView === "settings") renderSettingsStorageCard();
      updateHeaderStreak();
      showToast("Respaldo restaurado correctamente", "success");
    } catch {
      await showAlert("El archivo seleccionado no es un respaldo válido de Card Flash.", "Archivo inválido");
    }
  };
  reader.onerror = () => {
    showAlert("No se pudo leer el archivo seleccionado.", "Error de lectura");
  };
  reader.readAsText(file, "UTF-8");
});

/* ---------------- Sesión de estudio inteligente ---------------- */

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function clearWaitingTimer() {
  if (waitingTimerId) {
    clearInterval(waitingTimerId);
    waitingTimerId = null;
  }
}

function startStudy(deckName, ignoreLimits = false) {
  clearWaitingTimer();
  currentDeckName = deckName;
  undoStack = [];
  updateUndoButton();

  const now = Date.now();
  const cards = db.decks[deckName] || [];
  const settings = getDeckSettings(deckName);
  const today = getTodayDeckStats(deckName);

  for (const c of cards) {
    if (c.buriedUntil && c.buriedUntil <= now) c.buriedUntil = 0;
  }

  const activeCards = cards.filter((c) => !c.suspended && !isCardBuried(c, now));
  const learningQueue = activeCards
    .filter((c) => c.state === "learning" || c.state === "relearning")
    .sort((a, b) => (a.due || 0) - (b.due || 0));

  let reviewQueue = activeCards
    .filter((c) => c.state === "review" && (c.due || 0) <= now)
    .sort((a, b) => (a.due || 0) - (b.due || 0));

  let newQueue = activeCards.filter((c) => c.state === "new");
  if (settings.newOrder === "random") shuffleArray(newQueue);

  if (!ignoreLimits) {
    if (settings.reviewsPerDay > 0) {
      const remReviews = Math.max(0, settings.reviewsPerDay - (today.reviewed || 0));
      reviewQueue = reviewQueue.slice(0, remReviews);
    }
    if (settings.newPerDay > 0) {
      const remNew = Math.max(0, settings.newPerDay - (today.newStudied || 0));
      newQueue = newQueue.slice(0, remNew);
    }
  }

  studySession = {
    deckName,
    ignoreLimits,
    completedCount: 0,
    learningQueue,
    reviewQueue,
    newQueue,
    interleaveCounter: 0
  };

  document.getElementById("study-algo-pill").textContent =
    settings.algorithm === "fsrs"
      ? `FSRS ${Math.round(settings.desiredRetention * 100)}%`
      : "SM-2";

  switchView("study", deckName);
  showNextCard();
}

function exitStudy() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  clearWaitingTimer();
  currentDeckName = null;
  currentCard = null;
  studySession = null;
  undoStack = [];
  switchView("decks", "Card Flash");
  renderDecks();
}

on("done-back-btn", "click", exitStudy);

function updateUndoButton() {
  const btn = document.getElementById("undo-btn");
  if (btn) btn.disabled = undoStack.length === 0;
}

function updateStudyCounters() {
  if (!studySession) return;
  document.getElementById("study-new-count").textContent = studySession.newQueue.length;
  document.getElementById("study-learn-count").textContent = studySession.learningQueue.length;
  document.getElementById("study-review-count").textContent = studySession.reviewQueue.length;

  const remaining =
    studySession.newQueue.length +
    studySession.learningQueue.length +
    studySession.reviewQueue.length;
  const denom = Math.max(1, studySession.completedCount + remaining);
  const pct = Math.min(100, Math.round((studySession.completedCount / denom) * 100));
  const fill = document.getElementById("study-progress-fill");
  if (fill) fill.style.width = `${pct}%`;
}

function pickNextCard(allowAheadLearning = false) {
  if (!studySession) return { card: null, source: null, waitingCard: null };
  const now = Date.now();

  studySession.learningQueue.sort((a, b) => (a.due || 0) - (b.due || 0));
  if (studySession.learningQueue.length > 0 && (studySession.learningQueue[0].due || 0) <= now) {
    return { card: studySession.learningQueue[0], source: "learning", waitingCard: null };
  }

  const hasRev = studySession.reviewQueue.length > 0;
  const hasNew = studySession.newQueue.length > 0;
  if (hasRev && hasNew) {
    if (studySession.interleaveCounter > 0 && studySession.interleaveCounter % 4 === 0) {
      return { card: studySession.newQueue[0], source: "new", waitingCard: null };
    }
    return { card: studySession.reviewQueue[0], source: "review", waitingCard: null };
  }
  if (hasRev) return { card: studySession.reviewQueue[0], source: "review", waitingCard: null };
  if (hasNew) return { card: studySession.newQueue[0], source: "new", waitingCard: null };

  if (studySession.learningQueue.length > 0) {
    if (allowAheadLearning) {
      return { card: studySession.learningQueue[0], source: "learning", waitingCard: null };
    }
    return { card: null, source: null, waitingCard: studySession.learningQueue[0] };
  }

  return { card: null, source: null, waitingCard: null };
}

function renderCurrentCardText() {
  if (!currentCard || !currentDeckName) return;
  const settings = getDeckSettings(currentDeckName);

  document.getElementById("card-front").innerHTML = formatFrontHTML(currentCard, settings, !showingFront);
  document.getElementById("card-back").innerHTML = sanitizeCardHTML(currentCard.back);

  const speakBtn = document.getElementById("speak-front-btn");
  if (speakBtn) {
    speakBtn.classList.toggle("hidden", !settings.ttsLang);
  }

  const stateBadge = document.getElementById("card-state-badge");
  const typeBadge = document.getElementById("card-type-badge");
  const leechBadge = document.getElementById("card-leech-badge");

  if (stateBadge) {
    stateBadge.className = "card-badge";
    if (currentCard.state === "new") {
      stateBadge.textContent = "Nueva";
      stateBadge.classList.add("badge-new");
    } else if (currentCard.state === "learning" || currentCard.state === "relearning") {
      stateBadge.textContent = currentCard.state === "relearning" ? "Reaprendiendo" : "Aprendiendo";
      stateBadge.classList.add("badge-learn");
    } else {
      stateBadge.textContent = `Repaso · ${currentCard.interval}d`;
      stateBadge.classList.add("badge-review");
    }
  }
  if (typeBadge) {
    const typeNames = { cloze: "Hueco", typein: "Escribir", reverse: "Inversa" };
    const label = typeNames[currentCard.cardType];
    if (label) {
      typeBadge.textContent = label;
      typeBadge.classList.remove("hidden");
    } else {
      typeBadge.classList.add("hidden");
    }
  }
  if (leechBadge) {
    leechBadge.classList.toggle("hidden", (currentCard.lapses || 0) < settings.leechThreshold);
  }
}

function showNextCard(allowAheadLearning = false) {
  clearWaitingTimer();
  updateStudyCounters();

  const flashcardEl = document.getElementById("flashcard");
  const waitingEl = document.getElementById("study-waiting");
  const doneEl = document.getElementById("study-done");
  const showBtn = document.getElementById("show-answer-btn");
  const ratingBtns = document.getElementById("rating-buttons");
  const editBtn = document.getElementById("edit-card-btn");
  const actionsBtn = document.getElementById("card-actions-btn");
  const typeBox = document.getElementById("type-answer-box");
  const typeInput = document.getElementById("type-answer-input");
  const typeResult = document.getElementById("type-answer-result");

  flashcardEl.style.transform = "";
  flashcardEl.classList.remove("swiping-left", "swiping-right");
  document.getElementById("swipe-hint-left")?.classList.add("hidden");
  document.getElementById("swipe-hint-right")?.classList.add("hidden");

  const { card, waitingCard } = pickNextCard(allowAheadLearning);

  if (waitingCard) {
    currentCard = null;
    flashcardEl.classList.add("hidden");
    doneEl.classList.add("hidden");
    waitingEl.classList.remove("hidden");
    showBtn.classList.add("hidden");
    ratingBtns.classList.add("hidden");
    if (editBtn) editBtn.disabled = true;
    if (actionsBtn) actionsBtn.disabled = true;

    const updateCountdown = () => {
      const diffSec = Math.max(0, Math.ceil(((waitingCard.due || 0) - Date.now()) / 1000));
      const textEl = document.getElementById("study-waiting-text");
      if (textEl) {
        const mins = Math.floor(diffSec / 60);
        const secs = diffSec % 60;
        const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
        textEl.textContent = `Quedan ${studySession.learningQueue.length} tarjeta(s) en aprendizaje. Próxima disponible en ${timeStr}.`;
      }
      if (diffSec <= 0) {
        clearWaitingTimer();
        showNextCard(false);
      }
    };
    updateCountdown();
    waitingTimerId = setInterval(updateCountdown, 500);
    return;
  }

  if (!card) {
    currentCard = null;
    flashcardEl.classList.add("hidden");
    waitingEl.classList.add("hidden");
    doneEl.classList.remove("hidden");
    showBtn.classList.add("hidden");
    ratingBtns.classList.add("hidden");
    if (editBtn) editBtn.disabled = true;
    if (actionsBtn) actionsBtn.disabled = true;

    const { rawNew, rawReview } = getDeckCounts(currentDeckName, true);
    const extraBtn = document.getElementById("study-extra-btn");
    const doneText = document.getElementById("study-done-text");
    if (!studySession.ignoreLimits && (rawNew > 0 || rawReview > 0)) {
      doneText.textContent = `Has alcanzado el límite diario de este mazo (quedan ${rawNew} nuevas y ${rawReview} repasos pendientes).`;
      extraBtn.classList.remove("hidden");
    } else {
      doneText.textContent = "No quedan tarjetas pendientes en este mazo por ahora.";
      extraBtn.classList.add("hidden");
    }
    return;
  }

  currentCard = card;
  showingFront = true;
  waitingEl.classList.add("hidden");
  doneEl.classList.add("hidden");
  flashcardEl.classList.remove("hidden");
  flashcardEl.scrollTop = 0;
  playElementAnim(flashcardEl, "card-anim-enter");
  if (editBtn) editBtn.disabled = false;
  if (actionsBtn) actionsBtn.disabled = false;

  renderCurrentCardText();
  document.getElementById("card-divider").classList.add("hidden");
  document.getElementById("card-back").classList.add("hidden");
  showBtn.classList.remove("hidden");
  ratingBtns.classList.add("hidden");

  if (typeResult) typeResult.classList.add("hidden");
  if (typeBox && typeInput) {
    const isTypeIn = currentCard.cardType === "typein";
    typeBox.classList.toggle("hidden", !isTypeIn);
    typeInput.value = "";
    if (isTypeIn) setTimeout(() => typeInput.focus(), 60);
  }

  const settings = getDeckSettings(currentDeckName);
  if (settings.ttsLang && settings.ttsAuto) {
    speakText(currentCard.front, settings.ttsLang);
  }
}

on("speak-front-btn", "click", (e) => {
  e.stopPropagation();
  if (!currentCard || !currentDeckName) return;
  const settings = getDeckSettings(currentDeckName);
  speakText(currentCard.front, settings.ttsLang);
});

on("type-answer-input", "click", (e) => e.stopPropagation());
on("type-answer-input", "keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    revealAnswer();
  }
});

on("study-ahead-btn", "click", () => showNextCard(true));
on("study-extra-btn", "click", () => {
  if (currentDeckName) startStudy(currentDeckName, true);
});
async function promptCustomStudyForDeck(deckName) {
  if (!deckName) return;
  const choice = await showDialog({
    title: "Estudio personalizado",
    message: `Practica «${deckName}» fuera del calendario normal:`,
    buttons: [
      { label: "Repasar todo el mazo (Modo examen)", value: "cramAll", variant: "primary" },
      { label: "Solo tarjetas difíciles / falladas", value: "cramHard", variant: "secondary" },
      { label: "Adelantar repasos (próximos 3 días)", value: "ahead3", variant: "secondary" }
    ]
  });
  if (!choice) return;
  startCustomStudy(deckName, choice);
}

on("study-custom-btn", "click", () => promptCustomStudyForDeck(currentDeckName));

function startCustomStudy(deckName, mode) {
  clearWaitingTimer();
  currentDeckName = deckName;
  undoStack = [];
  updateUndoButton();

  const now = Date.now();
  const cards = (db.decks[deckName] || []).filter((c) => !c.suspended);
  const settings = getDeckSettings(deckName);

  if (mode === "ahead3") {
    const horizon = now + 3 * DAY_MS;
    const dueCards = cards
      .filter((c) => c.state === "review" && (c.due || 0) <= horizon)
      .sort((a, b) => (a.due || 0) - (b.due || 0));
    if (dueCards.length === 0) {
      showAlert("No hay repasos programados para los próximos 3 días en este mazo.", "Sin tarjetas");
      return;
    }
    studySession = {
      deckName,
      ignoreLimits: true,
      cramMode: false,
      completedCount: 0,
      learningQueue: [],
      reviewQueue: dueCards,
      newQueue: [],
      interleaveCounter: 0
    };
    document.getElementById("study-algo-pill").textContent = "Adelanto 3d";
    switchView("study", deckName);
    showNextCard();
    return;
  }

  let pool = mode === "cramHard"
    ? cards.filter((c) => (c.lapses || 0) > 0 || (c.difficulty || 5) >= 6.5)
    : [...cards];

  if (pool.length === 0) {
    showAlert(
      mode === "cramHard"
        ? "Todavía no tienes tarjetas marcadas con fallos o dificultad alta en este mazo."
        : "Este mazo no tiene tarjetas activas para practicar.",
      "Sin tarjetas"
    );
    return;
  }

  shuffleArray(pool);
  studySession = {
    deckName,
    ignoreLimits: true,
    cramMode: true,
    completedCount: 0,
    learningQueue: [],
    reviewQueue: pool,
    newQueue: [],
    interleaveCounter: 0
  };
  document.getElementById("study-algo-pill").textContent = mode === "cramHard" ? "Práctica difíciles" : "Modo examen";
  switchView("study", deckName);
  showNextCard();
}

function revealAnswer() {
  if (!currentCard || !showingFront || !currentDeckName) return;
  showingFront = false;
  const settings = getDeckSettings(currentDeckName);

  if (currentCard.cardType === "cloze") {
    document.getElementById("card-front").innerHTML = formatFrontHTML(currentCard, settings, true);
  }

  if (currentCard.cardType === "typein") {
    const typeBox = document.getElementById("type-answer-box");
    const typeInput = document.getElementById("type-answer-input");
    const typeResult = document.getElementById("type-answer-result");
    const expected = currentCard.meaning || stripHTML(currentCard.back);
    if (typeBox) typeBox.classList.add("hidden");
    if (typeResult && typeInput) {
      typeResult.innerHTML = renderTypeAnswerDiff(typeInput.value, expected);
      typeResult.classList.remove("hidden");
    }
  }

  document.getElementById("card-divider").classList.remove("hidden");
  const backEl = document.getElementById("card-back");
  const rateGrid = document.getElementById("rating-buttons");
  backEl.classList.remove("hidden");
  document.getElementById("show-answer-btn").classList.add("hidden");
  rateGrid.classList.remove("hidden");
  playElementAnim(backEl, "reveal-anim");
  playElementAnim(rateGrid, "reveal-anim");

  const now = Date.now();
  if (studySession && studySession.cramMode) {
    document.getElementById("time-again").textContent = "Repetir";
    document.getElementById("time-hard").textContent = "Pasar";
    document.getElementById("time-good").textContent = "Pasar";
    document.getElementById("time-easy").textContent = "Pasar";
  } else {
    document.getElementById("time-again").textContent = computeNextSchedule(currentCard, "again", settings, now).label;
    document.getElementById("time-hard").textContent = computeNextSchedule(currentCard, "hard", settings, now).label;
    document.getElementById("time-good").textContent = computeNextSchedule(currentCard, "good", settings, now).label;
    document.getElementById("time-easy").textContent = computeNextSchedule(currentCard, "easy", settings, now).label;
  }
}

on("show-answer-btn", "click", revealAnswer);
on("flashcard", "click", (e) => {
  if (e.target.closest("input, button, [data-info-key]")) return;
  const sel = window.getSelection ? window.getSelection().toString() : "";
  if (sel) return;
  revealAnswer();
});
on("flashcard", "keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    revealAnswer();
  }
});

/* ---------------- Gestos táctiles (Swipe izquierda = Otra vez, derecha = Bien) ---------------- */

(function initSwipeGestures() {
  const cardEl = document.getElementById("flashcard");
  if (!cardEl) return;
  let startX = 0;
  let startY = 0;
  let tracking = false;
  let horizontalLock = false;

  cardEl.addEventListener("touchstart", (e) => {
    if (!db.appSettings?.swipeEnabled) return;
    if (showingFront || !currentCard || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    tracking = true;
    horizontalLock = false;
    cardEl.style.transition = "none";
  }, { passive: true });

  cardEl.addEventListener("touchmove", (e) => {
    if (!tracking || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;

    if (!horizontalLock) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
        tracking = false;
        cardEl.style.transform = "";
        return;
      }
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        horizontalLock = true;
      }
    }

    if (horizontalLock) {
      e.preventDefault();
      const rot = clamp(dx * 0.03, -8, 8);
      cardEl.style.transform = `translateX(${dx}px) rotate(${rot}deg)`;
      cardEl.classList.toggle("swiping-left", dx < -45);
      cardEl.classList.toggle("swiping-right", dx > 45);
      document.getElementById("swipe-hint-left")?.classList.toggle("hidden", dx >= -45);
      document.getElementById("swipe-hint-right")?.classList.toggle("hidden", dx <= 45);
    }
  }, { passive: false });

  cardEl.addEventListener("touchend", (e) => {
    if (!tracking) return;
    tracking = false;
    cardEl.style.transition = "transform 0.16s ease, border-color 0.16s ease";
    const dx = (e.changedTouches[0]?.clientX ?? startX) - startX;

    cardEl.style.transform = "";
    cardEl.classList.remove("swiping-left", "swiping-right");
    document.getElementById("swipe-hint-left")?.classList.add("hidden");
    document.getElementById("swipe-hint-right")?.classList.add("hidden");

    if (horizontalLock && Math.abs(dx) >= 95) {
      rateCurrentCard(dx < 0 ? "again" : "good");
    }
  }, { passive: true });
})();

/* ---------------- Bloqueo de zoom y arrastre global en iOS ---------------- */

(function lockViewportInteractions() {
  document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
  document.addEventListener("gesturechange", (e) => e.preventDefault(), { passive: false });

  let lastTap = 0;
  document.addEventListener("touchend", (e) => {
    if (e.target.closest("input, textarea, select, button, .deck-card, .flashcard")) return;
    const now = Date.now();
    if (now - lastTap <= 280) {
      e.preventDefault();
    }
    lastTap = now;
  }, { passive: false });
})();

function pushUndoSnapshot() {
  if (!studySession || !currentDeckName) return;
  const dayKey = getLocalDayKey();
  const deckCardsSnapshot = JSON.parse(JSON.stringify(db.decks[currentDeckName] || []));
  const todaySnapshot = JSON.parse(JSON.stringify(getTodayDeckStats(currentDeckName, dayKey)));
  undoStack.push({
    dayKey,
    deckCardsSnapshot,
    todaySnapshot,
    learningIds: studySession.learningQueue.map((c) => c.id),
    reviewIds: studySession.reviewQueue.map((c) => c.id),
    newIds: studySession.newQueue.map((c) => c.id),
    completedCount: studySession.completedCount,
    interleaveCounter: studySession.interleaveCounter
  });
  if (undoStack.length > 30) undoStack.shift();
  updateUndoButton();
}

function removeCardFromQueues(cardId) {
  if (!studySession) return;
  studySession.learningQueue = studySession.learningQueue.filter((c) => c.id !== cardId);
  studySession.reviewQueue = studySession.reviewQueue.filter((c) => c.id !== cardId);
  studySession.newQueue = studySession.newQueue.filter((c) => c.id !== cardId);
}

on("undo-btn", "click", () => {
  if (undoStack.length === 0 || !studySession || !currentDeckName) return;
  const snap = undoStack.pop();
  db.decks[currentDeckName] = snap.deckCardsSnapshot;
  if (!db.dailyStats[snap.dayKey]) db.dailyStats[snap.dayKey] = {};
  db.dailyStats[snap.dayKey][currentDeckName] = snap.todaySnapshot;

  const byId = new Map(db.decks[currentDeckName].map((c) => [c.id, c]));
  studySession.learningQueue = snap.learningIds.map((id) => byId.get(id)).filter(Boolean);
  studySession.reviewQueue = snap.reviewIds.map((id) => byId.get(id)).filter(Boolean);
  studySession.newQueue = snap.newIds.map((id) => byId.get(id)).filter(Boolean);
  studySession.completedCount = snap.completedCount;
  studySession.interleaveCounter = snap.interleaveCounter;

  updateUndoButton();
  saveDatabase();
  showNextCard(false);
  showToast("Última acción deshecha");
});

on("card-actions-btn", "click", async () => {
  if (!currentCard || !currentDeckName) return;
  const action = await showDialog({
    title: "Opciones de tarjeta",
    message: `«${currentCard.front}»`,
    buttons: [
      { label: "Enterrar hasta mañana", value: "bury", variant: "secondary" },
      { label: "Suspender tarjeta", value: "suspend", variant: "secondary" },
      { label: "Eliminar tarjeta", value: "delete", variant: "danger" }
    ]
  });

  if (!action) return;

  if (action === "bury") {
    pushUndoSnapshot();
    currentCard.buriedUntil = getEndOfLocalDay();
    removeCardFromQueues(currentCard.id);
    saveDatabase();
    showNextCard(false);
    showToast("Tarjeta enterrada hasta mañana");
  } else if (action === "suspend") {
    pushUndoSnapshot();
    currentCard.suspended = true;
    removeCardFromQueues(currentCard.id);
    saveDatabase();
    showNextCard(false);
    showToast("Tarjeta suspendida (reactivable en Tarjetas)");
  } else if (action === "delete") {
    const ok = await showConfirm(
      `¿Eliminar definitivamente la tarjeta "${currentCard.front}"?`,
      "Eliminar tarjeta",
      "Eliminar",
      true
    );
    if (!ok) return;
    pushUndoSnapshot();
    const idToDelete = currentCard.id;
    db.decks[currentDeckName] = db.decks[currentDeckName].filter((c) => c.id !== idToDelete);
    removeCardFromQueues(idToDelete);
    saveDatabase();
    showNextCard(false);
    showToast("Tarjeta eliminada");
  }
});

function rateCurrentCard(rate) {
  if (!currentCard || !studySession || !currentDeckName) return;
  const settings = getDeckSettings(currentDeckName);
  const now = Date.now();
  const wasNew = currentCard.state === "new";
  const wasReview = currentCard.state === "review";

  pushUndoSnapshot();

  const beforeTotal = getDayActivity(getLocalDayKey(), "__all__").total;
  const dailyGoal = db.appSettings?.dailyGoal || 20;

  const today = getTodayDeckStats(currentDeckName);
  today[rate] = (today[rate] || 0) + 1;

  const afterTotal = beforeTotal + 1;
  if (beforeTotal === 0) {
    triggerBoltCelebration();
    showToast("¡Racha encendida hoy!", "success", 2400);
  } else if (beforeTotal < dailyGoal && afterTotal >= dailyGoal) {
    triggerBoltCelebration();
    showToast("¡Meta diaria alcanzada!", "success", 2600);
  }

  if (studySession.cramMode) {
    removeCardFromQueues(currentCard.id);
    if (rate === "again") {
      studySession.reviewQueue.push(currentCard);
    } else {
      studySession.completedCount += 1;
    }
    saveDatabase();
    showNextCard(false);
    return;
  }

  const { next } = computeNextSchedule(currentCard, rate, settings, now);
  Object.assign(currentCard, next);

  if (wasNew) today.newStudied = (today.newStudied || 0) + 1;
  else if (wasReview) today.reviewed = (today.reviewed || 0) + 1;

  removeCardFromQueues(currentCard.id);
  if (currentCard.state === "learning" || currentCard.state === "relearning") {
    studySession.learningQueue.push(currentCard);
  } else {
    studySession.completedCount += 1;
    if (wasReview || wasNew) studySession.interleaveCounter += 1;
  }

  if (rate === "again" && wasReview && currentCard.lapses === settings.leechThreshold) {
    showToast("Tarjeta marcada como difícil frecuente", "info", 2800);
  }

  saveDatabase();
  showNextCard(false);
}

document.querySelectorAll(".rate-btn").forEach((btn) => {
  btn.addEventListener("click", () => rateCurrentCard(btn.getAttribute("data-rate")));
});

/* ---------------- Ayuda contextual minimalista (?) ---------------- */

const INFO_TOPICS = {
  counters: {
    title: "Qué significan los colores",
    message:
      "• Azul (Nuevas): Tarjetas que aún no has visto hoy.\n" +
      "• Rojo (Aprendiendo): Tarjetas que estás repitiendo hoy en minutos.\n" +
      "• Verde (Repasos): Tarjetas de días anteriores que toca repasar hoy (el primer día es 0)."
  },
  algorithm: {
    title: "Algoritmo de repaso",
    message:
      "• FSRS (Recomendado): Se adapta a tu memoria y reduce ~25% los repasos.\n" +
      "• SM-2 Clásico: Multiplica los días con una fórmula fija."
  },
  retention: {
    title: "Retención objetivo",
    message:
      "Probabilidad de recordar la tarjeta el día que te vuelve a salir.\n\n" +
      "90% es el equilibrio ideal. Súbelo a 92–95% si preparas un examen."
  },
  newLimit: {
    title: "Nuevas por día",
    message: "Máximo de tarjetas nuevas que verás cada día en este mazo. Pon 0 para no tener límite."
  },
  reviewLimit: {
    title: "Repasos por día",
    message: "Máximo de tarjetas ya aprendidas que repasarás cada día. Pon 0 para no tener límite."
  },
  learningSteps: {
    title: "Minutos para tarjetas nuevas",
    message:
      "Minutos que tarda en volver una tarjeta nueva antes de pasar a días.\n\n" +
      "Ejemplo «1, 10»: si aciertas la 1.ª vez vuelve en 10 min; si aciertas la 2.ª, pasa a días."
  },
  relearningSteps: {
    title: "Minutos tras fallar un repaso",
    message:
      "Minutos que tarda en volver una tarjeta que ya sabías cuando fallas con «Otra vez» (ej. «10» = vuelve en 10 min)."
  },
  newOrder: {
    title: "Orden de tarjetas nuevas",
    message: "Aleatorio mezcla las palabras para no memorizarlas por posición. En orden respeta el orden en que las añadiste."
  },
  tts: {
    title: "Voz sin conexión",
    message: "Usa las voces instaladas en tu iPhone para leer la palabra en voz alta sin internet."
  },
  genderColors: {
    title: "Colores de género",
    message: "Colorea automáticamente el artículo alemán al inicio de la tarjeta: der (azul), die (rosa) y das (verde)."
  },
  cardType: {
    title: "Tipos de tarjeta",
    message:
      "• Básica: Ves la palabra delante y su significado detrás (ej. der Tisch → la mesa).\n\n" +
      "• Básica + Inversa: Crea 2 tarjetas enlazadas para practicar en ambos sentidos (der Tisch → la mesa y la mesa → der Tisch).\n\n" +
      "• Escribir respuesta: Te pide teclear la respuesta exacta y marca en verde/rojo cada letra.\n\n" +
      "• Rellenar hueco: Escribes una frase y eliges qué palabra ocultar. Verás [...] en su lugar hasta que muestres la respuesta (ej. Ich gehe [...] ins Kino → morgen)."
  },
  leech: {
    title: "Tarjeta difícil frecuente",
    message: "La has fallado varias veces. Toca el lápiz (✏️) arriba para simplificarla o añadir una pista."
  }
};

document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-info-key]");
  if (!trigger) return;
  e.stopPropagation();
  const topic = INFO_TOPICS[trigger.getAttribute("data-info-key")];
  if (topic) showAlert(topic.message, topic.title);
});

/* ---------------- Estadísticas, Racha y Mapa de Calor (Fase 4) ---------------- */

function getDayActivity(dayKey, scopeDeck = "__all__") {
  const dayObj = db.dailyStats?.[dayKey];
  const res = { total: 0, again: 0, hard: 0, good: 0, easy: 0 };
  if (!dayObj || typeof dayObj !== "object") return res;

  const entries = scopeDeck === "__all__"
    ? Object.values(dayObj)
    : (dayObj[scopeDeck] ? [dayObj[scopeDeck]] : []);

  for (const st of entries) {
    if (!st || typeof st !== "object") continue;
    const again = Number(st.again) || 0;
    const hard = Number(st.hard) || 0;
    const good = Number(st.good) || 0;
    const easy = Number(st.easy) || 0;
    res.again += again;
    res.hard += hard;
    res.good += good;
    res.easy += easy;
    res.total += again + hard + good + easy;
  }
  return res;
}

function shiftLocalDayKey(baseDate, deltaDays) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + deltaDays);
  return getLocalDayKey(d.getTime());
}

function computeStreaks(scopeDeck = "__all__") {
  const today = new Date();
  const todayKey = getLocalDayKey(today.getTime());
  const yestKey = shiftLocalDayKey(today, -1);

  let current = 0;
  let offset = getDayActivity(todayKey, scopeDeck).total > 0 ? 0 : (getDayActivity(yestKey, scopeDeck).total > 0 ? -1 : null);
  if (offset !== null) {
    while (getDayActivity(shiftLocalDayKey(today, offset), scopeDeck).total > 0) {
      current++;
      offset--;
      if (current > 400) break;
    }
  }

  const allKeys = Object.keys(db.dailyStats || {}).sort();
  let best = current;
  let run = 0;
  let prevDate = null;
  for (const k of allKeys) {
    if (getDayActivity(k, scopeDeck).total <= 0) continue;
    const parts = k.split("-").map(Number);
    const curDate = new Date(parts[0], parts[1] - 1, parts[2]);
    if (prevDate) {
      const diffDays = Math.round((curDate.getTime() - prevDate.getTime()) / DAY_MS);
      run = diffDays === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevDate = curDate;
  }

  return { current, best };
}

let statsChartMode = "history";

function getAvatarGradient(presetId) {
  const found = AVATAR_PRESETS.find((p) => p.id === presetId) || AVATAR_PRESETS[0];
  return found.bg;
}

function updateHeaderStreak() {
  const pill = document.getElementById("streak-pill-btn");
  const numEl = document.getElementById("header-streak-count");
  const { current } = computeStreaks("__all__");
  const todayTotal = getDayActivity(getLocalDayKey(), "__all__").total;
  if (pill && numEl) {
    numEl.textContent = String(current);
    pill.classList.toggle("is-active", todayTotal > 0);
    pill.classList.toggle("is-inactive", todayTotal === 0);
  }

  const nameEl = document.getElementById("profile-header-name");
  const avatarEl = document.getElementById("profile-avatar-circle");
  const subEl = document.getElementById("profile-header-sub");
  const profileName = (db.appSettings?.profileName || "Mi perfil").trim();
  const avatarBg = getAvatarGradient(db.appSettings?.avatarPreset);
  if (nameEl) nameEl.textContent = profileName;
  if (avatarEl) {
    avatarEl.textContent = profileName.charAt(0).toUpperCase() || "C";
    avatarEl.style.background = avatarBg;
  }

  if (subEl) {
    let pendingToday = 0;
    for (const d of Object.keys(db.decks || {})) {
      const counts = getDeckCounts(d);
      pendingToday += counts.newCount + counts.learnCount + counts.reviewCount;
    }
    const goal = db.appSettings?.dailyGoal || 20;
    if (pendingToday > 0) {
      subEl.textContent = `${pendingToday} pendientes · ${todayTotal}/${goal} hoy`;
    } else if (todayTotal > 0) {
      subEl.textContent = `¡Al día! ${todayTotal}/${goal} hoy`;
    } else {
      subEl.textContent = "Sin tarjetas pendientes";
    }
  }
}

function openStatsView() {
  const sel = document.getElementById("stats-deck-select");
  if (sel) {
    sel.innerHTML = `<option value="__all__">Todos los mazos</option>`;
    Object.keys(db.decks).forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      sel.appendChild(opt);
    });
    sel.value = "__all__";
  }
  document.getElementById("avatar-picker-row")?.classList.add("hidden");
  switchView("stats", "Mi progreso");
  renderStatsView();
}

on("stats-deck-select", "change", renderStatsView);

on("profile-hero-avatar-btn", "click", () => {
  document.getElementById("avatar-picker-row")?.classList.toggle("hidden");
});

function renderAvatarPicker() {
  const row = document.getElementById("avatar-picker-row");
  if (!row) return;
  const activeId = db.appSettings?.avatarPreset || "indigo";
  row.innerHTML = "";
  AVATAR_PRESETS.forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `avatar-swatch ${preset.id === activeId ? "selected" : ""}`;
    btn.style.background = preset.bg;
    btn.setAttribute("aria-label", `Color ${preset.id}`);
    btn.addEventListener("click", async () => {
      db.appSettings = { ...(db.appSettings || DEFAULT_APP_SETTINGS), avatarPreset: preset.id };
      await saveDatabase();
      updateHeaderStreak();
      renderStatsView();
    });
    row.appendChild(btn);
  });
}

function openStreakSheet() {
  const { current, best } = computeStreaks("__all__");
  const today = new Date();
  const todayKey = getLocalDayKey(today.getTime());
  const todayTotal = getDayActivity(todayKey, "__all__").total;
  const dailyGoal = db.appSettings?.dailyGoal || 20;
  const isLit = todayTotal > 0;

  const hero = document.getElementById("streak-sheet-hero");
  if (hero) {
    hero.classList.toggle("is-active", isLit);
    hero.classList.toggle("is-inactive", !isLit);
  }

  const titleEl = document.getElementById("streak-sheet-title");
  const msgEl = document.getElementById("streak-sheet-msg");
  if (titleEl) {
    titleEl.textContent = current > 0
      ? `${current} ${current === 1 ? "día" : "días"} de racha`
      : "Enciende tu racha hoy";
  }
  if (msgEl) {
    if (isLit && todayTotal >= dailyGoal) {
      msgEl.textContent = "¡Brutal! Has cumplido tu meta diaria y mantienes el rayo a tope.";
    } else if (isLit) {
      msgEl.textContent = "¡Racha encendida hoy! Te quedan unos repasos para completar tu meta.";
    } else if (current > 0) {
      msgEl.textContent = "Repasa al menos 1 tarjeta hoy para no perder tu racha actual.";
    } else {
      msgEl.textContent = "Haz tu primer repaso hoy para encender el rayo dorado.";
    }
  }

  // Tira semanal Lunes -> Domingo
  const weekEl = document.getElementById("streak-week-strip");
  if (weekEl) {
    const labels = ["L", "M", "X", "J", "V", "S", "D"];
    const jsDay = today.getDay(); // 0=Dom..6=Sab
    const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
    const checkSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

    weekEl.innerHTML = labels
      .map((lbl, idx) => {
        const dKey = shiftLocalDayKey(today, mondayOffset + idx);
        const done = getDayActivity(dKey, "__all__").total > 0;
        const isToday = dKey === todayKey;
        return `
          <div class="week-day-col ${done ? "is-done" : ""} ${isToday ? "is-today" : ""}">
            <span class="week-day-label">${lbl}</span>
            <span class="week-day-dot">${done ? checkSvg : ""}</span>
          </div>`;
      })
      .join("");
  }

  const pct = Math.min(100, Math.round((todayTotal / dailyGoal) * 100));
  document.getElementById("streak-energy-count").textContent = `${todayTotal} / ${dailyGoal} (${pct}%)`;
  document.getElementById("streak-sheet-record").textContent = `Récord personal: ${best} ${best === 1 ? "día" : "días"}`;
  const fillEl = document.getElementById("streak-energy-fill");
  if (fillEl) {
    fillEl.style.width = "0%";
    requestAnimationFrame(() => {
      fillEl.style.width = `${pct}%`;
    });
  }

  const studyBtn = document.getElementById("streak-sheet-study-btn");
  if (studyBtn) {
    studyBtn.textContent = isLit ? "Seguir repasando" : "Encender racha ahora";
  }

  openModal("streak-sheet-modal");
}

on("streak-sheet-study-btn", "click", () => {
  closeModal("streak-sheet-modal");
  const deckNames = Object.keys(db.decks || {});
  const deckWithDue = deckNames.find((name) => {
    const c = getDeckCounts(name);
    return c.newCount + c.learnCount + c.reviewCount > 0;
  });
  if (deckWithDue) {
    startStudy(deckWithDue, false);
  } else {
    switchView("decks", "Card Flash");
    renderDecks();
  }
});

function renderDynamicBarChart(scopeDeck) {
  const container = document.getElementById("dynamic-bar-chart");
  const subEl = document.getElementById("barchart-subtitle");
  if (!container) return;

  const today = new Date();
  const dailyGoal = db.appSettings?.dailyGoal || 20;
  const shortDays = ["D", "L", "M", "X", "J", "V", "S"];
  const fullDays = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  if (subEl) subEl.textContent = "Toca una barra para ver el detalle";

  const items = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const k = getLocalDayKey(d.getTime());
    const act = getDayActivity(k, scopeDeck);
    const pct = act.total > 0 ? Math.round(((act.hard + act.good + act.easy) / act.total) * 100) : 0;
    items.push({
      val: act.total,
      label: i === 0 ? "Hoy" : shortDays[d.getDay()],
      detail: act.total > 0
        ? `${fullDays[d.getDay()]} ${d.getDate()}: ${act.total} repasos · ${pct}% acierto`
        : `${fullDays[d.getDay()]} ${d.getDate()}: 0 repasos`
    });
  }

  const maxVal = Math.max(dailyGoal, ...items.map((it) => it.val), 1);
  container.innerHTML = "";

  const goalBottomPx = 22 + Math.round((dailyGoal / maxVal) * 94);
  const line = document.createElement("div");
  line.className = "chart-goal-line";
  line.style.bottom = `${Math.min(116, goalBottomPx)}px`;
  line.innerHTML = `<span class="chart-goal-tag">Meta ${dailyGoal}</span>`;
  container.appendChild(line);

  const fills = [];
  items.forEach((it, idx) => {
    const col = document.createElement("button");
    col.type = "button";
    col.className = `vbar-col ${idx === items.length - 1 ? "selected" : ""}`;
    const heightPct = it.val > 0 ? Math.max(8, Math.round((it.val / maxVal) * 100)) : 0;
    col.innerHTML = `
      <div class="vbar-track">
        <div class="vbar-fill ${it.val === 0 ? "is-zero" : ""}" style="height:0%"></div>
      </div>
      <span class="vbar-label">${it.label}</span>`;
    const fill = col.querySelector(".vbar-fill");
    if (fill) fills.push({ fill, heightPct });
    col.addEventListener("click", () => {
      container.querySelectorAll(".vbar-col.selected").forEach((el) => el.classList.remove("selected"));
      col.classList.add("selected");
      if (subEl) subEl.textContent = it.detail;
    });
    container.appendChild(col);
  });

  requestAnimationFrame(() => {
    fills.forEach(({ fill, heightPct }) => {
      fill.style.height = `${heightPct}%`;
    });
  });
}

function renderMasteryDonut(nNew, nLearn, nYoung, nMature) {
  const svg = document.getElementById("mastery-donut-svg");
  const totalEl = document.getElementById("donut-total-num");
  const legendEl = document.getElementById("donut-legend");
  if (!svg || !legendEl) return;

  const total = nNew + nLearn + nYoung + nMature;
  if (totalEl) totalEl.textContent = String(total);

  const segments = [
    { label: "Maduras (≥21d)", count: nMature, color: "#34d399" },
    { label: "Jóvenes", count: nYoung, color: "#fbbf24" },
    { label: "Aprendiendo", count: nLearn, color: "#fb7185" },
    { label: "Nuevas", count: nNew, color: "#60a5fa" }
  ];

  const r = 44;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  let circlesHTML = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(156,163,175,0.16)" stroke-width="14"></circle>`;
  if (total > 0) {
    segments.forEach((seg) => {
      if (seg.count <= 0) return;
      const frac = seg.count / total;
      const segLen = Math.max(4, frac * circ - 4);
      circlesHTML += `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${seg.color}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${segLen.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}"></circle>`;
      offset += frac * circ;
    });
  }
  svg.innerHTML = circlesHTML;

  legendEl.innerHTML = segments
    .map((seg) => `
      <div class="donut-legend-row">
        <span class="donut-legend-left"><span class="legend-dot" style="background:${seg.color}"></span>${seg.label}</span>
        <strong>${seg.count}</strong>
      </div>`)
    .join("");
}

function renderStatsView() {
  const scopeDeck = document.getElementById("stats-deck-select")?.value || "__all__";
  const today = new Date();
  const todayKey = getLocalDayKey(today.getTime());
  const dailyGoal = db.appSettings?.dailyGoal || 20;

  // 1) Perfil Hero
  const profileName = (db.appSettings?.profileName || "Mi perfil").trim();
  const heroName = document.getElementById("profile-hero-name");
  const heroLetter = document.getElementById("profile-hero-letter");
  const heroBtn = document.getElementById("profile-hero-avatar-btn");
  if (heroName) heroName.textContent = profileName;
  if (heroLetter) heroLetter.textContent = profileName.charAt(0).toUpperCase() || "C";
  if (heroBtn) heroBtn.style.background = getAvatarGradient(db.appSettings?.avatarPreset);
  renderAvatarPicker();

  // 2) Racha y Anillo circular de Meta diaria
  const { current, best } = computeStreaks(scopeDeck);
  document.getElementById("stat-streak-now").textContent = String(current);
  document.getElementById("stat-streak-best").textContent = `Récord: ${best} ${best === 1 ? "día" : "días"}`;

  const todayAct = getDayActivity(todayKey, scopeDeck);
  const goalPct = Math.min(100, Math.round((todayAct.total / dailyGoal) * 100));
  document.getElementById("stat-today-goal").textContent = `${todayAct.total} / ${dailyGoal}`;
  document.getElementById("stat-today-pct").textContent = `${goalPct}%`;

  const ringEl = document.getElementById("goal-ring-progress");
  if (ringEl) {
    const circ = 2 * Math.PI * 44;
    ringEl.style.strokeDashoffset = String(circ);
    requestAnimationFrame(() => {
      ringEl.style.strokeDashoffset = String(circ * (1 - goalPct / 100));
    });
  }

  // 3) Retención y desglose últimos 30 días
  let rev30 = 0;
  let ag30 = 0;
  let ha30 = 0;
  let go30 = 0;
  let ea30 = 0;
  for (let i = 0; i < 30; i++) {
    const a = getDayActivity(shiftLocalDayKey(today, -i), scopeDeck);
    rev30 += a.total;
    ag30 += a.again;
    ha30 += a.hard;
    go30 += a.good;
    ea30 += a.easy;
  }
  const pass30 = ha30 + go30 + ea30;
  const retPct = rev30 > 0 ? Math.round((pass30 / rev30) * 100) : null;
  document.getElementById("stat-retention-30d").textContent = retPct !== null ? `${retPct}% acierto (30d)` : "Sin datos 30d";
  document.getElementById("stat-reviews-30d").textContent = `${rev30} repasos (30d)`;

  // Barra segmentada de calidad de respuestas
  const mixBar = document.getElementById("response-mix-bar");
  const mixPct = document.getElementById("response-mix-pct");
  const mixLegend = document.getElementById("response-mix-legend");
  if (mixPct) mixPct.textContent = retPct !== null ? `${retPct}% aprobadas` : "—";
  if (mixBar) {
    if (rev30 === 0) {
      mixBar.innerHTML = "";
    } else {
      const segs = [
        { val: ag30, color: "#f87171" },
        { val: ha30, color: "#fbbf24" },
        { val: go30, color: "#4ade80" },
        { val: ea30, color: "#60a5fa" }
      ];
      mixBar.innerHTML = segs
        .filter((s) => s.val > 0)
        .map((s) => `<div class="mix-seg" style="width:${(s.val / rev30) * 100}%;background:${s.color}"></div>`)
        .join("");
    }
  }
  if (mixLegend) {
    mixLegend.innerHTML = `
      <span>Otra: <strong>${ag30}</strong></span>
      <span>Difícil: <strong>${ha30}</strong></span>
      <span>Bien: <strong>${go30}</strong></span>
      <span>Fácil: <strong>${ea30}</strong></span>`;
  }

  // 4) Tarjetas del alcance + Donut SVG
  const cards = scopeDeck === "__all__"
    ? Object.values(db.decks).flat()
    : (db.decks[scopeDeck] || []);
  let nNew = 0;
  let nLearn = 0;
  let nYoung = 0;
  let nMature = 0;
  for (const c of cards) {
    if (c.suspended) continue;
    if (c.state === "new") nNew++;
    else if (c.state === "learning" || c.state === "relearning") nLearn++;
    else if ((c.interval || 0) >= 21) nMature++;
    else nYoung++;
  }
  const summaryEl = document.getElementById("profile-hero-summary");
  if (summaryEl) {
    summaryEl.textContent = `${nMature} dominadas · ${cards.length} en total`;
  }
  renderMasteryDonut(nNew, nLearn, nYoung, nMature);

  // 5) Barras dinámicas (14 días / Próximos 7d)
  renderDynamicBarChart(scopeDeck);

  // 6) Matriz de puntos (últimas 16 semanas = 112 días)
  const hmGrid = document.getElementById("heatmap-grid");
  const hmDetail = document.getElementById("heatmap-day-detail");
  if (hmGrid) {
    hmGrid.innerHTML = "";
    if (hmDetail) hmDetail.textContent = "Toca un punto";
    const totalDays = 112;
    for (let i = totalDays - 1; i >= 0; i--) {
      const k = shiftLocalDayKey(today, -i);
      const act = getDayActivity(k, scopeDeck);
      const lvl = act.total === 0 ? 0 : act.total <= 5 ? 1 : act.total <= 15 ? 2 : act.total <= 35 ? 3 : 4;
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = `hm-cell hm-l${lvl}`;
      cell.setAttribute("aria-label", `${k}: ${act.total} repasos`);
      cell.addEventListener("click", () => {
        hmGrid.querySelectorAll(".hm-selected").forEach((el) => el.classList.remove("hm-selected"));
        cell.classList.add("hm-selected");
        const pct = act.total > 0 ? Math.round(((act.hard + act.good + act.easy) / act.total) * 100) : 0;
        if (hmDetail) {
          hmDetail.textContent = act.total > 0
            ? `${k}: ${act.total} repasos (${pct}%)`
            : `${k}: 0 repasos`;
        }
      });
      hmGrid.appendChild(cell);
    }
    hmGrid.scrollLeft = hmGrid.scrollWidth;
  }
}

/* ---------------- Ajustes globales (Tema, fuente, meta diaria, swipe) ---------------- */

function applyAppSettings() {
  const s = db.appSettings || DEFAULT_APP_SETTINGS;
  const htmlEl = document.documentElement;
  const bodyEl = document.body;

  htmlEl.classList.remove("theme-oled", "theme-light");
  bodyEl.classList.remove("theme-oled", "theme-light");
  if (s.theme === "oled") {
    htmlEl.classList.add("theme-oled");
    bodyEl.classList.add("theme-oled");
  } else if (s.theme === "light") {
    htmlEl.classList.add("theme-light");
    bodyEl.classList.add("theme-light");
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", s.theme === "oled" ? "#000000" : s.theme === "light" ? "#f3f4f6" : "#181818");
  }

  htmlEl.style.setProperty("--card-font-scale", String(s.fontScale || 1));
  htmlEl.style.setProperty("--card-font-family", FONT_STYLE_MAP[s.fontStyle] || FONT_STYLE_MAP.sans);

  document.querySelectorAll("#font-style-grid .font-style-card").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-font-style") === (s.fontStyle || "sans"));
  });
}

document.querySelectorAll("#font-style-grid .font-style-card").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const style = btn.getAttribute("data-font-style") || "sans";
    db.appSettings = { ...(db.appSettings || DEFAULT_APP_SETTINGS), fontStyle: style };
    applyAppSettings();
    await saveDatabase();
    showToast("Tipografía actualizada", "success", 1400);
  });
});

function openSettingsView() {
  const s = db.appSettings || DEFAULT_APP_SETTINGS;
  const nameInput = document.getElementById("global-profile-name");
  if (nameInput) nameInput.value = s.profileName || "Mi perfil";
  document.getElementById("global-theme-select").value = s.theme || "dark";
  document.getElementById("global-font-scale").value = String(s.fontScale || 1);
  document.getElementById("global-daily-goal").value = s.dailyGoal || 20;
  document.getElementById("global-swipe-enabled").checked = s.swipeEnabled !== false;
  applyAppSettings();
  renderExamPackSettingsCard();
  renderSettingsStorageCard();
  switchView("settings", "Ajustes");
}

/* ---------------- Pack opcional de examen (fácil de quitar) ---------------- */

function getActiveExamPack() {
  return window.CARDFLASH_EXAM_PACK && Array.isArray(window.CARDFLASH_EXAM_PACK.decks)
    ? window.CARDFLASH_EXAM_PACK
    : null;
}

function isExamPackInstalled(pack) {
  if (!pack) return false;
  return pack.decks.some((d) => Array.isArray(db.decks[d.name]));
}

async function installExamPack(pack, { silent = false } = {}) {
  if (!pack) return;
  let addedDecks = 0;
  let addedCards = 0;
  const now = Date.now();

  for (const deckDef of pack.decks) {
    const name = String(deckDef.name || "").trim();
    if (!name) continue;
    if (!db.decks[name]) {
      db.decks[name] = [];
      addedDecks++;
    }
    db.deckSettings[name] = normalizeDeckSettings(
      { ...(db.deckSettings[name] || {}), ...(deckDef.settings || {}) },
      name
    );

    const existingFronts = new Set(db.decks[name].map((c) => normalizeWord(c.front)));
    for (let i = 0; i < (deckDef.cards || []).length; i++) {
      const rawCard = deckDef.cards[i];
      if (!rawCard || !rawCard.front) continue;
      if (existingFronts.has(normalizeWord(rawCard.front))) continue;
      const backHTML = buildBackHTML(rawCard.meaning || "", rawCard.example || "");
      const card = normalizeCard(
        {
          id: `exam_${pack.id}_${name.replace(/\W+/g, "_").slice(0, 18)}_${i}`,
          cardType: rawCard.cardType || "basic",
          clozeTarget: rawCard.clozeTarget || "",
          front: rawCard.front,
          back: backHTML,
          meaning: rawCard.meaning || "",
          example: rawCard.example || "",
          state: "new",
          due: now
        },
        i
      );
      if (card) {
        db.decks[name].push(card);
        existingFronts.add(normalizeWord(card.front));
        addedCards++;
      }
    }
  }

  if (Array.isArray(pack.grammar)) {
    const existingIds = new Set((db.grammar || []).map((g) => g.id));
    for (const note of pack.grammar) {
      if (note && note.id && !existingIds.has(note.id)) {
        db.grammar.push({ ...note });
        existingIds.add(note.id);
      }
    }
  }

  if (!db.meta) db.meta = {};
  const installed = new Set(Array.isArray(db.meta.installedExamPackIds) ? db.meta.installedExamPackIds : []);
  const dismissed = new Set(Array.isArray(db.meta.dismissedExamPackIds) ? db.meta.dismissedExamPackIds : []);
  if (!db.meta.installedExamPackVersions || typeof db.meta.installedExamPackVersions !== "object") {
    db.meta.installedExamPackVersions = {};
  }
  installed.add(pack.id);
  dismissed.delete(pack.id);
  db.meta.installedExamPackIds = Array.from(installed);
  db.meta.installedExamPackVersions[pack.id] = Number(pack.version || 1);
  db.meta.dismissedExamPackIds = Array.from(dismissed);

  await saveDatabase();
  renderDecks();
  renderExamPackSettingsCard();
  renderSettingsStorageCard();
  updateHeaderStreak();
  if (!silent) {
    showToast(`Pack cargado: ${addedDecks} mazos (${addedCards} tarjetas)`, "success");
  }
}

async function removeExamPack(pack) {
  if (!pack) return;
  const ok = await showConfirm({
    title: "Quitar mazos del examen",
    message: `Se eliminarán los ${pack.decks.length} mazos de «${pack.title}» y sus notas de gramática. Tus mazos personales no se tocarán.`,
    confirmText: "Quitar pack",
    danger: true
  });
  if (!ok) return;

  for (const deckDef of pack.decks) {
    delete db.decks[deckDef.name];
    delete db.deckSettings[deckDef.name];
  }
  if (Array.isArray(pack.grammar)) {
    const removeIds = new Set(pack.grammar.map((g) => g.id));
    db.grammar = (db.grammar || []).filter((g) => !removeIds.has(g.id));
  }

  if (!db.meta) db.meta = {};
  const installed = new Set(Array.isArray(db.meta.installedExamPackIds) ? db.meta.installedExamPackIds : []);
  const dismissed = new Set(Array.isArray(db.meta.dismissedExamPackIds) ? db.meta.dismissedExamPackIds : []);
  installed.delete(pack.id);
  if (db.meta.installedExamPackVersions && typeof db.meta.installedExamPackVersions === "object") {
    delete db.meta.installedExamPackVersions[pack.id];
  }
  dismissed.add(pack.id);
  db.meta.installedExamPackIds = Array.from(installed);
  db.meta.dismissedExamPackIds = Array.from(dismissed);

  await saveDatabase();
  renderDecks();
  renderExamPackSettingsCard();
  renderSettingsStorageCard();
  updateHeaderStreak();
  showToast("Mazos del examen eliminados", "success");
}

function renderExamPackSettingsCard() {
  const group = document.getElementById("settings-exam-pack-group");
  const titleEl = document.getElementById("exam-pack-title");
  const subEl = document.getElementById("exam-pack-sub");
  const btn = document.getElementById("exam-pack-toggle-btn");
  if (!group || !btn) return;

  const pack = getActiveExamPack();
  if (!pack) {
    group.classList.add("hidden");
    return;
  }

  group.classList.remove("hidden");
  const installed = isExamPackInstalled(pack);
  const totalPackCards = pack.decks.reduce((acc, d) => acc + (d.cards?.length || 0), 0);

  if (titleEl) titleEl.textContent = pack.title;
  if (subEl) {
    subEl.textContent = installed
      ? `Activo · ${pack.decks.length} mazos (${totalPackCards} tarjetas). Puedes quitarlo en un toque.`
      : `${pack.subtitle} · (${totalPackCards} tarjetas)`;
  }

  btn.textContent = installed ? "Quitar mazos del examen" : "Instalar mazos del examen";
  btn.classList.toggle("danger-btn", installed);
  btn.classList.toggle("primary-btn", !installed);
  btn.classList.remove("secondary-btn");
}

on("exam-pack-toggle-btn", "click", async () => {
  const pack = getActiveExamPack();
  if (!pack) return;
  if (isExamPackInstalled(pack)) {
    await removeExamPack(pack);
  } else {
    await installExamPack(pack, { silent: false });
  }
});

async function ensureExamPackAutoInstalled() {
  const pack = getActiveExamPack();
  if (!pack) return;
  const installedIds = new Set(Array.isArray(db.meta?.installedExamPackIds) ? db.meta.installedExamPackIds : []);
  const dismissedIds = new Set(Array.isArray(db.meta?.dismissedExamPackIds) ? db.meta.dismissedExamPackIds : []);
  if (dismissedIds.has(pack.id)) return;
  const installedVer = Number(db.meta?.installedExamPackVersions?.[pack.id] || (installedIds.has(pack.id) ? 1 : 0));
  const targetVer = Number(pack.version || 1);
  if (!installedIds.has(pack.id) || installedVer < targetVer) {
    await installExamPack(pack, { silent: true });
  }
}

function renderSettingsStorageCard() {
  const el = document.getElementById("settings-storage-card");
  const brief = document.getElementById("settings-storage-brief");
  if (!el) return;
  const deckNames = Object.keys(db.decks);
  const totalCards = deckNames.reduce((acc, k) => acc + (db.decks[k]?.length || 0), 0);
  const swActive = Boolean(navigator.serviceWorker && navigator.serviceWorker.controller);
  const backupStr = db.meta?.lastBackupAt
    ? new Date(db.meta.lastBackupAt).toLocaleDateString("es-ES")
    : "Nunca";

  if (brief) {
    brief.textContent = `${navigator.onLine ? "Online" : "Offline"} · ${deckNames.length} ${deckNames.length === 1 ? "mazo" : "mazos"} · ${totalCards} tarjetas`;
  }

  el.innerHTML = `
    <div class="settings-status-row"><span>Red actual</span><strong>${navigator.onLine ? "Conectado" : "Sin red (Offline)"}</strong></div>
    <div class="settings-status-row"><span>Caché sin conexión</span><strong>${swActive ? "Activa" : "Pendiente de recarga"}</strong></div>
    <div class="settings-status-row"><span>Base de datos</span><strong>${storageBackend === "indexeddb" ? "IndexedDB" : "localStorage"}</strong></div>
    <div class="settings-status-row"><span>Colección</span><strong>${deckNames.length} mazos · ${totalCards} tarjetas</strong></div>
    <div class="settings-status-row"><span>Último respaldo</span><strong>${backupStr}</strong></div>`;
}

async function saveGlobalSettingsLive() {
  const rawName = document.getElementById("global-profile-name")?.value;
  db.appSettings = {
    profileName: String(rawName || "Mi perfil").trim().slice(0, 24) || "Mi perfil",
    avatarPreset: db.appSettings?.avatarPreset || "indigo",
    theme: document.getElementById("global-theme-select").value,
    fontStyle: db.appSettings?.fontStyle || "sans",
    fontScale: clamp(Number(document.getElementById("global-font-scale").value) || 1, 0.85, 1.4),
    dailyGoal: clamp(Number(document.getElementById("global-daily-goal").value) || 20, 1, 1000),
    swipeEnabled: document.getElementById("global-swipe-enabled").checked
  };
  applyAppSettings();
  updateHeaderStreak();
  await saveDatabase();
  showToast("Ajuste guardado", "success", 1600);
}

on("global-profile-name", "change", saveGlobalSettingsLive);
on("global-theme-select", "change", saveGlobalSettingsLive);
on("global-font-scale", "change", saveGlobalSettingsLive);
on("global-daily-goal", "change", saveGlobalSettingsLive);
on("global-swipe-enabled", "change", saveGlobalSettingsLive);

/* ---------------- Registro de Service Worker e inicio ---------------- */

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker
    .register("./sw.js")
    .then((reg) => {
      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (installing.state === "installed" && navigator.serviceWorker.controller) {
            showToast("Nueva versión lista sin conexión", "success");
          }
        });
      });
    })
    .catch(() => {});
}

async function bootstrap() {
  if (window.navigator && window.navigator.standalone === true) {
    document.documentElement.classList.add("ios-standalone");
  }
  updateOfflineBadge();
  registerServiceWorker();
  if (hydrateSyncFromLocalStorage()) {
    applyAppSettings();
    renderDecks();
    updateHeaderStreak();
  }
  await initDatabase();
  await ensureExamPackAutoInstalled();
  applyAppSettings();
  renderDecks();
  updateHeaderStreak();
}

bootstrap();
