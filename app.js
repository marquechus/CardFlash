const STORAGE_KEY = "minianki_db_v1";

// Estado global
let db = loadDatabase();
let currentDeckName = null;
let studyQueue = [];
let currentCard = null;
let showingFront = true;

// ---------------- BASE DE DATOS LOCAL ----------------
function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.decks === "object") {
        if (Object.keys(parsed.decks).length === 0) {
          parsed.decks["Alemán B1"] = [];
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error("Error leyendo base de datos:", e);
  }
  const initial = { decks: { "Alemán B1": [] } };
  saveDatabase(initial);
  return initial;
}

function saveDatabase(data = db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ---------------- PARSER DE CSV Y EJEMPLOS ----------------
function parseCSV(text) {
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  // Detectar separador (, o ;) en la primera línea fuera de comillas
  let delimiter = ",";
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') inQ = !inQ;
    if (!inQ && (ch === "\n" || ch === "\r")) break;
    if (!inQ && ch === ";") {
      delimiter = ";";
      break;
    }
  }

  const rows = [];
  let row = [];
  let val = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        val += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        val += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === delimiter) {
        row.push(val);
        val = "";
      } else if (char === "\r" && nextChar === "\n") {
        row.push(val);
        rows.push(row);
        row = [];
        val = "";
        i++;
      } else if (char === "\n" || char === "\r") {
        row.push(val);
        rows.push(row);
        row = [];
        val = "";
      } else {
        val += char;
      }
    }
  }

  if (val.length > 0 || row.length > 0) {
    row.push(val);
    rows.push(row);
  }

  return rows;
}

function stripHtml(str) {
  return str.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").trim();
}

function parseBackField(rawBack) {
  const text = rawBack.trim();
  const regex = /(?:<br\s*\/?>\s*)*<i>\s*Beispiel:\s*([\s\S]*?)\s*<\/i>(?:\s*<br\s*\/?>\s*\(([\s\S]*?)\))?/i;
  const match = text.match(regex);

  if (match) {
    const translation = stripHtml(text.slice(0, match.index));
    const exampleDe = stripHtml(match[1] || "");
    const exampleEn = match[2] ? `(${stripHtml(match[2])})` : "";
    return { translation, exampleDe, exampleEn };
  }

  return {
    translation: stripHtml(text),
    exampleDe: "",
    exampleEn: ""
  };
}

// ---------------- ALGORITMO REPETICIÓN ESPACIADA ----------------
function getDeckStats(deckName) {
  const cards = db.decks[deckName] || [];
  const now = Date.now();
  let newCount = 0;
  let learnCount = 0;
  let dueCount = 0;

  for (const c of cards) {
    if (c.state === "new") {
      newCount++;
    } else if (c.state === "learning") {
      if (c.due <= now) learnCount++;
    } else {
      if (c.due <= now) dueCount++;
    }
  }
  return { newCount, learnCount, dueCount, total: cards.length };
}

function getDueCards(deckName) {
  const now = Date.now();
  const cards = db.decks[deckName] || [];
  return cards
    .filter((c) => c.due <= now)
    .sort((a, b) => {
      const aIsNew = a.state === "new" ? 1 : 0;
      const bIsNew = b.state === "new" ? 1 : 0;
      if (aIsNew !== bIsNew) return aIsNew - bIsNew;
      return a.due - b.due;
    });
}

function computeNextSchedule(card, rating) {
  const MIN = 60 * 1000;
  const DAY = 24 * 60 * 60 * 1000;
  const state = card.state || "new";
  const interval = card.interval || 0;
  const ease = card.ease || 2.5;

  if (rating === "again") {
    return { deltaMs: 1 * MIN, state: "learning", interval: 0, ease: Math.max(1.3, ease - 0.2) };
  }

  if (state === "new") {
    if (rating === "hard") return { deltaMs: 10 * MIN, state: "learning", interval: 0, ease };
    if (rating === "good") return { deltaMs: 1 * DAY, state: "review", interval: 1, ease };
    if (rating === "easy") return { deltaMs: 4 * DAY, state: "review", interval: 4, ease: ease + 0.15 };
  } else if (state === "learning") {
    if (rating === "hard") return { deltaMs: 15 * MIN, state: "learning", interval: 0, ease };
    if (rating === "good") return { deltaMs: 1 * DAY, state: "review", interval: 1, ease };
    if (rating === "easy") return { deltaMs: 3 * DAY, state: "review", interval: 3, ease: ease + 0.15 };
  } else {
    const base = Math.max(1, interval);
    if (rating === "hard") {
      const days = Math.max(1, Math.round(base * 1.2 * 10) / 10);
      return { deltaMs: days * DAY, state: "review", interval: days, ease: Math.max(1.3, ease - 0.15) };
    }
    if (rating === "good") {
      const days = Math.max(1, Math.round(base * ease * 10) / 10);
      return { deltaMs: days * DAY, state: "review", interval: days, ease };
    }
    if (rating === "easy") {
      const days = Math.max(2, Math.round(base * ease * 1.3 * 10) / 10);
      return { deltaMs: days * DAY, state: "review", interval: days, ease: ease + 0.15 };
    }
  }
  return { deltaMs: 1 * DAY, state: "review", interval: 1, ease };
}

function formatHumanDelta(ms) {
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min`;
  const hours = Math.round((ms / 3600000) * 10) / 10;
  if (hours < 24) return `${hours} h`;
  const days = Math.round((ms / 86400000) * 10) / 10;
  return `${days} d`;
}

// ---------------- RENDERIZADO DE VISTAS ----------------
const viewDecks = document.getElementById("view-decks");
const viewStudy = document.getElementById("view-study");
const btnBackDecks = document.getElementById("btn-back-decks");
const headerTitle = document.getElementById("header-title");

function showDecksView() {
  currentDeckName = null;
  viewStudy.classList.add("hidden");
  viewDecks.classList.remove("hidden");
  btnBackDecks.classList.add("hidden");
  headerTitle.textContent = "MiniAnki";
  renderDecksList();
}

function renderDecksList() {
  const listEl = document.getElementById("decks-list");
  listEl.innerHTML = "";

  for (const deckName of Object.keys(db.decks)) {
    const stats = getDeckStats(deckName);

    const item = document.createElement("div");
    item.className = "deck-item";

    const info = document.createElement("div");
    info.className = "deck-info";

    const title = document.createElement("div");
    title.className = "deck-title";
    title.textContent = deckName;

    const sub = document.createElement("div");
    sub.className = "deck-sub";
    sub.textContent = `${stats.total} tarjetas en total`;

    info.appendChild(title);
    info.appendChild(sub);

    const counts = document.createElement("div");
    counts.className = "deck-counts";

    const spanNew = document.createElement("span");
    spanNew.className = stats.newCount > 0 ? "c-new" : "c-zero";
    spanNew.textContent = stats.newCount;

    const spanLearn = document.createElement("span");
    spanLearn.className = stats.learnCount > 0 ? "c-learn" : "c-zero";
    spanLearn.textContent = stats.learnCount;

    const spanDue = document.createElement("span");
    spanDue.className = stats.dueCount > 0 ? "c-due" : "c-zero";
    spanDue.textContent = stats.dueCount;

    counts.appendChild(spanNew);
    counts.appendChild(spanLearn);
    counts.appendChild(spanDue);

    item.appendChild(info);
    item.appendChild(counts);

    item.addEventListener("click", () => startDeckStudy(deckName));
    listEl.appendChild(item);
  }
}

// ---------------- ESTUDIO DE TARJETAS ----------------
const flashcardEl = document.getElementById("flashcard");
const doneBoxEl = document.getElementById("study-done-box");
const studyControlsEl = document.getElementById("study-controls");
const btnShowAnswer = document.getElementById("btn-show-answer");
const ratingButtonsEl = document.getElementById("rating-buttons");

function startDeckStudy(deckName) {
  currentDeckName = deckName;
  studyQueue = getDueCards(deckName);

  viewDecks.classList.add("hidden");
  viewStudy.classList.remove("hidden");
  btnBackDecks.classList.remove("hidden");
  headerTitle.textContent = "Estudiando";
  document.getElementById("study-deck-name").textContent = deckName;

  loadNextCard();
}

function loadNextCard() {
  document.getElementById("study-remaining").textContent = `${studyQueue.length} pendientes`;

  if (studyQueue.length === 0) {
    currentCard = null;
    flashcardEl.classList.add("hidden");
    studyControlsEl.classList.add("hidden");
    doneBoxEl.classList.remove("hidden");
    return;
  }

  doneBoxEl.classList.add("hidden");
  flashcardEl.classList.remove("hidden");
  studyControlsEl.classList.remove("hidden");

  currentCard = studyQueue[0];
  showingFront = true;
  renderCardState();
}

function renderCardState() {
  if (!currentCard) return;

  const badge = document.getElementById("card-side-badge");
  const mainText = document.getElementById("card-main-text");
  const extraBox = document.getElementById("card-back-extra");
  const exDe = document.getElementById("card-example-de");
  const exEn = document.getElementById("card-example-en");

  if (showingFront) {
    badge.textContent = "ALEMÁN";
    badge.className = "card-badge badge-de";
    mainText.textContent = currentCard.front;
    extraBox.classList.add("hidden");

    btnShowAnswer.classList.remove("hidden");
    ratingButtonsEl.classList.add("hidden");
  } else {
    badge.textContent = "INGLÉS + EJEMPLO";
    badge.className = "card-badge badge-en";
    mainText.textContent = currentCard.back;

    if (currentCard.exampleDe || currentCard.exampleEn) {
      exDe.textContent = currentCard.exampleDe;
      exEn.textContent = currentCard.exampleEn;
      extraBox.classList.remove("hidden");
    } else {
      extraBox.classList.add("hidden");
    }

    // Actualizar tiempos encima de los 4 botones
    for (const r of ["again", "hard", "good", "easy"]) {
      const pred = computeNextSchedule(currentCard, r);
      document.getElementById(`time-${r}`).textContent = formatHumanDelta(pred.deltaMs);
    }

    btnShowAnswer.classList.add("hidden");
    ratingButtonsEl.classList.remove("hidden");
  }
}

function flipCard() {
  if (!currentCard) return;
  showingFront = !showingFront;
  renderCardState();
}

function rateCurrentCard(rating) {
  if (!currentCard) return;
  const next = computeNextSchedule(currentCard, rating);
  currentCard.state = next.state;
  currentCard.interval = next.interval;
  currentCard.ease = next.ease;
  currentCard.due = Date.now() + next.deltaMs;
  currentCard.reps = (currentCard.reps || 0) + 1;

  saveDatabase();

  studyQueue.shift();
  if (rating === "again") {
    studyQueue.push(currentCard);
  }

  loadNextCard();
}

// ---------------- EVENTOS ----------------
btnBackDecks.addEventListener("click", showDecksView);
document.getElementById("btn-done-back").addEventListener("click", showDecksView);
flashcardEl.addEventListener("click", flipCard);
btnShowAnswer.addEventListener("click", flipCard);

document.querySelectorAll(".rate-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    rateCurrentCard(btn.dataset.rating);
  });
});

// Crear mazo
document.getElementById("btn-new-deck").addEventListener("click", () => {
  const name = prompt("Nombre del nuevo mazo temático:");
  if (!name) return;
  const clean = name.trim();
  if (!clean) return;
  if (db.decks[clean]) {
    showToast(`El mazo "${clean}" ya existe.`);
    return;
  }
  db.decks[clean] = [];
  saveDatabase();
  renderDecksList();
  showToast(`Mazo "${clean}" creado.`);
});

// Modal importar CSV
const modalImport = document.getElementById("modal-import");
const importSelect = document.getElementById("import-deck-select");
const csvInput = document.getElementById("csv-file-input");

document.getElementById("btn-open-import").addEventListener("click", () => {
  importSelect.innerHTML = "";
  for (const name of Object.keys(db.decks)) {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    importSelect.appendChild(opt);
  }
  csvInput.value = "";
  modalImport.classList.remove("hidden");
});

document.getElementById("btn-cancel-import").addEventListener("click", () => {
  modalImport.classList.add("hidden");
});

document.getElementById("btn-confirm-import").addEventListener("click", () => {
  const file = csvInput.files[0];
  if (!file) {
    showToast("Selecciona primero un archivo .csv");
    return;
  }
  const targetDeck = importSelect.value;
  const reader = new FileReader();

  reader.onload = (e) => {
    const rows = parseCSV(e.target.result);
    const deckCards = db.decks[targetDeck];
    const existingSet = new Set(deckCards.map((c) => c.front.trim().toLowerCase()));

    let added = 0;
    let duplicates = 0;
    const now = Date.now();

    for (const row of rows) {
      if (row.length < 2) continue;
      const front = row[0].trim();
      const rawBack = row[1].trim();
      if (!front || !rawBack) continue;

      const key = front.toLowerCase();
      if (existingSet.has(key)) {
        duplicates++;
        continue;
      }

      const parsed = parseBackField(rawBack);
      deckCards.push({
        front,
        back: parsed.translation,
        exampleDe: parsed.exampleDe,
        exampleEn: parsed.exampleEn,
        state: "new",
        interval: 0,
        ease: 2.5,
        reps: 0,
        due: now
      });
      existingSet.add(key);
      added++;
    }

    saveDatabase();
    modalImport.classList.add("hidden");
    renderDecksList();
    showToast(`Importado en "${targetDeck}":\n✅ ${added} nuevas | ⚠️ ${duplicates} repetidas omitidas`);
  };

  reader.readAsText(file, "UTF-8");
});

// Modal Backup
const modalBackup = document.getElementById("modal-backup");
document.getElementById("btn-backup").addEventListener("click", () => {
  modalBackup.classList.remove("hidden");
});
document.getElementById("btn-close-backup").addEventListener("click", () => {
  modalBackup.classList.add("hidden");
});

document.getElementById("btn-export-json").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `minianki_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("json-restore-input").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const imported = JSON.parse(ev.target.result);
      if (imported && typeof imported.decks === "object") {
        db = imported;
        saveDatabase();
        renderDecksList();
        modalBackup.classList.add("hidden");
        showToast("✅ Copia de seguridad restaurada.");
      } else {
        showToast("⚠️ Archivo de backup no válido.");
      }
    } catch {
      showToast("⚠️ Error al leer el archivo JSON.");
    }
  };
  reader.readAsText(file, "UTF-8");
});

// Toast helper
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 3800);
}

// Registrar Service Worker (PWA offline)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => console.log("SW:", err));
  });
}

// Arranque inicial
showDecksView();