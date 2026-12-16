/* Loads one demo (?d=<id> from catalog.js).
   - k "term": shows the .sh file and runs a JavaScript port in a terminal.
   - k "sql" : shows the .sql file and runs it on PostgreSQL in the browser (PGlite).
   - k "shq" : runs the queries of queries.sh on a PostgreSQL database loaded with games.csv. */
import * as lib from "./lib.js";

var PGLITE_URL = "https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.2.17/dist/index.js";
var ABORT = { aborted: true };

var params = new URLSearchParams(location.search);
var id = params.get("d") || "";
var editor = document.getElementById("editor");
var output = document.getElementById("output");
var runBtn = document.getElementById("run");
var statusEl = document.getElementById("status");
var argsBox = document.getElementById("args-box");
var argsInput = document.getElementById("args");
var queryBar = document.getElementById("querybar");
var presets = document.getElementById("presets");
var qBox = document.getElementById("q");
var runQBtn = document.getElementById("runq");

var original = "";
var db = null;
var running = false;
var runToken = 0;
var pendingReject = null;

/* Find the catalog entry (only ids from the catalog are accepted). */
var entry = null, mod = null;
window.EP_CATALOG.forEach(function (m) {
  m.items.forEach(function (it) { if (it.id === id && it.k !== "src") { entry = it; mod = m; } });
});

function setStatus(key) { statusEl.setAttribute("data-key", key); statusEl.textContent = EP.t(key); }

function append(text, cls) {
  var span = document.createElement("span");
  if (cls) span.className = cls;
  span.textContent = text;
  output.appendChild(span);
  output.scrollTop = output.scrollHeight;
}

function logLine(text, cls) { append(text + "\n", cls); }

function isSql() { return entry && entry.k === "sql"; }
function isTerm() { return entry && entry.k === "term"; }
function isJson() { return entry && entry.k === "json"; }

function updateLabels() {
  document.getElementById("out-title").textContent = EP.t(isTerm() ? "v_terminal" : "v_output");
  runBtn.textContent = EP.t(isTerm() && running ? "v_stop" : "v_run");
}

function showMeta() {
  if (!entry) return;
  document.getElementById("ex-title").textContent = entry.f;
  document.getElementById("ex-desc").textContent = mod.title[EP.lang] + " · " + entry.d[EP.lang];
  document.getElementById("hint").textContent = EP.t("v_hint_" + entry.k + (entry.schema ? "_db" : ""));
  updateLabels();
}

/* ---------- Terminal (Bash ports) ---------- */
function termIO(token) {
  function alive() { if (token !== runToken) throw ABORT; }
  return {
    out: function (t, cls) { alive(); logLine(t, cls); },
    sleep: function (ms) {
      return new Promise(function (res, rej) {
        setTimeout(function () { if (token === runToken) res(); else rej(ABORT); }, ms);
      });
    },
    read: function () {
      alive();
      return new Promise(function (res, rej) {
        var inp = document.createElement("input");
        inp.className = "tin";
        inp.type = "text";
        inp.spellcheck = false;
        output.appendChild(inp);
        inp.focus();
        pendingReject = rej;
        inp.addEventListener("keydown", function (e) {
          if (e.key !== "Enter") return;
          var span = document.createElement("span");
          span.className = "inp";
          span.textContent = inp.value + "\n";
          inp.replaceWith(span);
          pendingReject = null;
          res(inp.value);
        });
      });
    }
  };
}

async function runTerm() {
  var demo = window.EP_DEMOS[entry.id];
  var arg = argsInput.value.trim();
  runToken++;
  var tok = runToken;
  output.innerHTML = "";
  append("$ " + demo.cmd(arg) + "\n", "prompt");
  running = true;
  updateLabels();
  setStatus("v_running");
  try {
    await demo.run(termIO(tok), arg);
  } catch (e) {
    if (e !== ABORT) logLine(String(e && e.message ? e.message : e), "err");
  }
  if (tok === runToken) {
    running = false;
    updateLabels();
    setStatus("v_done");
  }
}

function stopTerm() {
  runToken++;
  if (pendingReject) { pendingReject(ABORT); pendingReject = null; }
  var tin = output.querySelector("input.tin");
  if (tin) tin.remove();
  logLine(EP.t("v_aborted"), "note");
  running = false;
  updateLabels();
  setStatus("v_done");
}

/* ---------- PostgreSQL (PGlite) ---------- */
var dbPromise = null;
async function getDb() {
  if (db) return db;
  if (!dbPromise) {
    dbPromise = (async function () {
      setStatus("v_loading");
      var mod2 = await import(PGLITE_URL);
      var d0 = new mod2.PGlite();
      await d0.query("SELECT 1");
      db = d0;
      return d0;
    })();
  }
  return dbPromise;
}

async function freshDb() {
  var d = await getDb();
  await d.exec("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  return d;
}

async function fetchText(path) {
  var r = await fetch(path);
  if (!r.ok) throw new Error(path + " (" + r.status + ")");
  return r.text();
}

function quiet() { /* swallow log output */ }

async function loadWorldCupData(d) {
  var csv = await fetchText("projects/world-cup/games.csv");
  var w = lib.worldCupSql(csv);
  await lib.runScript(d, w.sql, quiet);
  return w;
}

async function runSql() {
  runQBtn.disabled = true;
  runBtn.disabled = true;
  setStatus("v_loading");
  output.innerHTML = "";
  try {
    var d = await freshDb();
    setStatus("v_running");
    var ok = await lib.runScript(d, editor.value, logLine);
    if (ok && entry.setup === "worldcup") {
      var w = await loadWorldCupData(d);
      logLine("\n" + EP.t("v_loaded").replace("{g}", w.games).replace("{t}", w.teams), "note");
    }
  } catch (e) {
    logLine("ERROR: " + (e && e.message ? e.message : e), "err");
  }
  runBtn.disabled = false;
  runQBtn.disabled = false;
  setStatus("v_done");
}

async function runQueriesSh() {
  runBtn.disabled = true;
  setStatus("v_loading");
  output.innerHTML = "";
  try {
    var d = await freshDb();
    setStatus("v_running");
    if (entry.schema) {
      /* the script reads a database that a .sql dump rebuilds (e.g. students.sql) */
      await lib.runScript(d, lib.stripPsql(await fetchText(entry.schema)), quiet);
    } else {
      var schema = await fetchText("projects/world-cup/worldcup_schema.sql");
      await lib.runScript(d, lib.stripPsql(schema), quiet);
      await loadWorldCupData(d);
    }
    var pairs = lib.parseQueriesSh(editor.value);
    for (var i = 0; i < pairs.length; i++) {
      logLine("\n" + pairs[i].title);
      try {
        var r = await d.query(pairs[i].sql, [], { rowMode: "array" });
        logLine(lib.formatTuples(r.rows));
      } catch (e) {
        logLine("ERROR: " + (e && e.message ? e.message : e), "err");
      }
    }
  } catch (e2) {
    logLine("ERROR: " + (e2 && e2.message ? e2.message : e2), "err");
  }
  runBtn.disabled = false;
  setStatus("v_done");
}

async function runQuery() {
  if (!db) return;
  var sql = qBox.value.trim();
  if (!sql) return;
  logLine("\nsql> " + sql, "prompt");
  runQBtn.disabled = true;
  await lib.runScript(db, sql, logLine);
  runQBtn.disabled = false;
}

/* ---------- Page wiring ---------- */
if (!entry) {
  document.getElementById("ex-title").textContent = "404";
  document.getElementById("ex-desc").textContent = EP.t("v_notfound");
  runBtn.disabled = true;
} else {
  document.getElementById("ex-file").textContent = entry.f;
  document.getElementById("gh").href = "https://github.com/Eprieto85/freecodecamp-relational-databases/blob/main/" + mod.dir + "/" + entry.f;
  showMeta();

  if (isTerm() || isJson()) {
    editor.readOnly = true;
    if (isTerm() && entry.args !== undefined) { argsBox.classList.remove("hidden"); argsInput.value = entry.args; }
  }
  if (isJson()) { runBtn.classList.add("hidden"); }
  if (isSql()) {
    queryBar.classList.remove("hidden");
    (entry.q || []).forEach(function (sql, i) {
      var o = document.createElement("option");
      o.value = sql;
      o.textContent = sql.length > 90 ? sql.slice(0, 87) + "…" : sql;
      presets.appendChild(o);
      if (i === 0) qBox.value = sql;
    });
    var first = document.createElement("option");
    first.value = "";
    first.textContent = EP.t("v_preset");
    presets.insertBefore(first, presets.firstChild);
    presets.selectedIndex = 1;
    presets.addEventListener("change", function () { if (presets.value) qBox.value = presets.value; });
  }

  fetchText(mod.dir + "/" + entry.f)
    .then(function (txt) {
      original = isSql() ? lib.stripPsql(txt) : txt;
      editor.value = original;
      if (isJson()) {
        logLine(EP.t("v_hint_json"), "note");
        setStatus("v_ready");
      } else if (isTerm()) {
        runBtn.disabled = false;
        setStatus("v_ready");
      } else if (isSql()) {
        runSql();
      } else {
        runQueriesSh();
      }
    })
    .catch(function () { editor.value = EP.t("v_notfound"); });

  runBtn.addEventListener("click", function () {
    if (isTerm()) { if (running) stopTerm(); else runTerm(); }
    else if (isSql()) runSql();
    else runQueriesSh();
  });
  runQBtn.addEventListener("click", runQuery);
  qBox.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); runQuery(); }
  });

  if (isTerm()) setStatus("v_ready");
  else setStatus("v_loading");
}

/* ---------- Client view (visual app on the same database) ---------- */
var cvHandle = null, cvStarted = false;

async function startClientView() {
  cvStarted = true;
  var cv = await import("./clientview.js?v=20261215a");
  var host = document.getElementById("clientview");
  try {
    var ctx = { lang: function () { return EP.lang; } };
    if (isJson()) {
      ctx.data = JSON.parse(await fetchText(mod.dir + "/" + entry.f));
    } else {
      ctx.createDb = async function () {
        await getDb(); /* start the second engine only after the first one is ready (avoids a start-up race) */
        var m = await import(PGLITE_URL);
        var d2 = new m.PGlite();
        await d2.query("SELECT 1");
        return d2;
      };
      ctx.loadInto = async function (d2) {
        var txt = await fetchText(entry.schema || (mod.dir + "/" + entry.f));
        await lib.runScript(d2, lib.stripPsql(txt), quiet);
      };
    }
    cvHandle = await cv.mountView(entry.view, host, ctx);
  } catch (e) {
    host.textContent = "ERROR: " + (e && e.message ? e.message : e);
  }
}

function showTab(which) {
  var client = which === "client";
  document.getElementById("codeview").classList.toggle("hidden", client);
  document.getElementById("clientview").classList.toggle("hidden", !client);
  document.getElementById("tab-code").classList.toggle("on", !client);
  document.getElementById("tab-client").classList.toggle("on", client);
  if (client && !cvStarted) startClientView();
}

if (entry && entry.view) {
  document.getElementById("vtabs").classList.remove("hidden");
  document.getElementById("tab-code").addEventListener("click", function () { showTab("code"); });
  document.getElementById("tab-client").addEventListener("click", function () { showTab("client"); });
  /* the code opens first; the blinking Client view card invites the click. ?v=client opens the app directly (gallery button, README) */
  showTab(params.get("v") === "client" ? "client" : "code");
}

document.getElementById("reset").addEventListener("click", function () { editor.value = original; });
document.getElementById("clear").addEventListener("click", function () { output.innerHTML = ""; });

editor.addEventListener("keydown", function (e) {
  if (e.key === "Tab" && !editor.readOnly) {
    e.preventDefault();
    var s = editor.selectionStart, end = editor.selectionEnd;
    editor.value = editor.value.slice(0, s) + "  " + editor.value.slice(end);
    editor.selectionStart = editor.selectionEnd = s + 2;
  }
});

window.addEventListener("ep-lang", function () {
  showMeta();
  var key = statusEl.getAttribute("data-key");
  if (key) statusEl.textContent = EP.t(key);
  if (presets.options.length) presets.options[0].textContent = EP.t("v_preset");
  if (cvHandle && cvHandle.rerender) cvHandle.rerender();
});
