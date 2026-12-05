const LEGACY_STORAGE_KEY = "minianki_db_v1";
const IDB_NAME = "cardflash_idb";
const IDB_VERSION = 1;
const IDB_STORE = "kv";
const IDB_KEY = "main_db";

let db = {
  schemaVersion: 1,
  meta: { createdAt: Date.now(), lastBackupAt: null },
  decks: {}
};

let storageBackend = "indexeddb";
let isPersistentStorage = false;
let swRegistration = null;
let saveQueue = Promise.resolve();
let toastTimer = null;
let activeDialogResolver = null;

let currentDeckName = null;
let studyQueue = [];
let currentCard = null;
let showingFront = true;
let deckToDelete = null;

function on(id, event, handler) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(event, handler);
}

/* ---------------- Utilidades de texto y saneamiento ---------------- */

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
    if (!allowedTags.has(tag)) {
      return children;
    }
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

function normalizeCard(card, fallbackIdx = 0) {
  if (!card || typeof card !== "object") return null;
  const front = String(card.front ?? "").trim();
  const back = String(card.back ?? "").trim();
  if (!front || !back) return null;
  return {
    id: String(card.id || `card_${Date.now()}_${fallbackIdx}_${Math.random().toString(36).slice(2, 6)}`),
    front,
    back,
    reps: Number.isFinite(Number(card.reps)) ? Number(card.reps) : 0,
    interval: Number.isFinite(Number(card.interval)) ? Number(card.interval) : 0,
    ease: Number.isFinite(Number(card.ease)) ? Math.max(1.3, Number(card.ease)) : 2.5,
    due: Number.isFinite(Number(card.due)) ? Number(card.due) : Date.now()
  };
}

function normalizeDatabase(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  if (!raw.decks || typeof raw.decks !== "object" || Array.isArray(raw.decks)) return null;

  const cleanDecks = {};
  for (const [deckName, cards] of Object.entries(raw.decks)) {
    const cleanName = String(deckName || "").trim();
    if (!cleanName || !Array.isArray(cards)) continue;
    cleanDecks[cleanName] = cards
      .map((c, idx) => normalizeCard(c, idx))
      .filter(Boolean);
  }

  return {
    schemaVersion: 1,
    meta: {
      createdAt: raw.meta?.createdAt || Date.now(),
      lastBackupAt: raw.meta?.lastBackupAt || null
    },
    decks: cleanDecks
  };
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
    // Ignorar errores de parseo en caché inicial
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

    // Migrar datos previos desde localStorage si existen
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

    db = {
      schemaVersion: 1,
      meta: { createdAt: Date.now(), lastBackupAt: null },
      decks: { "Alemán B1": [] }
    };
    await idbSet(IDB_KEY, db);
    storageBackend = "indexeddb";
  } catch (err) {
    console.warn("IndexedDB no disponible, usando localStorage:", err);
    storageBackend = "localstorage";
    if (hydrateSyncFromLocalStorage()) return;
    db = {
      schemaVersion: 1,
      meta: { createdAt: Date.now(), lastBackupAt: null },
      decks: { "Alemán B1": [] }
    };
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

function getDeckCounts(cards) {
  const now = Date.now();
  let newCount = 0;
  let learnCount = 0;
  let reviewCount = 0;
  for (const c of cards) {
    if (!c.reps || c.reps === 0) newCount++;
    else if ((c.due || 0) <= now) {
      if ((c.interval || 0) < 1) learnCount++;
      else reviewCount++;
    }
  }
  return { newCount, learnCount, reviewCount };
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
    const { newCount, learnCount, reviewCount } = getDeckCounts(cards);

    const cardEl = document.createElement("div");
    cardEl.className = "deck-card";
    cardEl.innerHTML = `
      <div class="deck-info">
        <div class="deck-title">${escapeHTML(name)}</div>
        <div class="deck-subtitle">${cards.length} ${cards.length === 1 ? "tarjeta" : "tarjetas"} en total</div>
      </div>
      <div class="deck-right">
        <span class="deck-count ${newCount > 0 ? "has-new" : ""}">${newCount}</span>
        <span class="deck-count ${learnCount > 0 ? "has-learn" : ""}">${learnCount}</span>
        <span class="deck-count ${reviewCount > 0 ? "has-review" : ""}">${reviewCount}</span>
        <button type="button" class="delete-deck-btn" title="Eliminar mazo" aria-label="Eliminar ${escapeHTML(name)}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
            <path d="M10 11v6"></path>
            <path d="M14 11v6"></path>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
          </svg>
        </button>
      </div>`;

    cardEl.addEventListener("click", () => startStudy(name));
    const delBtn = cardEl.querySelector(".delete-deck-btn");
    if (delBtn) {
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openDeleteDeckModal(name);
      });
    }
    deckListEl.appendChild(cardEl);
  });
}

/* ---------------- Menú desplegable ---------------- */

function toggleDropdown(forceState) {
  const dropdownMenu = document.getElementById("dropdown-menu");
  const menuBtn = document.getElementById("menu-btn");
  if (!dropdownMenu || !menuBtn) return;
  const isOpen = typeof forceState === "boolean"
    ? forceState
    : !dropdownMenu.classList.contains("open");
  dropdownMenu.classList.toggle("open", isOpen);
  menuBtn.setAttribute("aria-expanded", String(isOpen));
}

on("menu-btn", "click", (e) => {
  e.stopPropagation();
  toggleDropdown();
});

document.addEventListener("click", (e) => {
  const wrapper = document.getElementById("menu-wrapper");
  if (wrapper && !wrapper.contains(e.target)) toggleDropdown(false);
});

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
  saveDatabase();
  deckToDelete = null;
  renderDecks();
  closeModal("delete-deck-modal");
  showToast(`Mazo "${deletedName}" eliminado`);
});

/* ---------------- Añadir palabra manualmente ---------------- */

function checkDuplicateWord() {
  const deckName = document.getElementById("word-deck-select")?.value;
  const frontVal = document.getElementById("word-front-input")?.value;
  const warningEl = document.getElementById("duplicate-warning");
  const normFront = normalizeWord(frontVal);
  if (!warningEl) return null;

  if (!deckName || !normFront || !db.decks[deckName]) {
    warningEl.classList.add("hidden");
    return null;
  }
  const found = db.decks[deckName].find((card) => normalizeWord(card.front) === normFront);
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

on("add-word-btn", "click", async () => {
  if (Object.keys(db.decks).length === 0) {
    await showAlert("Primero crea un mazo pulsando '+ Nuevo Mazo'.", "Sin mazos");
    return;
  }
  populateDeckSelect("word-deck-select", currentDeckName);
  document.getElementById("word-front-input").value = "";
  document.getElementById("word-meaning-input").value = "";
  document.getElementById("word-example-input").value = "";
  document.getElementById("duplicate-warning")?.classList.add("hidden");
  document.getElementById("word-saved-toast")?.classList.add("hidden");
  openModal("add-word-modal");
  setTimeout(() => document.getElementById("word-front-input")?.focus(), 60);
});

async function handleSaveWord(keepOpen) {
  const deckName = document.getElementById("word-deck-select").value;
  const front = document.getElementById("word-front-input").value.trim();
  const meaning = document.getElementById("word-meaning-input").value.trim();
  const example = document.getElementById("word-example-input").value.trim();

  if (!deckName || !front || !meaning) {
    await showAlert("Escribe al menos la palabra y su significado.", "Campos obligatorios");
    return;
  }

  const duplicate = checkDuplicateWord();
  if (duplicate) {
    const proceed = await showConfirm(
      `La palabra "${front}" ya está en "${deckName}". ¿Quieres añadirla de todas formas?`,
      "Palabra duplicada",
      "Añadir igual"
    );
    if (!proceed) return;
  }

  db.decks[deckName].push({
    id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    front,
    back: buildBackHTML(meaning, example),
    reps: 0,
    interval: 0,
    ease: 2.5,
    due: Date.now()
  });

  saveDatabase();
  renderDecks();

  if (keepOpen) {
    document.getElementById("word-front-input").value = "";
    document.getElementById("word-meaning-input").value = "";
    document.getElementById("word-example-input").value = "";
    document.getElementById("duplicate-warning")?.classList.add("hidden");
    const toast = document.getElementById("word-saved-toast");
    if (toast) {
      toast.textContent = `✓ "${front}" guardada en ${deckName}`;
      toast.classList.remove("hidden");
    }
    document.getElementById("word-front-input")?.focus();
  } else {
    closeModal("add-word-modal");
    showToast("Tarjeta guardada", "success");
  }
}

on("save-word-next-btn", "click", () => handleSaveWord(true));
on("add-word-form", "submit", (e) => {
  e.preventDefault();
  handleSaveWord(false);
});

/* ---------------- Importar CSV y respaldos JSON ---------------- */

on("menu-import-csv", "click", () => {
  toggleDropdown(false);
  if (Object.keys(db.decks).length === 0) {
    db.decks["Alemán B1"] = [];
    saveDatabase();
    renderDecks();
  }
  populateDeckSelect("csv-deck-select");
  document.getElementById("csv-file-input").value = "";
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
    const rows = parseCSV(String(e.target.result || ""));
    const existingSet = new Set(db.decks[deckName].map((c) => normalizeWord(c.front)));
    const headerWords = new Set(["frente", "front", "palabra", "word", "pregunta", "term", "término"]);
    let added = 0;
    let skipped = 0;

    rows.forEach((cols, idx) => {
      if (cols.length < 2) return;
      const front = String(cols[0] || "").trim();
      const meaning = String(cols[1] || "").trim();
      const example = String(cols[2] || "").trim();
      if (!front || !meaning) return;
      if (idx === 0 && headerWords.has(normalizeWord(front))) return;

      const norm = normalizeWord(front);
      if (existingSet.has(norm)) {
        skipped++;
        return;
      }
      existingSet.add(norm);
      db.decks[deckName].push({
        id: `csv_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        front,
        back: buildBackHTML(meaning, example),
        reps: 0,
        interval: 0,
        ease: 2.5,
        due: Date.now()
      });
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
  toggleDropdown(false);
  db.meta.lastBackupAt = Date.now();
  await saveDatabase();

  const filename = `cardflash_respaldo_${new Date().toISOString().slice(0, 10)}.json`;
  const payload = JSON.stringify(db, null, 2);
  const blob = new Blob([payload], { type: "application/json" });

  // En iOS PWA standalone, navigator.share permite guardar directo en Archivos/iCloud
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

  // Fallback compatible con Safari iOS y escritorio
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
  toggleDropdown(false);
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

on("menu-storage-info", "click", async () => {
  toggleDropdown(false);
  const deckNames = Object.keys(db.decks);
  const totalCards = deckNames.reduce((acc, k) => acc + (db.decks[k]?.length || 0), 0);
  const swActive = Boolean(navigator.serviceWorker && navigator.serviceWorker.controller);
  const backupStr = db.meta?.lastBackupAt
    ? new Date(db.meta.lastBackupAt).toLocaleString("es-ES")
    : "Nunca (recomendado hacer copia periódica)";

  const lines = [
    `• Red actual: ${navigator.onLine ? "Conectado" : "Sin conexión (Modo Offline)"}`,
    `• Caché Offline (SW): ${swActive ? "Activa y lista" : "Instalándose / recarga para activar"}`,
    `• Base de datos: ${storageBackend === "indexeddb" ? "IndexedDB" : "localStorage"}`,
    `• Almacenamiento persistente: ${isPersistentStorage ? "Concedido" : "Estándar del navegador"}`,
    `• Contenido: ${deckNames.length} mazos, ${totalCards} tarjetas`,
    `• Último respaldo .JSON: ${backupStr}`
  ];

  await showAlert(lines.join("\n"), "Estado offline y datos");
});

/* ---------------- Modo estudio ---------------- */

function startStudy(deckName) {
  currentDeckName = deckName;
  const now = Date.now();
  studyQueue = (db.decks[deckName] || []).filter((c) => !c.reps || c.reps === 0 || (c.due || 0) <= now);
  document.getElementById("header-title").textContent = deckName;
  document.getElementById("back-btn").classList.remove("hidden");
  document.getElementById("menu-wrapper").classList.add("hidden");
  document.getElementById("decks-view").classList.add("hidden");
  document.getElementById("decks-footer").classList.add("hidden");
  document.getElementById("study-view").classList.remove("hidden");
  document.getElementById("study-footer").classList.remove("hidden");
  showNextCard();
}

function exitStudy() {
  currentDeckName = null;
  currentCard = null;
  document.getElementById("header-title").textContent = "Card Flash";
  document.getElementById("back-btn").classList.add("hidden");
  document.getElementById("menu-wrapper").classList.remove("hidden");
  document.getElementById("study-view").classList.add("hidden");
  document.getElementById("study-footer").classList.add("hidden");
  document.getElementById("decks-view").classList.remove("hidden");
  document.getElementById("decks-footer").classList.remove("hidden");
  renderDecks();
}

on("back-btn", "click", exitStudy);
on("done-back-btn", "click", exitStudy);

function updateStudyCounters() {
  const { newCount, learnCount, reviewCount } = getDeckCounts(db.decks[currentDeckName] || []);
  document.getElementById("study-new-count").textContent = newCount;
  document.getElementById("study-learn-count").textContent = learnCount;
  document.getElementById("study-review-count").textContent = reviewCount;
}

function showNextCard() {
  updateStudyCounters();
  const flashcardEl = document.getElementById("flashcard");
  const doneEl = document.getElementById("study-done");
  const showBtn = document.getElementById("show-answer-btn");
  const ratingBtns = document.getElementById("rating-buttons");

  if (studyQueue.length === 0) {
    flashcardEl.classList.add("hidden");
    doneEl.classList.remove("hidden");
    showBtn.classList.add("hidden");
    ratingBtns.classList.add("hidden");
    return;
  }

  currentCard = studyQueue[0];
  showingFront = true;
  flashcardEl.classList.remove("hidden");
  flashcardEl.scrollTop = 0;
  doneEl.classList.add("hidden");
  document.getElementById("card-front").textContent = currentCard.front;
  document.getElementById("card-divider").classList.add("hidden");
  document.getElementById("card-back").classList.add("hidden");
  document.getElementById("card-back").innerHTML = sanitizeCardHTML(currentCard.back);
  showBtn.classList.remove("hidden");
  ratingBtns.classList.add("hidden");
}

function revealAnswer() {
  if (!currentCard || !showingFront) return;
  showingFront = false;
  document.getElementById("card-divider").classList.remove("hidden");
  document.getElementById("card-back").classList.remove("hidden");
  document.getElementById("show-answer-btn").classList.add("hidden");
  document.getElementById("rating-buttons").classList.remove("hidden");

  const ivl = currentCard.interval || 0;
  const ease = currentCard.ease || 2.5;
  document.getElementById("time-hard").textContent = ivl < 1 ? "12h" : `${Math.max(1, Math.round(ivl * 1.2))}d`;
  document.getElementById("time-good").textContent = ivl < 1 ? "1d" : `${Math.max(2, Math.round(ivl * ease))}d`;
  document.getElementById("time-easy").textContent = ivl < 1 ? "4d" : `${Math.max(4, Math.round(ivl * ease * 1.3))}d`;
}

on("show-answer-btn", "click", revealAnswer);
on("flashcard", "click", () => {
  const sel = window.getSelection ? window.getSelection().toString() : "";
  if (sel) return;
  revealAnswer();
});
on("flashcard", "keydown", (e) => {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    revealAnswer();
  }
});

document.querySelectorAll(".rate-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!currentCard) return;
    const rate = btn.getAttribute("data-rate");
    const dayMs = 24 * 60 * 60 * 1000;
    const ivl = currentCard.interval || 0;
    const ease = currentCard.ease || 2.5;
    studyQueue.shift();

    if (rate === "again") {
      currentCard.reps = 1;
      currentCard.interval = 0;
      currentCard.ease = Math.max(1.3, ease - 0.2);
      currentCard.due = Date.now() + 60 * 1000;
      studyQueue.push(currentCard);
    } else if (rate === "hard") {
      currentCard.reps = (currentCard.reps || 0) + 1;
      currentCard.interval = ivl < 1 ? 0.5 : Math.max(1, Math.round(ivl * 1.2));
      currentCard.ease = Math.max(1.3, ease - 0.15);
      currentCard.due = Date.now() + currentCard.interval * dayMs;
    } else if (rate === "good") {
      currentCard.reps = (currentCard.reps || 0) + 1;
      currentCard.interval = ivl < 1 ? 1 : Math.max(2, Math.round(ivl * ease));
      currentCard.due = Date.now() + currentCard.interval * dayMs;
    } else if (rate === "easy") {
      currentCard.reps = (currentCard.reps || 0) + 1;
      currentCard.interval = ivl < 1 ? 4 : Math.max(4, Math.round(ivl * ease * 1.3));
      currentCard.ease = ease + 0.15;
      currentCard.due = Date.now() + currentCard.interval * dayMs;
    }

    saveDatabase();
    showNextCard();
  });
});

/* ---------------- Registro de Service Worker e inicio ---------------- */

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker
    .register("./sw.js")
    .then((reg) => {
      swRegistration = reg;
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
  updateOfflineBadge();
  registerServiceWorker();
  if (hydrateSyncFromLocalStorage()) {
    renderDecks();
  }
  await initDatabase();
  renderDecks();
}

bootstrap();
