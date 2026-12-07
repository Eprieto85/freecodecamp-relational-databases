/* Pure helpers for the SQL demos (no DOM). Used by viewer.js and by the tests. */

/* Remove lines that only make sense in psql / a full server (database and owner statements, \c, pg_dump session
   settings) so a script or a pg_dump file runs inside the in-browser database. */
var DUMP_SETTINGS = /^\s*SET\s+(statement_timeout|lock_timeout|idle_in_transaction_session_timeout|client_encoding|standard_conforming_strings|check_function_bodies|xmloption|client_min_messages|row_security|default_tablespace|default_table_access_method)\b/i;

export function stripPsql(sql) {
  return sql
    .split(/\r?\n/)
    .filter(function (l) {
      return !/^\s*(CREATE|DROP|ALTER)\s+DATABASE\b/i.test(l) &&
        !/^\s*ALTER\s+.*\sOWNER\s+TO\b/i.test(l) &&
        !DUMP_SETTINGS.test(l) &&
        !/^\s*SELECT\s+pg_catalog\.set_config\b/i.test(l) &&
        !/^\s*\\/.test(l);
    })
    .join("\n");
}

/* Split a SQL script into statements. Quote-aware, ignores -- comments. */
export function splitStatements(sql) {
  var out = [], cur = "", q = null;
  for (var i = 0; i < sql.length; i++) {
    var ch = sql[i];
    if (q) {
      cur += ch;
      if (ch === q) {
        if (sql[i + 1] === q) { cur += sql[++i]; } else { q = null; }
      }
      continue;
    }
    if (ch === "'" || ch === '"') { q = ch; cur += ch; continue; }
    if (ch === "-" && sql[i + 1] === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      cur += "\n";
      continue;
    }
    if (ch === ";") { if (cur.trim()) out.push(cur.trim()); cur = ""; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function cell(v) {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) {
    var iso = v.toISOString();
    return iso.slice(11) === "00:00:00.000Z" ? iso.slice(0, 10) : iso.replace("T", " ").replace(/\.000Z$/, "");
  }
  return String(v);
}

/* psql-style aligned table. rows is an array of arrays. */
export function formatTable(fields, rows) {
  var names = fields.map(function (f) { return f.name; });
  var data = rows.map(function (r) { return r.map(cell); });
  var isNum = names.map(function (n, c) {
    return data.length > 0 && data.every(function (r) { return r[c] === "" || /^-?\d+(\.\d+)?$/.test(r[c]); });
  });
  var w = names.map(function (n, c) {
    return Math.max.apply(null, [n.length].concat(data.map(function (r) { return r[c].length; })));
  });
  function center(s, c) {
    var t = w[c] - s.length, l = Math.floor(t / 2);
    return " ".repeat(l) + s + " ".repeat(t - l);
  }
  var head = names.map(function (n, c) { return " " + center(n, c) + " "; }).join("|");
  var sep = w.map(function (x) { return "-".repeat(x + 2); }).join("+");
  var body = data.map(function (r) {
    return r.map(function (s, c) {
      return " " + (isNum[c] ? s.padStart(w[c]) : s.padEnd(w[c])) + " ";
    }).join("|").replace(/\s+$/, "");
  });
  return [head, sep].concat(body, ["(" + data.length + " row" + (data.length === 1 ? "" : "s") + ")"]).join("\n");
}

/* Command tag like psql prints for statements that return no rows. */
export function commandTag(stmt, res) {
  var w = stmt.trim().split(/\s+/);
  var a = w[0].toUpperCase();
  var n = (res && res.affectedRows) || 0;
  if (a === "INSERT") return "INSERT 0 " + n;
  if (a === "UPDATE" || a === "DELETE") return a + " " + n;
  if (a === "CREATE" || a === "ALTER" || a === "DROP") {
    var b = (w[1] || "").toUpperCase();
    if (b === "UNIQUE") b = "INDEX";
    return a + " " + b;
  }
  return a;
}

/* Run every statement of a script on db, reporting through log(text, cssClass). Returns true if no error. */
export async function runScript(db, sql, log) {
  var stmts = splitStatements(sql);
  for (var i = 0; i < stmts.length; i++) {
    try {
      var r = await db.query(stmts[i], [], { rowMode: "array" });
      if (r.fields && r.fields.length) log(formatTable(r.fields, r.rows) + "\n");
      else log(commandTag(stmts[i], r));
    } catch (e) {
      log("ERROR: " + (e && e.message ? e.message : e), "err");
      return false;
    }
  }
  return true;
}

/* Build the INSERTs that load games.csv into teams and games (same data insert_data.sh loads). */
export function worldCupSql(csv) {
  var rows = csv.trim().split(/\r?\n/).slice(1).map(function (l) { return l.split(","); });
  function q(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }
  var teams = [];
  rows.forEach(function (r) {
    [r[2], r[3]].forEach(function (t) { if (teams.indexOf(t) === -1) teams.push(t); });
  });
  function id(t) { return "(SELECT team_id FROM teams WHERE name=" + q(t) + ")"; }
  var sql = "INSERT INTO teams(name) VALUES " + teams.map(function (t) { return "(" + q(t) + ")"; }).join(", ") + ";\n" +
    "INSERT INTO games(year, round, winner_id, opponent_id, winner_goals, opponent_goals) VALUES\n" +
    rows.map(function (r) {
      return "(" + Number(r[0]) + ", " + q(r[1]) + ", " + id(r[2]) + ", " + id(r[3]) + ", " + Number(r[4]) + ", " + Number(r[5]) + ")";
    }).join(",\n") + ";";
  return { sql: sql, games: rows.length, teams: teams.length };
}

/* Read queries.sh and return [{title, sql}] for each  echo -e "\nTitle"  +  echo "$($PSQL "SQL")"  pair. */
export function parseQueriesSh(src) {
  var out = [], title = null;
  src.split(/\r?\n/).forEach(function (l) {
    var m = l.match(/^\s*echo -e "\\n(.*)"\s*$/);
    if (m) { title = m[1]; return; }
    m = l.match(/^\s*echo "\$\(\$PSQL "(.*)"\)"\s*$/);
    if (m && title !== null) { out.push({ title: title, sql: m[1] }); title = null; }
  });
  return out;
}

/* Same output format as psql --no-align --tuples-only. */
export function formatTuples(rows) {
  return rows.map(function (r) { return r.map(function (v) { return v === null || v === undefined ? "" : String(v); }).join("|"); }).join("\n");
}
