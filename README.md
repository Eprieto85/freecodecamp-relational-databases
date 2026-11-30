# freeCodeCamp Relational Databases — Edisson Prieto

Scripts and SQL from the freeCodeCamp **Relational Databases (v9)** certification: Bash, PostgreSQL, Git and five certification projects.

> **🟡 In progress — started December 2026**

**Related repositories:** [freecodecamp-responsive-web-design](https://github.com/Eprieto85/freecodecamp-responsive-web-design) · [freecodecamp-javascript](https://github.com/Eprieto85/freecodecamp-javascript) · [freecodecamp-front-end-libraries](https://github.com/Eprieto85/freecodecamp-front-end-libraries) · [freecodecamp-python](https://github.com/Eprieto85/freecodecamp-python)

---

## How this repo is organized

Files are separated by language so GitHub shows the real breakdown of the work:

| Folder | Language | Content |
|---|---|---|
| `01-bash-scripting/` | Shell | The five programs from the *Bash Scripting* workshop |
| `projects/celestial-bodies/` | SQL | `universe.sql`: schema and data for the `universe` database |
| `projects/world-cup/` | Shell + SQL | `insert_data.sh`, `queries.sh`, schema and `games.csv` |
| `projects/salon/` | Shell + SQL | `salon.sh` and its schema |
| `projects/periodic-table/` | Shell + SQL | `fix_database.sql` and `element.sh` |
| `projects/number-guessing-game/` | Shell + SQL | `number_guess.sh` and its schema |

---

## Certification projects

| # | Project | Concepts | Status |
|---|---------|----------|--------|
| 1 | [Celestial Bodies Database](projects/celestial-bodies/) | Tables, primary and foreign keys, data types | 🟡 In progress |
| 2 | [World Cup Database](projects/world-cup/) | CSV import with Bash, joins, aggregate queries | 🟡 In progress |
| 3 | [Salon Appointment Scheduler](projects/salon/) | Interactive Bash menu with PostgreSQL | 🟡 In progress |
| 4 | [Periodic Table Database](projects/periodic-table/) | Fixing a database, Git workflow, `element.sh` | 🟡 In progress |
| 5 | [Number Guessing Game](projects/number-guessing-game/) | Bash game, stored scores, Git commits | 🟡 In progress |

| Item | Status |
|------|--------|
| Certification exam | ⬜ Pending |

---

## How this repo was built

I am working through the curriculum on freeCodeCamp. The scripts and SQL here were drafted with Claude (Anthropic's AI assistant) while I study, and I check each one against the platform's tests in its virtual machine before marking a project as done. Until a project shows ✅ it is a draft: the Bash logic was exercised with a stand-in for `psql`, but the SQL has not yet been validated on the platform's PostgreSQL.

---

## Run locally

Requires PostgreSQL (`psql`) and Bash. Example:

```bash
psql -U postgres < projects/celestial-bodies/universe.sql
```

---

## Author

**Edisson Prieto** — [@Eprieto85](https://github.com/Eprieto85) on GitHub · [@eprieto](https://www.freecodecamp.org/eprieto) on freeCodeCamp
