const STORAGE_KEY = "minianki_db_v1";

// Estado global
let db = loadDatabase();
let currentDeckName = null;
let studyQueue = [];
let currentCard = null;
let showingFront = true;
let deckToDelete = null;

// ---------------- BASE DE DATOS LOCAL ----------------
function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.decks === "object") {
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

function stripHTML(html) {
  const tmp = document.createElement("div");
  tmp.innerHTML = html || "";
  return (tmp.textContent || tmp.innerText || "").trim();
}

function normalizeWord(text) {
  return (text || "").trim().toLowerCase();
}

// ---------------- RENDERIZADO DE MAZOS ----------------
function getDeckCounts(cards) {
  const now = Date.now();
  let newCount = 0;
  let learnCount = 0;
  let reviewCount = 0;

  for (const c of cards) {
    if (!c.reps || c.reps === 0) {
      newCount++;
    } else if ((c.due || 0) <= now) {
      if ((c.interval || 0) < 1) {
        learnCount++;
      } else {
        reviewCount++;
      }
    }
  }
  return { newCount, learnCount, reviewCount };
}

function renderDecks() {
  const deckListEl = document.getElementById("deck-list");
  deckListEl.innerHTML = "";
  const deckNames = Object.keys(db.decks);

  if (deckNames.length === 0) {
    deckListEl.innerHTML = `
      <div class="empty-state">
        No tienes mazos creados todavía.<br>
        Pulsa <strong>+ Nuevo Mazo</strong> abajo para empezar.
      </div>
    `;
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
        <button class="delete-deck-btn" title="Eliminar mazo" aria-label="Eliminar ${escapeHTML(name)}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
            <path d="M10 11v6"></path>
            <path d="M14 11v6"></path>
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
          </svg>
        </button>
      </div>
    `;

    cardEl.addEventListener("click", () => startStudy(name));

    const delBtn = cardEl.querySelector(".delete-deck-btn");
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openDeleteDeckModal(name);
    });

    deckListEl.appendChild(cardEl);
  });
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, """);
}

// ---------------- MENÚ DESPLEGABLE (3 BARRAS) ----------------
const menuBtn = document.getElementById("menu-btn");
const dropdownMenu = document.getElementById("dropdown-menu");

function toggleDropdown(forceState) {
  const isOpen = typeof forceState === "boolean"
    ? forceState
    : !dropdownMenu.classList.contains("open");
  dropdownMenu.classList.toggle("open", isOpen);
  menuBtn.setAttribute("aria-expanded", String(isOpen));
}

menuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleDropdown();
});

document.addEventListener("click", (e) => {
  if (!document.getElementById("menu-wrapper").contains(e.target)) {
    toggleDropdown(false);
  }
});

// ---------------- MODALES GENERALES ----------------
function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close")));
});

function populateDeckSelect(selectId, preferredDeck = null) {
  const select = document.getElementById(selectId);
  select.innerHTML = "";
  const names = Object.keys(db.decks);
  names.forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    select.appendChild(opt);
  });
  if (preferredDeck && db.decks[preferredDeck]) {
    select.value = preferredDeck;
  }
}

// ---------------- CREAR Y ELIMINAR MAZOS ----------------
document.getElementById("new-deck-btn").addEventListener("click", () => {
  const input = document.getElementById("new-deck-name");
  input.value = "";
  openModal("new-deck-modal");
  setTimeout(() => input.focus(), 50);
});

document.getElementById("create-deck-confirm-btn").addEventListener("click", () => {
  const name = document.getElementById("new-deck-name").value.trim();
  if (!name) return;

  const existing = Object.keys(db.decks).find(
    (d) => d.toLowerCase() === name.toLowerCase()
  );
  if (existing) {
    alert(`Ya existe un mazo llamado "${existing}".`);
    return;
  }

  db.decks[name] = [];
  saveDatabase();
  renderDecks();
  closeModal("new-deck-modal");
});

function openDeleteDeckModal(name) {
  deckToDelete = name;
  const count = (db.decks[name] || []).length;
  document.getElementById("delete-deck-message").textContent =
    `¿Seguro que quieres eliminar el mazo "${name}" y sus ${count} ${count === 1 ? "tarjeta" : "tarjetas"}? Esta acción no se puede deshacer.`;
  openModal("delete-deck-modal");
}

document.getElementById("confirm-delete-deck-btn").addEventListener("click", () => {
  if (!deckToDelete) return;
  delete db.decks[deckToDelete];
  saveDatabase();
  deckToDelete = null;
  renderDecks();
  closeModal("delete-deck-modal");
});

// ---------------- AÑADIR PALABRA MANUALMENTE ----------------
const wordDeckSelect = document.getElementById("word-deck-select");
const wordFrontInput = document.getElementById("word-front-input");
const wordMeaningInput = document.getElementById("word-meaning-input");
const wordExampleInput = document.getElementById("word-example-input");
const duplicateWarning = document.getElementById("duplicate-warning");
const wordSavedToast = document.getElementById("word-saved-toast");

function checkDuplicateWord() {
  const deckName = wordDeckSelect.value;
  const normFront = normalizeWord(wordFrontInput.value);
  if (!deckName || !normFront || !db.decks[deckName]) {
    duplicateWarning.classList.add("hidden");
    return null;
  }

  const found = db.decks[deckName].find(
    (card) => normalizeWord(card.front) === normFront
  );

  if (found) {
    const existingMeaning = stripHTML(found.back);
    duplicateWarning.innerHTML = `⚠️ Esta palabra ya existe en <strong>${escapeHTML(deckName)}</strong>:<br>«${escapeHTML(existingMeaning)}»`;
    duplicateWarning.classList.remove("hidden");
    return found;
  } else {
    duplicateWarning.classList.add("hidden");
    return null;
  }
}

wordFrontInput.addEventListener("input", () => {
  wordSavedToast.classList.add("hidden");
  checkDuplicateWord();
});

wordDeckSelect.addEventListener("change", () => {
  wordSavedToast.classList.add("hidden");
  checkDuplicateWord();
});

document.getElementById("add-word-btn").addEventListener("click", () => {
  if (Object.keys(db.decks).length === 0) {
    alert("Primero crea un mazo pulsando '+ Nuevo Mazo'.");
    return;
  }
  populateDeckSelect("word-deck-select", currentDeckName);
  wordFrontInput.value = "";
  wordMeaningInput.value = "";
  wordExampleInput.value = "";
  duplicateWarning.classList.add("hidden");
  wordSavedToast.classList.add("hidden");
  openModal("add-word-modal");
  setTimeout(() => wordFrontInput.focus(), 50);
});

function handleSaveWord(keepOpen) {
  const deckName = wordDeckSelect.value;
  const front = wordFrontInput.value.trim();
  const meaning = wordMeaningInput.value.trim();
  const example = wordExampleInput.value.trim();

  if (!deckName || !front || !meaning) {
    alert("Escribe al menos la palabra y su significado.");
    return;
  }

  const duplicate = checkDuplicateWord();
  if (duplicate) {
    const proceed = confirm(
      `La palabra "${front}" ya está en "${deckName}". ¿Quieres añadirla de todas formas?`
    );
    if (!proceed) return;
  }

  let backHTML = `<b>${escapeHTML(meaning)}</b>`;
  if (example) {
    backHTML += `<br><br><i>${escapeHTML(example)}</i>`;
  }

  db.decks[deckName].push({
    id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    front,
    back: backHTML,
    reps: 0,
    interval: 0,
    ease: 2.5,
    due: Date.now()
  });

  saveDatabase();
  renderDecks();

  if (keepOpen) {
    wordFrontInput.value = "";
    wordMeaningInput.value = "";
    wordExampleInput.value = "";
    duplicateWarning.classList.add("hidden");
    wordSavedToast.textContent = `✓ "${front}" guardada en ${deckName}`;
    wordSavedToast.classList.remove("hidden");
    wordFrontInput.focus();
  } else {
    closeModal("add-word-modal");
  }
}

document.getElementById("save-word-next-btn").addEventListener("click", () => handleSaveWord(true));
document.getElementById("save-word-close-btn").addEventListener("click", () => handleSaveWord(false));

// ---------------- IMPORTAR CSV Y RESPALDOS JSON ----------------
document.getElementById("menu-import-csv").addEventListener("click", () => {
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

document.getElementById("confirm-import-csv-btn").addEventListener("click", () => {
  const deckName = document.getElementById("csv-deck-select").value;
  const fileInput = document.getElementById("csv-file-input");
  const file = fileInput.files[0];

  if (!file) {
    alert("Selecciona un archivo .CSV primero.");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const rows = parseCSV(e.target.result);
    const existingSet = new Set(
      db.decks[deckName].map((c) => normalizeWord(c.front))
    );

    let added = 0;
    let skipped = 0;

    rows.forEach((cols, idx) => {
      if (cols.length < 2) return;
      const front = cols[0].trim();
      const back = cols[1].trim();
      if (!front || !back) return;
      if (idx === 0 && normalizeWord(front) === "frente") return;

      const norm = normalizeWord(front);
      if (existingSet.has(norm)) {
        skipped++;
        return;
      }

      existingSet.add(norm);
      db.decks[deckName].push({
        id: `csv_${Date.now()}_${idx}`,
        front,
        back,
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
    alert(`Importación completada en "${deckName}":\n• ${added} palabras nuevas añadidas\n• ${skipped} duplicadas omitidas`);
  };
  reader.readAsText(file, "UTF-8");
});

// Exportar respaldo JSON
document.getElementById("menu-export-json").addEventListener("click", () => {
  toggleDropdown(false);
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `cardflash_respaldo_${today}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// Restaurar respaldo JSON
const jsonFileInput = document.getElementById("json-file-input");
document.getElementById("menu-import-json").addEventListener("click", () => {
  toggleDropdown(false);
  jsonFileInput.value = "";
  jsonFileInput.click();
});

jsonFileInput.addEventListener("change", () => {
  const file = jsonFileInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed || typeof parsed.decks !== "object") {
        throw new Error("Formato inválido");
      }
      db = parsed;
      saveDatabase();
      renderDecks();
      alert("Respaldo .JSON restaurado correctamente.");
    } catch (err) {
      alert("El archivo seleccionado no es un respaldo válido de Card Flash.");
    }
  };
  reader.readAsText(file, "UTF-8");
});

// ---------------- MODO ESTUDIO (REPETICIÓN ESPACIADA) ----------------
function startStudy(deckName) {
  currentDeckName = deckName;
  const now = Date.now();
  const cards = db.decks[deckName] || [];

  studyQueue = cards.filter((c) => !c.reps || c.reps === 0 || (c.due || 0) <= now);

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

document.getElementById("back-btn").addEventListener("click", exitStudy);
document.getElementById("done-back-btn").addEventListener("click", exitStudy);

function updateStudyCounters() {
  const cards = db.decks[currentDeckName] || [];
  const { newCount, learnCount, reviewCount } = getDeckCounts(cards);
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
  doneEl.classList.add("hidden");
  document.getElementById("card-front").textContent = currentCard.front;
  document.getElementById("card-divider").classList.add("hidden");
  document.getElementById("card-back").classList.add("hidden");
  document.getElementById("card-back").innerHTML = currentCard.back;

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

document.getElementById("show-answer-btn").addEventListener("click", revealAnswer);
document.getElementById("flashcard").addEventListener("click", revealAnswer);

document.querySelectorAll(".rate-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!currentCard) return;
    const rate = btn.getAttribute("data-rate");
    const dayMs = 24 * 60 * 60 * 1000;
    let ivl = currentCard.interval || 0;
    let ease = currentCard.ease || 2.5;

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

// Inicializar
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
renderDecks();