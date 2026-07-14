// KI-News Daily – vanilla JS, kein Framework.

// Feste Themen-Reihenfolge + CSS-Variable für die Akzentfarbe.
const TOPICS = [
  { name: "Praxis & Tools",              color: "var(--topic-praxis)" },
  { name: "Forschung & Modelle",         color: "var(--topic-forschung)" },
  { name: "Business & DACH",             color: "var(--topic-business)" },
  { name: "Regulierung & Gesellschaft",  color: "var(--topic-regulierung)" },
];

const els = {
  content: document.getElementById("content"),
  dateSelect: document.getElementById("date-select"),
  currentDate: document.getElementById("current-date"),
};

let days = [];

init();

async function init() {
  try {
    const res = await fetch("data.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    days = await res.json();
  } catch (err) {
    els.content.innerHTML =
      `<div class="empty-state">
         <div class="empty-state__emoji">⚠️</div>
         <h2 class="empty-state__title">Daten konnten nicht geladen werden</h2>
         <p>data.json fehlt oder ist ungültig. (${escapeHtml(String(err.message))})</p>
       </div>`;
    return;
  }

  if (!Array.isArray(days) || days.length === 0) {
    renderEmpty("Noch keine Ausgaben vorhanden.");
    els.dateSelect.style.display = "none";
    return;
  }

  // Neueste zuerst – nach Datum sortieren, falls die Datei mal unsortiert ist.
  days.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  buildDateOptions();
  els.dateSelect.addEventListener("change", () => renderDay(els.dateSelect.value));
  renderDay(days[0].date);
}

function buildDateOptions() {
  els.dateSelect.innerHTML = days
    .map((d, i) => `<option value="${d.date}">${formatDate(d.date)}${i === 0 ? " · neueste" : ""}</option>`)
    .join("");
}

function renderDay(dateStr) {
  const day = days.find((d) => d.date === dateStr);
  els.currentDate.textContent = day ? formatDate(day.date) : "–";
  els.dateSelect.value = dateStr;

  if (!day || !Array.isArray(day.items) || day.items.length === 0) {
    renderEmpty("Für diesen Tag gibt es keine News. Schau morgen wieder vorbei! ☕");
    return;
  }

  // Nach Themen gruppieren (in fester Reihenfolge). Unbekannte Themen hinten anhängen.
  const known = TOPICS.map((t) => t.name);
  const sections = TOPICS.map((t) => ({
    ...t,
    items: day.items.filter((it) => it.topic === t.name),
  }));

  const extraTopics = [...new Set(day.items.map((it) => it.topic).filter((t) => !known.includes(t)))];
  for (const name of extraTopics) {
    sections.push({ name, color: "var(--text-muted)", items: day.items.filter((it) => it.topic === name) });
  }

  const html = sections
    .filter((s) => s.items.length > 0)
    .map(renderSection)
    .join("");

  els.content.innerHTML = html;
}

function renderSection(section) {
  const cards = section.items.map((it) => renderCard(it, section.color)).join("");
  return `
    <section class="topic-section" style="--topic-color:${section.color}">
      <div class="topic-section__head">
        <span class="topic-section__dot"></span>
        <h2 class="topic-section__title">${escapeHtml(section.name)}</h2>
        <span class="topic-section__count">${section.items.length} ${section.items.length === 1 ? "Beitrag" : "Beiträge"}</span>
      </div>
      <div class="card-grid">${cards}</div>
    </section>`;
}

function renderCard(item, color) {
  const title = escapeHtml(item.title || "Ohne Titel");
  const summary = escapeHtml(item.summary || "");
  const source = escapeHtml(item.source || "Quelle");
  const url = item.url && /^https?:\/\//i.test(item.url) ? item.url : null;

  const sourceHtml = url
    ? `<a class="card__source" href="${encodeURI(url)}" target="_blank" rel="noopener noreferrer">
         <span>${source}</span><span class="arrow">↗</span>
       </a>`
    : `<span class="card__source"><span>${source}</span></span>`;

  return `
    <article class="card" style="--topic-color:${color}">
      <h3 class="card__title">${title}</h3>
      <p class="card__summary">${summary}</p>
      <div class="card__footer">
        ${sourceHtml}
        <span class="badge">${escapeHtml(item.topic || "")}</span>
      </div>
    </article>`;
}

function renderEmpty(message) {
  els.content.innerHTML =
    `<div class="empty-state">
       <div class="empty-state__emoji">🗞️</div>
       <h2 class="empty-state__title">Keine News</h2>
       <p>${escapeHtml(message)}</p>
     </div>`;
}

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
