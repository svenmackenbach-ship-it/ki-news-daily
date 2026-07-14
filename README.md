# 📰 KI-News Daily

Eine statische Homepage, die deine tägliche KI-News-Zusammenfassung in Themen-Kacheln anzeigt. Läuft komplett auf **GitHub Pages** – kein Server, keine Datenbank, keine Build-Tools. Die Inhalte stehen in `data.json`; ein kleines Node-Skript (`add-day.mjs`) hängt jeden Tag eine neue Ausgabe an und pusht sie automatisch.

## Themen
1. **Praxis & Tools** (blau)
2. **Forschung & Modelle** (lila)
3. **Business & DACH** (grün)
4. **Regulierung & Gesellschaft** (orange)

## Dateien
| Datei | Zweck |
|-------|-------|
| `index.html` | Grundgerüst der Seite |
| `style.css` | Design, Dark-Mode, responsives Kachel-Grid |
| `app.js` | Lädt `data.json`, gruppiert nach Thema, baut die Kacheln, Datums-Archiv |
| `data.json` | **Der Inhalt** – Array von Tages-Ausgaben, neueste zuerst |
| `add-day.mjs` | Hängt eine neue Tages-Ausgabe an und committet/pusht sie |
| `neuer-tag.beispiel.json` | Vorlage für eine neue Tages-Ausgabe |

---

## (a) Repo erstellen und pushen

1. **Neues Repo auf GitHub anlegen** (z. B. `ki-news-daily`), leer, ohne README.
2. Lokal in diesem Ordner:

   ```bash
   git init
   git add .
   git commit -m "init: KI-News Daily"
   git branch -M main
   git remote add origin https://github.com/<DEIN-NAME>/ki-news-daily.git
   git push -u origin main
   ```

3. **GitHub Pages aktivieren:**
   Repo → **Settings** → **Pages** → unter *Build and deployment* bei *Source* **„Deploy from a branch"** wählen, Branch **`main`**, Ordner **`/ (root)`**, **Save**.
   Nach ca. 1 Minute ist die Seite live unter:
   `https://<DEIN-NAME>.github.io/ki-news-daily/`

> **Warum `main` / root und nicht `/docs`?**
> Das Projekt besteht nur aus wenigen Dateien und hat keinen Build-Schritt. Root ist am einfachsten – `add-day.mjs` schreibt direkt in die `data.json` im Wurzelverzeichnis, es muss nichts kopiert oder gebaut werden. `/docs` lohnt sich erst, wenn du Quellcode und veröffentlichte Seite trennen willst; das ist hier unnötig.

---

## (b) Personal Access Token für automatisches Pushen

Damit `git push` (und damit `add-day.mjs`) ohne Passwort-Eingabe funktioniert, legst du einen **fine-grained** Token an, der **nur dieses eine Repo** und **nur Contents: read/write** darf.

1. GitHub → dein Profilbild → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. **Token name:** z. B. `ki-news-push`, **Expiration** nach Wunsch (z. B. 90 Tage).
3. **Resource owner:** dein Account.
4. **Repository access:** *Only select repositories* → dein `ki-news-daily`.
5. **Permissions** → **Repository permissions** → **Contents** auf **Read and write** setzen. (Alles andere auf *No access* lassen.)
6. **Generate token** und den Wert **einmalig kopieren** (`github_pat_…`).

**Token beim ersten Push hinterlegen:** Wenn Git nach Benutzername/Passwort fragt, gib als **Passwort den Token** ein (nicht dein GitHub-Passwort). Windows speichert ihn dann im Credential Manager, danach läuft `git push` automatisch.

Alternativ direkt in die Remote-URL setzen (bequem, aber Token steht dann in der Git-Config):

```bash
git remote set-url origin https://<DEIN-NAME>:github_pat_XXXX@github.com/<DEIN-NAME>/ki-news-daily.git
```

---

## (c) Neue Tages-Ausgabe hinzufügen mit `add-day.mjs`

Du brauchst **Node.js** (v18+). Kein `npm install` nötig – das Skript nutzt nur Node-Bordmittel.

1. Kopiere `neuer-tag.beispiel.json`, z. B. nach `tag.json`, und trage deine News ein
   (Datum im Format `YYYY-MM-DD`, jedes Item mit `topic`, `title`, `summary`, `source`, `url`).
2. Skript aufrufen:

   ```bash
   node add-day.mjs tag.json
   ```

   Das Skript:
   - fügt den Tag **vorne** in `data.json` ein (gleiches Datum wird **ersetzt**, nicht dupliziert),
   - sortiert alles neueste-zuerst,
   - führt `git add data.json && git commit -m "news: <datum>" && git push` aus.

   Nur lokal speichern, ohne Push:

   ```bash
   node add-day.mjs tag.json --no-push
   ```

Nach dem Push aktualisiert GitHub Pages die Seite automatisch (ca. 1–2 Min.).

> **Themen exakt schreiben:** `topic` muss einer der vier Namen oben sein (inkl. `&` und Leerzeichen), sonst bekommt die Kachel keine Themenfarbe. Das Skript warnt dich bei Tippfehlern.

---

## Lokal ansehen

Wegen `fetch` auf `data.json` brauchst du einen kleinen lokalen Server (Doppelklick auf `index.html` reicht nicht):

```bash
# eine dieser Varianten
python -m http.server 8000
# oder
npx serve .
```

Dann `http://localhost:8000` öffnen.
