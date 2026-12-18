# freeCodeCamp Relational Databases — Edisson Prieto

Scripts and SQL from the freeCodeCamp **Relational Databases (v9)** certification: Bash, PostgreSQL, Git and five certification projects.

🌐 **Live demos:** [eprieto85.github.io/freecodecamp-relational-databases](https://eprieto85.github.io/freecodecamp-relational-databases/) · run the SQL on PostgreSQL and try the Bash programs in your browser (EN / ES / FR).

> **✅ Certified — December 17, 2026 (exam score 100%).** [View certification](https://freecodecamp.org/certification/eprieto/relational-databases-v9)

**Related repositories:** [freecodecamp-responsive-web-design](https://github.com/Eprieto85/freecodecamp-responsive-web-design) · [freecodecamp-javascript](https://github.com/Eprieto85/freecodecamp-javascript) · [freecodecamp-front-end-libraries](https://github.com/Eprieto85/freecodecamp-front-end-libraries) · [freecodecamp-python](https://github.com/Eprieto85/freecodecamp-python) · [freecodecamp-backend](https://github.com/Eprieto85/freecodecamp-backend)

---

## Live demos

Each database demo opens on **Code** (the SQL or script with its output). A blinking **✨ Client view** card invites you to switch to a small app with filters, tables and charts for people who do not read code; every figure comes from a real query and the SQL behind it can be opened. The Client view is available for the Student Database (registry and teacher app), Video Game Characters (character select), Celestial Bodies (space explorer), World Cup (tournament center) Salon (booking app that inserts real rows) and Periodic Table (the real table with an `element.sh`-style lookup); and Number Guessing Game (a playable game that saves every match). All five certification projects have one.

SQL runs on real PostgreSQL compiled to WebAssembly ([PGlite](https://pglite.dev)). The Bash programs run in a terminal as JavaScript ports of the same logic; the `.sh` file is shown next to it. Nothing is sent to a server.

### 01 · Bash scripting

| Program | What it does | Demo |
|---|---|---|
| `questionnaire.sh` | Asks three questions with `read` and prints a greeting | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=questionnaire) |
| `countdown.sh` | Counts down from an argument | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=countdown) |
| `bingo.sh` | Draws a bingo number with its letter | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=bingo) |
| `fortune.sh` | Answers yes/no questions | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=fortune) |
| `five.sh` | Master script that runs the four above | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=five) |
| `castle.sh` | ASCII-art castle written in Nano (Learn Nano by Building a Castle) | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=castle) |

### 02 · SQL workshops

| Workshop | File | Demo |
|---|---|---|
| Video Game Characters | `mario_database.sql` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=mario-database) |

### 03 · SQL + Bash workshops

| Workshop | File | Demo |
|---|---|---|
| Student Database (Part 1) | `students.sql` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=student-database) |
| Student Database (Part 1) | `insert_data.sh` | [▶ View](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=student-insert) |

| Student Database (Part 2) | `student_info.sh` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=student-info) |

### 04 · Git workshop

| Workshop | File | Demo |
|---|---|---|
| SQL Reference Object | `sql_reference.json` | [▶ Open](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=sql-reference) |

### Certification projects

| Project | File | Demo |
|---|---|---|
| Celestial Bodies | `universe.sql` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=celestial-bodies) |
| World Cup | `worldcup.sql` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=world-cup) |
| World Cup | `queries.sh` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=world-cup-queries) |
| Periodic Table | `periodic_table.sql` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=periodic-table) |
| Salon | `salon.sql` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=salon) |
| Number Guessing Game | `number_guess.sql` | [▶ Run](https://eprieto85.github.io/freecodecamp-relational-databases/viewer.html?d=number-guess) |

`salon.sh`, `element.sh` and `number_guess.sh` are shown as source next to their apps (Client view). The Number Guessing Game dump keeps the test users that freeCodeCamp added while validating (`user_...`).

---

## How this repo is organized

Files are separated by language so GitHub shows the real breakdown of the work:

| Folder | Language | Content |
|---|---|---|
| `01-bash-scripting/` | Shell | The five programs from the *Bash Scripting* workshop and my notes on the *Bash Boilerplate* workshop |
| `02-sql-workshops/` | SQL | `mario_database.sql`: the video game characters workshop (5 tables, 1:1, 1:N and N:M), rebuilt from its final state |
| `03-sql-bash-workshops/` | Shell + SQL | `student-database-part1/`: `insert_data.sh` loads `courses.csv` and `students.csv` into 4 tables; `students.sql` is my `pg_dump` of the result |
| `03-sql-bash-workshops/student-database-part2/` | Shell | `student_info.sh`: 11 report queries on the `students` database (filters, patterns, NULL, aggregates, JOINs) |
| `projects/celestial-bodies/` | SQL | `universe.sql`: my `pg_dump` of the `universe` database (project passed all freeCodeCamp tests) |
| `projects/world-cup/` | Shell + SQL | `insert_data.sh`, `queries.sh`, `worldcup.sql` (my `pg_dump`) and `games.csv` (project passed all freeCodeCamp tests) |
| `projects/salon/` | Shell + SQL | `salon.sh` (interactive menu) and `salon.sql` (my `pg_dump`; project passed all freeCodeCamp tests) |
| `projects/periodic-table/` | Shell + SQL | `element.sh` and `periodic_table.sql` (my `pg_dump` of the fixed database; project passed all freeCodeCamp tests) |
| `projects/number-guessing-game/` | Shell + SQL | `number_guess.sh` (the game) and `number_guess.sql` (my `pg_dump`; project passed all freeCodeCamp tests) |
| root | JavaScript, HTML, CSS | The live-demo site (`index.html`, `viewer.html`, `lib.js`, ...) |

---

## Certification projects

| # | Project | Concepts | Status |
|---|---------|----------|--------|
| 1 | [Celestial Bodies Database](projects/celestial-bodies/) | Tables, primary and foreign keys, data types, `pg_dump` | ✅ Done (Dec 2026) |
| 2 | [World Cup Database](projects/world-cup/) | CSV import with Bash, joins, aggregate queries | ✅ Done (Dec 13, 2026) |
| 3 | [Salon Appointment Scheduler](projects/salon/) | Interactive Bash menu with PostgreSQL | ✅ Done (Dec 13, 2026) |
| 4 | [Periodic Table Database](projects/periodic-table/) | Fixing a database, Git workflow, `element.sh` | ✅ Done (Dec 14, 2026) |
| 5 | [Number Guessing Game](projects/number-guessing-game/) | Bash game, stored scores, Git commits | ✅ Done (Dec 14, 2026) |

| Item | Status |
|------|--------|
| Workshop: Learn Bash by Building a Boilerplate | ✅ Done (Dec 4, 2026) |
| Workshop: Learn Bash Scripting by Building Five Programs | ✅ Done (Dec 8, 2026) |
| Workshop: Build a Database of Video Game Characters | ✅ Done (Dec 6, 2026) |
| Workshop: Learn SQL by Building a Student Database: Part 1 | ✅ Done (Dec 8, 2026) |
| Workshop: Learn SQL by Building a Student Database: Part 2 | ✅ Done (Dec 12, 2026) |
| Workshop: Learn Nano by Building a Castle | ✅ Done (Dec 14, 2026) |
| Workshop: Learn Git by Building an SQL Reference Object | ✅ Done (Dec 15, 2026) |
| Certification exam | ✅ Passed (Dec 17, 2026 · 100%) · [View certification](https://freecodecamp.org/certification/eprieto/relational-databases-v9) |

---

## How this repo was built

I completed this curriculum on freeCodeCamp and earned the Relational Databases certification on December 17, 2026 (exam score 100%). The scripts and SQL were drafted with Claude (Anthropic's AI assistant) while I studied, and I checked each one against the platform's tests in its virtual machine before marking a project as done. Every file in this repo is the final version that passed the freeCodeCamp tests; the SQL of the live demos runs on PostgreSQL (PGlite) in the browser.

---

## Run locally

Requires PostgreSQL (`psql`) and Bash. Example:

```bash
psql -U postgres < projects/celestial-bodies/universe.sql
```

To open the live-demo site locally, serve the folder with any static server (the viewer loads files with `fetch`):

```bash
python -m http.server 8000
```

---

## Author

**Edisson Prieto** — [@Eprieto85](https://github.com/Eprieto85) on GitHub · [@eprieto](https://www.freecodecamp.org/eprieto) on freeCodeCamp
