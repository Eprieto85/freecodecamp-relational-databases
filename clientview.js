/* "Client view": a small app on top of the same PostgreSQL database, for people who do not read code.
   Every number, list and chart comes from a real SQL query; the query behind each block can be opened.
   To add a view for another database, add a function to VIEWS and set  view: "<name>"  in catalog.js. */

var LANGS = ["en", "es", "fr"];

var TXT = {
  en: {
    title: "Student Registry", sub: "Registration and control · Teacher view",
    tab_reg: "Registry", tab_teach: "Teacher",
    k_students: "Students", k_majors: "Majors", k_gpa: "Average GPA", k_nomajor: "Without a major",
    chart: "Students per major", chart_note: "Bar = number of students · figure = average GPA",
    f_major: "Major", f_all: "All majors", f_none: "No major yet",
    f_gpa: "Minimum GPA", f_any: "Any", f_search: "Search a name", f_honor: "Honor roll only (GPA 3.5+)",
    th_student: "Student", th_major: "Major", th_gpa: "GPA", th_status: "Status",
    st_honor: "Honor roll", st_ok: "Good standing", st_risk: "Needs support", st_nodata: "No GPA yet",
    nomajor: "No major", nogpa: "–",
    shown: "{n} of {t} students shown", empty: "No student matches these filters.",
    sql: "See the SQL behind this", reset: "Clear filters",
    t_pick: "Choose a group", t_pick_hint: "Pick a major to see its class list and courses.",
    t_class: "Class list", t_courses: "Courses of this major", t_stats: "Group summary",
    t_count: "Students", t_avg: "Average GPA", t_best: "Highest GPA", t_low: "Lowest GPA",
    t_risk: "Students who need support (GPA below 2.5)", t_none: "None. Great!",
    loading: "Loading the database…", err: "Could not load the data."
  },
  es: {
    title: "Registro de estudiantes", sub: "Registro y control · Vista del docente",
    tab_reg: "Registro", tab_teach: "Docente",
    k_students: "Estudiantes", k_majors: "Carreras", k_gpa: "Promedio (GPA)", k_nomajor: "Sin carrera",
    chart: "Estudiantes por carrera", chart_note: "Barra = número de estudiantes · cifra = promedio de GPA",
    f_major: "Carrera", f_all: "Todas las carreras", f_none: "Sin carrera aún",
    f_gpa: "GPA mínimo", f_any: "Cualquiera", f_search: "Buscar un nombre", f_honor: "Solo cuadro de honor (GPA 3.5+)",
    th_student: "Estudiante", th_major: "Carrera", th_gpa: "GPA", th_status: "Estado",
    st_honor: "Cuadro de honor", st_ok: "Buen estado", st_risk: "Necesita apoyo", st_nodata: "Sin GPA aún",
    nomajor: "Sin carrera", nogpa: "–",
    shown: "{n} de {t} estudiantes", empty: "Ningún estudiante coincide con estos filtros.",
    sql: "Ver el SQL detrás de esto", reset: "Quitar filtros",
    t_pick: "Elige un grupo", t_pick_hint: "Elige una carrera para ver su lista de clase y sus cursos.",
    t_class: "Lista de clase", t_courses: "Cursos de esta carrera", t_stats: "Resumen del grupo",
    t_count: "Estudiantes", t_avg: "GPA promedio", t_best: "GPA más alto", t_low: "GPA más bajo",
    t_risk: "Estudiantes que necesitan apoyo (GPA menor a 2.5)", t_none: "Ninguno. ¡Muy bien!",
    loading: "Cargando la base de datos…", err: "No se pudieron cargar los datos."
  },
  fr: {
    title: "Registre des étudiants", sub: "Inscription et contrôle · Vue enseignant",
    tab_reg: "Registre", tab_teach: "Enseignant",
    k_students: "Étudiants", k_majors: "Filières", k_gpa: "Moyenne (GPA)", k_nomajor: "Sans filière",
    chart: "Étudiants par filière", chart_note: "Barre = nombre d'étudiants · chiffre = GPA moyen",
    f_major: "Filière", f_all: "Toutes les filières", f_none: "Pas encore de filière",
    f_gpa: "GPA minimum", f_any: "Peu importe", f_search: "Chercher un nom", f_honor: "Tableau d'honneur seulement (GPA 3,5+)",
    th_student: "Étudiant", th_major: "Filière", th_gpa: "GPA", th_status: "Statut",
    st_honor: "Tableau d'honneur", st_ok: "Bonne situation", st_risk: "Besoin de soutien", st_nodata: "Pas encore de GPA",
    nomajor: "Sans filière", nogpa: "–",
    shown: "{n} sur {t} étudiants affichés", empty: "Aucun étudiant ne correspond à ces filtres.",
    sql: "Voir le SQL derrière ceci", reset: "Effacer les filtres",
    t_pick: "Choisissez un groupe", t_pick_hint: "Choisissez une filière pour voir sa liste de classe et ses cours.",
    t_class: "Liste de classe", t_courses: "Cours de cette filière", t_stats: "Résumé du groupe",
    t_count: "Étudiants", t_avg: "GPA moyen", t_best: "GPA le plus haut", t_low: "GPA le plus bas",
    t_risk: "Étudiants ayant besoin de soutien (GPA inférieur à 2,5)", t_none: "Aucun. Bravo !",
    loading: "Chargement de la base de données…", err: "Impossible de charger les données."
  }
};

function h(tag, attrs, kids) {
  var el = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    if (k === "class") el.className = attrs[k];
    else if (k === "text") el.textContent = attrs[k];
    else el.setAttribute(k, attrs[k]);
  });
  (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
  return el;
}

function lit(s) { return "'" + String(s).replace(/'/g, "''") + "'"; }
function num(v) { return v === null || v === undefined ? null : Number(v); }
function hue(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 360; return n; }

async function rows(db, sql) {
  var r = await db.query(sql, [], { rowMode: "array" });
  return r.rows;
}

function sqlBlock(label, sql) {
  var pre = h("pre", { class: "cv-sql", text: sql });
  var d = h("details", { class: "cv-details" }, [h("summary", { "data-t": "sql", text: label }), pre]);
  return { el: d, set: function (s) { pre.textContent = s; } };
}

function avatar(first, last) {
  var a = h("span", { class: "cv-av", text: (first[0] || "") + (last[0] || "") });
  a.style.background = "hsl(" + hue(first + last) + " 55% 38%)";
  return a;
}

function statusOf(gpa) {
  if (gpa === null) return ["nodata", "st_nodata"];
  if (gpa >= 3.5) return ["honor", "st_honor"];
  if (gpa < 2.5) return ["risk", "st_risk"];
  return ["ok", "st_ok"];
}

var VIEWS = {};

VIEWS.students = function (root, db, getLang) {
  var state = { tab: "reg", major: "", gpa: 0, q: "", honor: false, sort: "last_name", dir: "ASC", group: "" };
  var majors = [];
  var total = 0;

  function T(k) { return TXT[getLang()][k] || TXT.en[k] || k; }

  var wrap = h("div", { class: "cv" });
  root.innerHTML = "";
  root.appendChild(wrap);

  async function loadBase() {
    majors = (await rows(db, "SELECT major FROM majors ORDER BY major")).map(function (r) { return r[0]; });
    total = Number((await rows(db, "SELECT COUNT(*) FROM students"))[0][0]);
  }

  /* ---------- Registry tab ---------- */
  async function renderRegistry(host) {
    var kpiSql = "SELECT COUNT(*) AS students,\n       (SELECT COUNT(*) FROM majors) AS majors,\n       ROUND(AVG(gpa), 2) AS average_gpa,\n       COUNT(*) FILTER (WHERE major_id IS NULL) AS without_major\nFROM students;";
    var k = (await rows(db, kpiSql))[0];
    var kpis = h("div", { class: "cv-kpis" }, [
      kpi(T("k_students"), k[0], "blue"), kpi(T("k_majors"), k[1], "violet"),
      kpi(T("k_gpa"), Number(k[2]).toFixed(2), "gold"), kpi(T("k_nomajor"), k[3], "green")
    ]);
    var kSql = sqlBlock(T("sql"), kpiSql);

    var chartSql = "SELECT COALESCE(m.major, 'No major') AS major,\n       COUNT(*) AS students,\n       ROUND(AVG(s.gpa), 2) AS average_gpa\nFROM students s\nLEFT JOIN majors m USING(major_id)\nGROUP BY m.major\nORDER BY students DESC, major;";
    var cr = await rows(db, chartSql);
    var max = Math.max.apply(null, cr.map(function (r) { return Number(r[1]); }));
    var chart = h("div", { class: "cv-chart" }, cr.map(function (r) {
      var none = r[0] === "No major";
      var bar = h("span", { class: "cv-bar" + (none ? " none" : "") });
      bar.style.width = Math.max(6, Math.round(Number(r[1]) / max * 100)) + "%";
      bar.appendChild(h("b", { text: String(r[1]) }));
      return h("div", { class: "cv-row" }, [
        h("span", { class: "cv-lab", text: none ? T("nomajor") : r[0] }), h("span", { class: "cv-track" }, [bar]),
        h("span", { class: "cv-avg", text: r[2] === null ? T("nogpa") : Number(r[2]).toFixed(2) })
      ]);
    }));
    var cSql = sqlBlock(T("sql"), chartSql);

    host.appendChild(kpis);
    host.appendChild(kSql.el);
    host.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("chart") }), h("p", { class: "cv-note", text: T("chart_note") }), chart, cSql.el
    ]));

    /* filters */
    var selMajor = h("select", {}, [h("option", { value: "", text: T("f_all") })]);
    majors.forEach(function (m) { selMajor.appendChild(h("option", { value: m, text: m })); });
    selMajor.appendChild(h("option", { value: "__none", text: T("f_none") }));
    selMajor.value = state.major;
    var selGpa = h("select", {}, [h("option", { value: "0", text: T("f_any") })]);
    ["2.0", "2.5", "3.0", "3.5", "3.8"].forEach(function (g) { selGpa.appendChild(h("option", { value: g, text: g + "+" })); });
    selGpa.value = String(state.gpa);
    var search = h("input", { type: "search", placeholder: T("f_search"), value: state.q, autocomplete: "off" });
    var honor = h("input", { type: "checkbox" }); honor.checked = state.honor;
    var clear = h("button", { type: "button", class: "btn ghost", text: T("reset") });

    host.appendChild(h("div", { class: "cv-filters" }, [
      h("label", {}, [h("span", { text: T("f_major") }), selMajor]),
      h("label", {}, [h("span", { text: T("f_gpa") }), selGpa]),
      h("label", { class: "grow" }, [h("span", { text: T("f_search") }), search]),
      h("label", { class: "chk" }, [honor, h("span", { text: T("f_honor") })]),
      clear
    ]));

    var count = h("p", { class: "cv-count" });
    var tableHost = h("div", { class: "cv-tablewrap" });
    var tSql = sqlBlock(T("sql"), "");
    host.appendChild(count); host.appendChild(tableHost); host.appendChild(tSql.el);

    async function refresh() {
      var where = [];
      if (state.major === "__none") where.push("s.major_id IS NULL");
      else if (state.major) where.push("m.major = " + lit(state.major));
      if (state.gpa > 0) where.push("s.gpa >= " + Number(state.gpa));
      if (state.honor) where.push("s.gpa >= 3.5");
      if (state.q.trim()) where.push("(s.first_name || ' ' || s.last_name) ILIKE " + lit("%" + state.q.trim() + "%"));
      var sortMap = { last_name: "s.last_name", major: "m.major", gpa: "s.gpa" };
      var order = (sortMap[state.sort] || "s.last_name") + " " + (state.dir === "DESC" ? "DESC" : "ASC") + (state.sort === "gpa" ? " NULLS LAST" : "") + ", s.last_name";
      var sql = "SELECT s.first_name, s.last_name, m.major, s.gpa\nFROM students s\nLEFT JOIN majors m USING(major_id)" +
        (where.length ? "\nWHERE " + where.join("\n  AND ") : "") + "\nORDER BY " + order + ";";
      var res = await rows(db, sql);
      tSql.set(sql);
      count.textContent = T("shown").replace("{n}", res.length).replace("{t}", total);
      tableHost.innerHTML = "";
      if (!res.length) { tableHost.appendChild(h("p", { class: "cv-empty", text: T("empty") })); return; }
      function th(label, key) {
        var on = state.sort === key;
        var b = h("button", { type: "button", class: "cv-sort" + (on ? " on" : ""), text: label + (on ? (state.dir === "ASC" ? " ▲" : " ▼") : "") });
        b.addEventListener("click", function () {
          if (state.sort === key) state.dir = state.dir === "ASC" ? "DESC" : "ASC"; else { state.sort = key; state.dir = key === "gpa" ? "DESC" : "ASC"; }
          refresh();
        });
        return h("th", {}, [b]);
      }
      var table = h("table", { class: "cv-table" }, [
        h("thead", {}, [h("tr", {}, [th(T("th_student"), "last_name"), th(T("th_major"), "major"), th(T("th_gpa"), "gpa"), h("th", { text: T("th_status") })])]),
        h("tbody", {}, res.map(function (r) {
          var g = num(r[3]), st = statusOf(g);
          var bar = h("span", { class: "cv-gbar" }); if (g !== null) bar.style.width = (g / 4 * 100) + "%";
          return h("tr", {}, [
            h("td", {}, [h("span", { class: "cv-name" }, [avatar(r[0], r[1]), h("span", { text: r[0] + " " + r[1] })])]),
            h("td", {}, [r[2] ? h("span", { class: "cv-badge", text: r[2] }) : h("span", { class: "cv-badge none", text: T("nomajor") })]),
            h("td", {}, [h("span", { class: "cv-gpa" }, [h("span", { class: "cv-gtrack" }, [bar]), h("b", { text: g === null ? T("nogpa") : g.toFixed(1) })])]),
            h("td", {}, [h("span", { class: "cv-st " + st[0], text: T(st[1]) })])
          ]);
        }))
      ]);
      tableHost.appendChild(table);
    }

    selMajor.addEventListener("change", function () { state.major = selMajor.value; refresh(); });
    selGpa.addEventListener("change", function () { state.gpa = Number(selGpa.value); refresh(); });
    search.addEventListener("input", function () { state.q = search.value; refresh(); });
    honor.addEventListener("change", function () { state.honor = honor.checked; refresh(); });
    clear.addEventListener("click", function () {
      state.major = ""; state.gpa = 0; state.q = ""; state.honor = false;
      selMajor.value = ""; selGpa.value = "0"; search.value = ""; honor.checked = false; refresh();
    });
    await refresh();
  }

  function kpi(label, value, color) {
    return h("div", { class: "cv-kpi " + color }, [h("strong", { text: String(value) }), h("span", { text: label })]);
  }

  /* ---------- Teacher tab ---------- */
  async function renderTeacher(host) {
    var pick = h("select", {}, [h("option", { value: "", text: T("t_pick") + "…" })]);
    majors.forEach(function (m) { pick.appendChild(h("option", { value: m, text: m })); });
    pick.value = state.group;
    host.appendChild(h("div", { class: "cv-filters" }, [h("label", { class: "grow" }, [h("span", { text: T("t_pick") }), pick])]));
    var body = h("div", {});
    host.appendChild(body);

    async function show() {
      state.group = pick.value;
      body.innerHTML = "";
      if (!state.group) { body.appendChild(h("p", { class: "cv-empty", text: T("t_pick_hint") })); return; }
      var g = lit(state.group);
      var listSql = "SELECT s.first_name, s.last_name, s.gpa\nFROM students s\nJOIN majors m USING(major_id)\nWHERE m.major = " + g + "\nORDER BY s.last_name, s.first_name;";
      var courseSql = "SELECT c.course\nFROM majors m\nJOIN majors_courses USING(major_id)\nJOIN courses c USING(course_id)\nWHERE m.major = " + g + "\nORDER BY c.course;";
      var statSql = "SELECT COUNT(*), ROUND(AVG(s.gpa), 2), MAX(s.gpa), MIN(s.gpa)\nFROM students s\nJOIN majors m USING(major_id)\nWHERE m.major = " + g + ";";
      var list = await rows(db, listSql), courses = await rows(db, courseSql), st = (await rows(db, statSql))[0];
      var fmt = function (v) { return v === null ? T("nogpa") : Number(v).toFixed(2); };

      body.appendChild(h("div", { class: "cv-kpis" }, [
        kpi(T("t_count"), st[0], "blue"), kpi(T("t_avg"), fmt(st[1]), "gold"),
        kpi(T("t_best"), st[2] === null ? T("nogpa") : Number(st[2]).toFixed(1), "green"), kpi(T("t_low"), st[3] === null ? T("nogpa") : Number(st[3]).toFixed(1), "violet")
      ]));
      body.appendChild(sqlBlock(T("sql"), statSql).el);

      var risk = list.filter(function (r) { return r[2] !== null && Number(r[2]) < 2.5; });
      body.appendChild(h("div", { class: "cv-card" }, [
        h("h3", { text: T("t_risk") }),
        risk.length ? h("div", { class: "cv-chips" }, risk.map(function (r) { return h("span", { class: "cv-chip risk", text: r[0] + " " + r[1] + " · " + Number(r[2]).toFixed(1) }); }))
          : h("p", { class: "cv-note", text: T("t_none") })
      ]));

      body.appendChild(h("div", { class: "cv-card" }, [
        h("h3", { text: T("t_class") }),
        h("div", { class: "cv-cards" }, list.map(function (r) {
          var gp = num(r[2]), s = statusOf(gp);
          return h("div", { class: "cv-person" }, [avatar(r[0], r[1]), h("div", {}, [
            h("strong", { text: r[0] + " " + r[1] }),
            h("span", { class: "cv-st " + s[0], text: (gp === null ? T("nogpa") : gp.toFixed(1)) + " · " + T(s[1]) })
          ])]);
        })),
        sqlBlock(T("sql"), listSql).el
      ]));

      body.appendChild(h("div", { class: "cv-card" }, [
        h("h3", { text: T("t_courses") }),
        h("div", { class: "cv-chips" }, courses.map(function (r) { return h("span", { class: "cv-chip", text: r[0] }); })),
        sqlBlock(T("sql"), courseSql).el
      ]));
    }
    pick.addEventListener("change", show);
    await show();
  }

  /* ---------- Shell ---------- */
  async function render() {
    wrap.innerHTML = "";
    var tabReg = h("button", { type: "button", class: "cv-tab" + (state.tab === "reg" ? " on" : ""), text: T("tab_reg") });
    var tabTeach = h("button", { type: "button", class: "cv-tab" + (state.tab === "teach" ? " on" : ""), text: T("tab_teach") });
    tabReg.addEventListener("click", function () { state.tab = "reg"; render(); });
    tabTeach.addEventListener("click", function () { state.tab = "teach"; render(); });
    wrap.appendChild(h("div", { class: "cv-head" }, [
      h("div", {}, [h("h2", { text: T("title") }), h("p", { text: T("sub") })]),
      h("div", { class: "cv-tabs" }, [tabReg, tabTeach])
    ]));
    var host = h("div", { class: "cv-body" });
    wrap.appendChild(host);
    try {
      if (state.tab === "reg") await renderRegistry(host); else await renderTeacher(host);
    } catch (e) {
      host.appendChild(h("p", { class: "cv-empty", text: T("err") + " " + (e && e.message ? e.message : e) }));
    }
  }

  return loadBase().then(function () { return render(); }).then(function () { return { rerender: render }; });
};

/* ================= Shared helpers for the other views ================= */
function tt(dict, getLang) {
  return function (k) {
    var l = getLang();
    var d = dict[l] || dict.en;
    if (d[k] !== undefined) return d[k];
    if (dict.en[k] !== undefined) return dict.en[k];
    if (TXT[l] && TXT[l][k] !== undefined) return TXT[l][k];
    return TXT.en[k] !== undefined ? TXT.en[k] : k;
  };
}

function kpiBox(label, value, color) {
  return h("div", { class: "cv-kpi " + color }, [h("strong", { text: String(value) }), h("span", { text: label })]);
}

/* horizontal bars: items = [{label, value, extra, cls}] */
function barList(items) {
  var max = Math.max.apply(null, items.map(function (i) { return Number(i.value); }).concat([1]));
  return h("div", { class: "cv-chart" }, items.map(function (i) {
    var bar = h("span", { class: "cv-bar" + (i.cls ? " " + i.cls : "") });
    bar.style.width = Math.max(6, Math.round(Number(i.value) / max * 100)) + "%";
    bar.appendChild(h("b", { text: String(i.value) }));
    return h("div", { class: "cv-row" }, [
      h("span", { class: "cv-lab", text: i.label }), h("span", { class: "cv-track" }, [bar]),
      h("span", { class: "cv-avg", text: i.extra === undefined ? "" : String(i.extra) })
    ]);
  }));
}

function shell(root) {
  var wrap = h("div", { class: "cv" });
  root.innerHTML = "";
  root.appendChild(wrap);
  return wrap;
}

function titleBar(title, sub) {
  return h("div", { class: "cv-head" }, [h("div", {}, [h("h2", { text: title }), h("p", { text: sub })])]);
}

function fmtDate(v) {
  if (!v) return "";
  return v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10);
}

/* ================= View: Video Game Characters ("Character Select") ================= */
var MARIO = {
  en: { title: "Character Select", sub: "Video game characters · profile viewer",
    k_chars: "Characters", k_sounds: "Sounds", k_actions: "Actions", k_home: "Homelands",
    f_home: "Homeland", f_all: "All homelands", f_search: "Search a character", empty: "No character matches.",
    born: "Birthday", height: "Height", weight: "Weight", unknown: "Unknown", cmp: "compared with the tallest character",
    sounds: "Sounds", actions: "Actions it can do", none: "None yet" },
  es: { title: "Selección de personaje", sub: "Personajes de videojuegos · ficha de cada uno",
    k_chars: "Personajes", k_sounds: "Sonidos", k_actions: "Acciones", k_home: "Lugares de origen",
    f_home: "Lugar de origen", f_all: "Todos los lugares", f_search: "Buscar un personaje", empty: "Ningún personaje coincide.",
    born: "Cumpleaños", height: "Estatura", weight: "Peso", unknown: "Desconocido", cmp: "comparado con el personaje más alto",
    sounds: "Sonidos", actions: "Acciones que puede hacer", none: "Ninguno aún" },
  fr: { title: "Sélection du personnage", sub: "Personnages de jeux vidéo · fiche de chacun",
    k_chars: "Personnages", k_sounds: "Sons", k_actions: "Actions", k_home: "Pays d'origine",
    f_home: "Pays d'origine", f_all: "Tous les pays", f_search: "Chercher un personnage", empty: "Aucun personnage ne correspond.",
    born: "Anniversaire", height: "Taille", weight: "Poids", unknown: "Inconnu", cmp: "par rapport au plus grand personnage",
    sounds: "Sons", actions: "Actions possibles", none: "Aucun pour l'instant" }
};
var ACTION_ICON = { run: "🏃", jump: "🦘", duck: "🦆" };

VIEWS.mario = async function (root, db, getLang) {
  var T = tt(MARIO, getLang);
  var state = { home: "", q: "", sel: 1 };
  var wrap = shell(root);
  var listSql = "SELECT c.character_id, c.name, c.homeland, c.favorite_color,\n       m.birthday, m.height_in_cm, m.weight_in_kg\nFROM characters c\nLEFT JOIN more_info m USING(character_id)\nORDER BY c.character_id;";
  var all = await rows(db, listSql);
  var maxH = Math.max.apply(null, all.map(function (r) { return Number(r[5]) || 0; }).concat([1]));

  function colorOf(name) { return String(name || "gray").toLowerCase(); }

  async function render() {
    wrap.innerHTML = "";
    var kpiSql = "SELECT (SELECT COUNT(*) FROM characters) AS characters,\n       (SELECT COUNT(*) FROM sounds) AS sounds,\n       (SELECT COUNT(*) FROM actions) AS actions,\n       (SELECT COUNT(DISTINCT homeland) FROM characters) AS homelands;";
    var k = (await rows(db, kpiSql))[0];
    wrap.appendChild(titleBar(T("title"), T("sub")));
    wrap.appendChild(h("div", { class: "cv-kpis" }, [kpiBox(T("k_chars"), k[0], "blue"), kpiBox(T("k_sounds"), k[1], "violet"), kpiBox(T("k_actions"), k[2], "gold"), kpiBox(T("k_home"), k[3], "green")]));
    wrap.appendChild(sqlBlock(T("sql"), kpiSql).el);

    var homes = [];
    all.forEach(function (r) { if (r[2] && homes.indexOf(r[2]) < 0) homes.push(r[2]); });
    var selHome = h("select", {}, [h("option", { value: "", text: T("f_all") })]);
    homes.forEach(function (x) { selHome.appendChild(h("option", { value: x, text: x })); });
    selHome.value = state.home;
    var search = h("input", { type: "search", placeholder: T("f_search"), value: state.q, autocomplete: "off" });
    wrap.appendChild(h("div", { class: "cv-filters" }, [
      h("label", {}, [h("span", { text: T("f_home") }), selHome]),
      h("label", { class: "grow" }, [h("span", { text: T("f_search") }), search])
    ]));

    var grid = h("div", { class: "cv-grid" });
    var detail = h("div", { class: "cv-card" });
    wrap.appendChild(h("div", { class: "cv-card" }, [grid, sqlBlock(T("sql"), listSql).el]));
    wrap.appendChild(detail);

    function paintGrid() {
      grid.innerHTML = "";
      var list = all.filter(function (r) {
        return (!state.home || r[2] === state.home) && (!state.q.trim() || String(r[1]).toLowerCase().indexOf(state.q.trim().toLowerCase()) > -1);
      });
      if (!list.length) { grid.appendChild(h("p", { class: "cv-empty", text: T("empty") })); return; }
      list.forEach(function (r) {
        var av = h("span", { class: "cv-av big", text: String(r[1])[0] });
        av.style.background = colorOf(r[3]);
        av.style.color = "#0b1020";
        var b = h("button", { type: "button", class: "cv-char" + (Number(r[0]) === state.sel ? " sel" : "") }, [
          av, h("strong", { text: r[1] }), h("span", { text: r[2] || "" })
        ]);
        b.addEventListener("click", function () { state.sel = Number(r[0]); paintGrid(); showDetail(); });
        grid.appendChild(b);
      });
    }

    async function showDetail() {
      detail.innerHTML = "";
      var r = all.filter(function (x) { return Number(x[0]) === state.sel; })[0];
      if (!r) return;
      var id = Number(r[0]);
      var soundSql = "SELECT filename\nFROM sounds\nWHERE character_id = " + id + "\nORDER BY sound_id;";
      var actionSql = "SELECT a.action\nFROM character_actions ca\nJOIN actions a USING(action_id)\nWHERE ca.character_id = " + id + "\nORDER BY a.action_id;";
      var snd = await rows(db, soundSql), act = await rows(db, actionSql);
      var av = h("span", { class: "cv-av huge", text: String(r[1])[0] });
      av.style.background = colorOf(r[3]); av.style.color = "#0b1020";
      var hb = h("span", { class: "cv-gbar" });
      hb.style.width = (r[5] === null ? 0 : Number(r[5]) / maxH * 100) + "%";
      detail.appendChild(h("div", { class: "cv-profile" }, [
        av,
        h("div", {}, [h("h3", { text: r[1] }), h("p", { class: "cv-note", text: (r[2] || "") + " · " + r[3] })])
      ]));
      detail.appendChild(h("div", { class: "cv-facts" }, [
        h("div", {}, [h("span", { text: T("born") }), h("strong", { text: r[4] ? fmtDate(r[4]) : T("unknown") })]),
        h("div", {}, [h("span", { text: T("height") }), h("strong", { text: r[5] === null ? T("unknown") : r[5] + " cm" }), h("span", { class: "cv-gtrack wide" }, [hb]), h("small", { text: T("cmp") })]),
        h("div", {}, [h("span", { text: T("weight") }), h("strong", { text: r[6] === null ? T("unknown") : Number(r[6]).toFixed(1) + " kg" })])
      ]));
      detail.appendChild(h("h4", { class: "cv-sub", text: T("sounds") }));
      detail.appendChild(snd.length ? h("div", { class: "cv-chips" }, snd.map(function (s) { return h("span", { class: "cv-chip", text: "🔊 " + s[0] }); })) : h("p", { class: "cv-note", text: T("none") }));
      detail.appendChild(h("h4", { class: "cv-sub", text: T("actions") }));
      detail.appendChild(act.length ? h("div", { class: "cv-chips" }, act.map(function (a) { return h("span", { class: "cv-chip act", text: (ACTION_ICON[a[0]] || "•") + " " + a[0] }); })) : h("p", { class: "cv-note", text: T("none") }));
      detail.appendChild(sqlBlock(T("sql"), soundSql + "\n\n" + actionSql).el);
    }

    selHome.addEventListener("change", function () { state.home = selHome.value; paintGrid(); });
    search.addEventListener("input", function () { state.q = search.value; paintGrid(); });
    paintGrid();
    await showDetail();
  }

  await render();
  return { rerender: render };
};

/* ================= View: Celestial Bodies ("Space Explorer") ================= */
var UNI = {
  en: { title: "Space Explorer", sub: "Galaxies, stars, planets, moons and comets",
    k_gal: "Galaxies", k_star: "Stars", k_planet: "Planets", k_moon: "Moons", k_comet: "Comets",
    system: "Explore a star system", pick_star: "Star", no_planets: "No planets registered for this star yet.",
    km: "radius", moons: "moons", life: "Life", click: "Click a planet to see its moons.", moons_of: "Moons of",
    types: "Planets by type", types_note: "Bar = number of planets",
    galaxies: "Galaxies", th_gal: "Galaxy", th_type: "Type", th_dist: "Distance from Earth", th_stars: "Stars in the database", home: "Home",
    comets: "Comets", years: "years per orbit", none: "None" },
  es: { title: "Explorador del espacio", sub: "Galaxias, estrellas, planetas, lunas y cometas",
    k_gal: "Galaxias", k_star: "Estrellas", k_planet: "Planetas", k_moon: "Lunas", k_comet: "Cometas",
    system: "Explora un sistema estelar", pick_star: "Estrella", no_planets: "Esta estrella aún no tiene planetas registrados.",
    km: "radio", moons: "lunas", life: "Vida", click: "Haz clic en un planeta para ver sus lunas.", moons_of: "Lunas de",
    types: "Planetas por tipo", types_note: "Barra = número de planetas",
    galaxies: "Galaxias", th_gal: "Galaxia", th_type: "Tipo", th_dist: "Distancia a la Tierra", th_stars: "Estrellas en la base", home: "Hogar",
    comets: "Cometas", years: "años por órbita", none: "Ninguna" },
  fr: { title: "Explorateur de l'espace", sub: "Galaxies, étoiles, planètes, lunes et comètes",
    k_gal: "Galaxies", k_star: "Étoiles", k_planet: "Planètes", k_moon: "Lunes", k_comet: "Comètes",
    system: "Explorez un système stellaire", pick_star: "Étoile", no_planets: "Aucune planète enregistrée pour cette étoile.",
    km: "rayon", moons: "lunes", life: "Vie", click: "Cliquez sur une planète pour voir ses lunes.", moons_of: "Lunes de",
    types: "Planètes par type", types_note: "Barre = nombre de planètes",
    galaxies: "Galaxies", th_gal: "Galaxie", th_type: "Type", th_dist: "Distance de la Terre", th_stars: "Étoiles dans la base", home: "Chez nous",
    comets: "Comètes", years: "ans par orbite", none: "Aucune" }
};
var PLANET_COLOR = { "Terrestrial": "#c08457", "Gas Giant": "#e0b27a", "Ice Giant": "#6ec6e6", "Exoplanet": "#9b8cff", "Super-Earth": "#7fd1a0", "Hypothetical": "#94a3b8" };

VIEWS.universe = async function (root, db, getLang) {
  var T = tt(UNI, getLang);
  var state = { star: 1, planet: null };
  var wrap = shell(root);
  var stars = await rows(db, "SELECT star_id, name FROM star ORDER BY star_id");
  if (stars.length && !stars.some(function (s) { return Number(s[0]) === state.star; })) state.star = Number(stars[0][0]);

  function colorOf(type) { return PLANET_COLOR[type] || "hsl(" + hue(String(type)) + " 55% 60%)"; }

  async function render() {
    wrap.innerHTML = "";
    var kpiSql = "SELECT (SELECT COUNT(*) FROM galaxy) AS galaxies,\n       (SELECT COUNT(*) FROM star) AS stars,\n       (SELECT COUNT(*) FROM planet) AS planets,\n       (SELECT COUNT(*) FROM moon) AS moons,\n       (SELECT COUNT(*) FROM comet) AS comets;";
    var k = (await rows(db, kpiSql))[0];
    wrap.appendChild(titleBar(T("title"), T("sub")));
    wrap.appendChild(h("div", { class: "cv-kpis" }, [
      kpiBox(T("k_gal"), k[0], "violet"), kpiBox(T("k_star"), k[1], "gold"), kpiBox(T("k_planet"), k[2], "blue"),
      kpiBox(T("k_moon"), k[3], "green"), kpiBox(T("k_comet"), k[4], "violet")
    ]));
    wrap.appendChild(sqlBlock(T("sql"), kpiSql).el);

    /* star system explorer */
    var sel = h("select", {}, stars.map(function (s) { return h("option", { value: String(s[0]), text: s[1] }); }));
    sel.value = String(state.star);
    var planetHost = h("div", {});
    var moonHost = h("div", {});
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("system") }),
      h("div", { class: "cv-filters" }, [h("label", { class: "grow" }, [h("span", { text: T("pick_star") }), sel])]),
      planetHost, moonHost
    ]));

    async function showMoons() {
      moonHost.innerHTML = "";
      if (!state.planet) { moonHost.appendChild(h("p", { class: "cv-note", text: T("click") })); return; }
      var moonSql = "SELECT name, diameter_km\nFROM moon\nWHERE planet_id = " + Number(state.planet.id) + "\nORDER BY moon_id;";
      var ms = await rows(db, moonSql);
      moonHost.appendChild(h("h4", { class: "cv-sub", text: T("moons_of") + " " + state.planet.name }));
      moonHost.appendChild(ms.length ? h("div", { class: "cv-chips" }, ms.map(function (m) {
        return h("span", { class: "cv-chip", text: "🌙 " + m[0] + " · " + Number(m[1]).toLocaleString("en-US", { maximumFractionDigits: 1 }) + " km" });
      })) : h("p", { class: "cv-note", text: T("none") }));
      moonHost.appendChild(sqlBlock(T("sql"), moonSql).el);
    }

    async function showPlanets() {
      planetHost.innerHTML = "";
      var sql = "SELECT p.planet_id, p.name, p.planet_type, p.radius_km, p.has_life, COUNT(m.moon_id) AS moons\nFROM planet p\nLEFT JOIN moon m USING(planet_id)\nWHERE p.star_id = " + Number(state.star) + "\nGROUP BY p.planet_id\nORDER BY p.planet_id;";
      var ps = await rows(db, sql);
      if (!ps.length) { planetHost.appendChild(h("p", { class: "cv-empty", text: T("no_planets") })); state.planet = null; await showMoons(); return; }
      var maxR = Math.max.apply(null, ps.map(function (p) { return Number(p[3]) || 0; }).concat([1]));
      if (state.planet && !ps.some(function (p) { return Number(p[0]) === state.planet.id; })) state.planet = null;
      var row = h("div", { class: "cv-planets" }, ps.map(function (p) {
        var size = 30 + Math.round(60 * Math.sqrt((Number(p[3]) || 0) / maxR));
        var orb = h("span", { class: "cv-orb" });
        orb.style.width = size + "px"; orb.style.height = size + "px"; orb.style.background = "radial-gradient(circle at 30% 30%, #fff8, " + colorOf(p[2]) + " 55%)";
        var box = h("span", { class: "cv-orbbox" }, [orb]);
        var b = h("button", { type: "button", class: "cv-planet" + (state.planet && state.planet.id === Number(p[0]) ? " sel" : "") }, [
          box, h("strong", { text: p[1] }), h("span", { class: "cv-badge", text: p[2] }),
          h("small", { text: T("km") + " " + Number(p[3]).toLocaleString("en-US") + " km · " + p[5] + " " + T("moons") + (p[4] ? " · 🌱 " + T("life") : "") })
        ]);
        b.addEventListener("click", function () { state.planet = { id: Number(p[0]), name: p[1] }; showPlanets(); });
        return b;
      }));
      planetHost.appendChild(row);
      planetHost.appendChild(sqlBlock(T("sql"), sql).el);
      await showMoons();
    }
    sel.addEventListener("change", function () { state.star = Number(sel.value); state.planet = null; showPlanets(); });
    await showPlanets();

    /* planet types */
    var typeSql = "SELECT planet_type, COUNT(*) AS planets\nFROM planet\nGROUP BY planet_type\nORDER BY planets DESC, planet_type;";
    var tr = await rows(db, typeSql);
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("types") }), h("p", { class: "cv-note", text: T("types_note") }),
      barList(tr.map(function (r) { return { label: r[0], value: r[1] }; })), sqlBlock(T("sql"), typeSql).el
    ]));

    /* galaxies */
    var galSql = "SELECT g.name, g.galaxy_type, g.distance_from_earth, COUNT(s.star_id) AS stars\nFROM galaxy g\nLEFT JOIN star s USING(galaxy_id)\nGROUP BY g.galaxy_id\nORDER BY g.distance_from_earth;";
    var gr = await rows(db, galSql);
    var gtable = h("table", { class: "cv-table" }, [
      h("thead", {}, [h("tr", {}, [h("th", { text: T("th_gal") }), h("th", { text: T("th_type") }), h("th", { text: T("th_dist") }), h("th", { text: T("th_stars") })])]),
      h("tbody", {}, gr.map(function (r) {
        return h("tr", {}, [
          h("td", { text: r[0] }), h("td", {}, [h("span", { class: "cv-badge", text: r[1] })]),
          h("td", { text: Number(r[2]) === 0 ? "🏠 " + T("home") : Number(r[2]).toLocaleString("en-US") }), h("td", { text: String(r[3]) })
        ]);
      }))
    ]);
    wrap.appendChild(h("div", { class: "cv-card" }, [h("h3", { text: T("galaxies") }), h("div", { class: "cv-tablewrap" }, [gtable]), sqlBlock(T("sql"), galSql).el]));

    /* comets */
    var cometSql = "SELECT name, orbital_period_years\nFROM comet\nORDER BY orbital_period_years;";
    var cr = await rows(db, cometSql);
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("comets") }),
      h("div", { class: "cv-chips" }, cr.map(function (c) { return h("span", { class: "cv-chip", text: "☄️ " + c[0] + " · " + Number(c[1]).toLocaleString("en-US") + " " + T("years") }); })),
      sqlBlock(T("sql"), cometSql).el
    ]));
  }

  await render();
  return { rerender: render };
};

/* ================= View: World Cup ("Tournament Center") ================= */
var WC = {
  en: { title: "Tournament Center", sub: "World Cup results by year",
    year: "Tournament", champion: "Champion", k_games: "Games", k_goals: "Goals", k_avg: "Goals per game", k_teams: "Teams",
    wins: "Wins in", wins_note: "Bar = games won",
    rounds: "Games", finals: "All finals", th_year: "Year", th_champ: "Champion", th_runner: "Runner-up", th_score: "Score", pick: "Click a row to open that year.",
    r_Eighth: "Round of 16", r_Quarter: "Quarter-finals", r_Semi: "Semi-finals", r_Third: "Third place", r_Final: "Final" },
  es: { title: "Centro del torneo", sub: "Resultados de la Copa del Mundo por año",
    year: "Torneo", champion: "Campeón", k_games: "Partidos", k_goals: "Goles", k_avg: "Goles por partido", k_teams: "Equipos",
    wins: "Victorias en", wins_note: "Barra = partidos ganados",
    rounds: "Partidos", finals: "Todas las finales", th_year: "Año", th_champ: "Campeón", th_runner: "Subcampeón", th_score: "Marcador", pick: "Haz clic en una fila para abrir ese año.",
    r_Eighth: "Octavos de final", r_Quarter: "Cuartos de final", r_Semi: "Semifinales", r_Third: "Tercer puesto", r_Final: "Final" },
  fr: { title: "Centre du tournoi", sub: "Résultats de la Coupe du monde par année",
    year: "Tournoi", champion: "Champion", k_games: "Matchs", k_goals: "Buts", k_avg: "Buts par match", k_teams: "Équipes",
    wins: "Victoires en", wins_note: "Barre = matchs gagnés",
    rounds: "Matchs", finals: "Toutes les finales", th_year: "Année", th_champ: "Champion", th_runner: "Finaliste", th_score: "Score", pick: "Cliquez sur une ligne pour ouvrir cette année.",
    r_Eighth: "Huitièmes de finale", r_Quarter: "Quarts de finale", r_Semi: "Demi-finales", r_Third: "Troisième place", r_Final: "Finale" }
};
var ROUND_ORDER = ["Eighth-Final", "Quarter-Final", "Semi-Final", "Third Place", "Final"];
var ROUND_KEY = { "Eighth-Final": "r_Eighth", "Quarter-Final": "r_Quarter", "Semi-Final": "r_Semi", "Third Place": "r_Third", "Final": "r_Final" };

VIEWS.worldcup = async function (root, db, getLang) {
  var T = tt(WC, getLang);
  var wrap = shell(root);
  var years = (await rows(db, "SELECT DISTINCT year FROM games ORDER BY year DESC")).map(function (r) { return Number(r[0]); });
  var state = { year: years[0] };

  async function render() {
    wrap.innerHTML = "";
    wrap.appendChild(titleBar(T("title"), T("sub")));
    var y = Number(state.year);

    var yearBar = h("div", { class: "cv-years" }, years.map(function (yr) {
      var b = h("button", { type: "button", class: "cv-yr" + (yr === y ? " on" : ""), text: String(yr) });
      b.addEventListener("click", function () { state.year = yr; render(); });
      return b;
    }));
    wrap.appendChild(h("div", { class: "cv-filters" }, [h("label", { class: "grow" }, [h("span", { text: T("year") }), yearBar])]));

    var champSql = "SELECT t.name\nFROM games g\nJOIN teams t ON t.team_id = g.winner_id\nWHERE g.year = " + y + " AND g.round = 'Final';";
    var ch = await rows(db, champSql);
    wrap.appendChild(h("div", { class: "cv-champ" }, [
      h("span", { class: "cv-trophy", text: "🏆" }),
      h("div", {}, [h("small", { text: T("champion") + " " + y }), h("strong", { text: ch.length ? ch[0][0] : "–" })])
    ]));

    var kpiSql = "SELECT COUNT(*) AS games,\n       SUM(winner_goals + opponent_goals) AS goals,\n       ROUND(AVG(winner_goals + opponent_goals), 2) AS goals_per_game,\n       (SELECT COUNT(*) FROM (SELECT winner_id FROM games WHERE year = " + y + "\n                              UNION SELECT opponent_id FROM games WHERE year = " + y + ") x) AS teams\nFROM games\nWHERE year = " + y + ";";
    var k = (await rows(db, kpiSql))[0];
    wrap.appendChild(h("div", { class: "cv-kpis" }, [
      kpiBox(T("k_games"), k[0], "blue"), kpiBox(T("k_goals"), k[1], "gold"), kpiBox(T("k_avg"), Number(k[2]).toFixed(2), "green"), kpiBox(T("k_teams"), k[3], "violet")
    ]));
    wrap.appendChild(sqlBlock(T("sql"), kpiSql).el);

    /* games by round */
    var gameSql = "SELECT g.round, w.name AS winner, o.name AS opponent, g.winner_goals, g.opponent_goals\nFROM games g\nJOIN teams w ON w.team_id = g.winner_id\nJOIN teams o ON o.team_id = g.opponent_id\nWHERE g.year = " + y + "\nORDER BY g.game_id;";
    var gr = await rows(db, gameSql);
    var byRound = {};
    gr.forEach(function (r) { (byRound[r[0]] = byRound[r[0]] || []).push(r); });
    var rounds = Object.keys(byRound).sort(function (a, b) { return ROUND_ORDER.indexOf(a) - ROUND_ORDER.indexOf(b); });
    var gamesCard = h("div", { class: "cv-card" }, [h("h3", { text: T("rounds") + " " + y })]);
    rounds.forEach(function (rd) {
      gamesCard.appendChild(h("h4", { class: "cv-sub", text: ROUND_KEY[rd] ? T(ROUND_KEY[rd]) : rd }));
      gamesCard.appendChild(h("div", { class: "cv-scores" }, byRound[rd].map(function (g) {
        return h("div", { class: "cv-score" + (rd === "Final" ? " final" : "") }, [
          h("span", { class: "w", text: g[1] }), h("b", { text: g[3] + " – " + g[4] }), h("span", { class: "o", text: g[2] })
        ]);
      })));
    });
    gamesCard.appendChild(sqlBlock(T("sql"), gameSql).el);
    wrap.appendChild(gamesCard);

    /* wins chart */
    var winSql = "SELECT t.name, COUNT(*) AS wins\nFROM games g\nJOIN teams t ON t.team_id = g.winner_id\nWHERE g.year = " + y + "\nGROUP BY t.name\nORDER BY wins DESC, t.name\nLIMIT 8;";
    var wr = await rows(db, winSql);
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("wins") + " " + y }), h("p", { class: "cv-note", text: T("wins_note") }),
      barList(wr.map(function (r) { return { label: r[0], value: r[1] }; })), sqlBlock(T("sql"), winSql).el
    ]));

    /* all finals */
    var finSql = "SELECT g.year, w.name AS champion, o.name AS runner_up, g.winner_goals, g.opponent_goals\nFROM games g\nJOIN teams w ON w.team_id = g.winner_id\nJOIN teams o ON o.team_id = g.opponent_id\nWHERE g.round = 'Final'\nORDER BY g.year DESC;";
    var fr = await rows(db, finSql);
    var ftable = h("table", { class: "cv-table" }, [
      h("thead", {}, [h("tr", {}, [h("th", { text: T("th_year") }), h("th", { text: T("th_champ") }), h("th", { text: T("th_runner") }), h("th", { text: T("th_score") })])]),
      h("tbody", {}, fr.map(function (r) {
        var tr = h("tr", { class: "clickable" + (Number(r[0]) === y ? " on" : "") }, [
          h("td", { text: String(r[0]) }), h("td", { text: "🏆 " + r[1] }), h("td", { text: r[2] }), h("td", { text: r[3] + " – " + r[4] })
        ]);
        tr.addEventListener("click", function () { state.year = Number(r[0]); render(); });
        return tr;
      }))
    ]);
    wrap.appendChild(h("div", { class: "cv-card" }, [h("h3", { text: T("finals") }), h("p", { class: "cv-note", text: T("pick") }), h("div", { class: "cv-tablewrap" }, [ftable]), sqlBlock(T("sql"), finSql).el]));
  }

  await render();
  return { rerender: render };
};

/* ================= View: Salon Appointment Scheduler ("Salon Booking") ================= */
var SALON = {
  en: { title: "Salon Booking", sub: "Book an appointment · the same steps as salon.sh, as a form",
    k_serv: "Services", k_cust: "Customers", k_appt: "Appointments",
    s1: "1. Choose a service", s2: "2. Phone number", s3: "3. What time?", phone_ph: "555-555-5555", time_ph: "10:30 or 11am",
    known: "Welcome back, {n}!", isnew: "New customer. What is your name?", name_ph: "Your name",
    btn: "Book appointment", need: "Choose a service and fill in every field.",
    done: "I have put you down for a {s} at {t}, {n}.",
    sqlrun: "SQL that just ran",
    agenda: "Appointments", th_time: "Time", th_cust: "Customer", th_phone: "Phone", th_serv: "Service",
    f_all: "All services", empty: "No appointments yet.",
    customers: "Customers", visits: "appointments" },
  es: { title: "Reservas del salón", sub: "Reserva una cita · los mismos pasos de salon.sh, como formulario",
    k_serv: "Servicios", k_cust: "Clientes", k_appt: "Citas",
    s1: "1. Elige un servicio", s2: "2. Número de teléfono", s3: "3. ¿A qué hora?", phone_ph: "555-555-5555", time_ph: "10:30 u 11am",
    known: "¡Bienvenido de nuevo, {n}!", isnew: "Cliente nuevo. ¿Cuál es tu nombre?", name_ph: "Tu nombre",
    btn: "Reservar cita", need: "Elige un servicio y completa todos los campos.",
    done: "Te anoté para un servicio de {s} a las {t}, {n}.",
    sqlrun: "SQL que se acaba de ejecutar",
    agenda: "Citas", th_time: "Hora", th_cust: "Cliente", th_phone: "Teléfono", th_serv: "Servicio",
    f_all: "Todos los servicios", empty: "Aún no hay citas.",
    customers: "Clientes", visits: "citas" },
  fr: { title: "Réservations du salon", sub: "Prenez rendez-vous · les mêmes étapes que salon.sh, sous forme de formulaire",
    k_serv: "Services", k_cust: "Clients", k_appt: "Rendez-vous",
    s1: "1. Choisissez un service", s2: "2. Numéro de téléphone", s3: "3. À quelle heure ?", phone_ph: "555-555-5555", time_ph: "10:30 ou 11am",
    known: "Content de vous revoir, {n} !", isnew: "Nouveau client. Quel est votre nom ?", name_ph: "Votre nom",
    btn: "Réserver", need: "Choisissez un service et remplissez tous les champs.",
    done: "Je vous ai inscrit pour un {s} à {t}, {n}.",
    sqlrun: "SQL qui vient de s'exécuter",
    agenda: "Rendez-vous", th_time: "Heure", th_cust: "Client", th_phone: "Téléphone", th_serv: "Service",
    f_all: "Tous les services", empty: "Aucun rendez-vous pour l'instant.",
    customers: "Clients", visits: "rendez-vous" }
};

VIEWS.salon = async function (root, db, getLang) {
  var T = tt(SALON, getLang);
  var wrap = shell(root);
  var state = { service: null, phone: "", name: "", time: "", filter: "", msg: "", err: "", sql: "", known: null };

  async function render() {
    wrap.innerHTML = "";
    wrap.appendChild(titleBar(T("title"), T("sub")));

    var kpiSql = "SELECT (SELECT COUNT(*) FROM services) AS services,\n       (SELECT COUNT(*) FROM customers) AS customers,\n       (SELECT COUNT(*) FROM appointments) AS appointments;";
    var k = (await rows(db, kpiSql))[0];
    wrap.appendChild(h("div", { class: "cv-kpis" }, [kpiBox(T("k_serv"), k[0], "violet"), kpiBox(T("k_cust"), k[1], "blue"), kpiBox(T("k_appt"), k[2], "gold")]));

    var services = await rows(db, "SELECT service_id, name FROM services ORDER BY service_id");

    /* booking form */
    var chips = h("div", { class: "cv-years" }, services.map(function (s) {
      var b = h("button", { type: "button", class: "cv-yr" + (state.service === Number(s[0]) ? " on" : ""), text: s[0] + ") " + s[1] });
      b.addEventListener("click", function () {
        state.service = Number(s[0]);
        Array.prototype.forEach.call(chips.children, function (c) { c.classList.remove("on"); });
        b.classList.add("on");
      });
      return b;
    }));
    var phone = h("input", { type: "text", placeholder: T("phone_ph"), value: state.phone, autocomplete: "off" });
    var hint = h("p", { class: "cv-note" });
    var nameBox = h("input", { type: "text", placeholder: T("name_ph"), value: state.name, autocomplete: "off" });
    var nameRow = h("label", { class: "cv-fwide" }, [nameBox]);
    var time = h("input", { type: "text", placeholder: T("time_ph"), value: state.time, autocomplete: "off" });
    var btn = h("button", { type: "button", class: "btn run", text: T("btn") });
    var msg = h("div", { class: "cv-confirm" + (state.msg ? "" : " hidden"), text: state.msg });
    var err = h("p", { class: "cv-error" + (state.err ? "" : " hidden"), text: state.err });

    async function checkPhone() {
      state.phone = phone.value;
      var p = phone.value.trim();
      if (!p) { state.known = null; hint.textContent = ""; nameRow.classList.add("hidden"); return; }
      var r = await rows(db, "SELECT name FROM customers WHERE phone = " + lit(p));
      state.known = r.length ? r[0][0] : null;
      hint.textContent = state.known ? "👋 " + T("known").replace("{n}", state.known) : T("isnew");
      nameRow.classList.toggle("hidden", !!state.known);
    }
    phone.addEventListener("input", checkPhone);
    nameBox.addEventListener("input", function () { state.name = nameBox.value; });
    time.addEventListener("input", function () { state.time = time.value; });

    btn.addEventListener("click", async function () {
      var p = phone.value.trim(), t = time.value.trim(), n = (state.known || nameBox.value).trim();
      var svc = services.filter(function (s) { return Number(s[0]) === state.service; })[0];
      if (!svc || !p || !t || !n) { state.err = T("need"); state.msg = ""; render(); return; }
      var stmts = [];
      if (!state.known) stmts.push("INSERT INTO customers(phone, name)\nVALUES(" + lit(p) + ", " + lit(n) + ");");
      stmts.push("INSERT INTO appointments(customer_id, service_id, time)\nVALUES ((SELECT customer_id FROM customers WHERE phone = " + lit(p) + "),\n        " + Number(svc[0]) + ", " + lit(t) + ");");
      try {
        for (var i = 0; i < stmts.length; i++) await db.query(stmts[i]);
        state.msg = T("done").replace("{s}", svc[1]).replace("{t}", t).replace("{n}", n);
        state.err = ""; state.sql = stmts.join("\n\n");
        state.service = null; state.phone = ""; state.name = ""; state.time = ""; state.known = null;
      } catch (e) { state.err = e && e.message ? e.message : String(e); state.msg = ""; }
      render();
    });

    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("s1") }), chips,
      h("h3", { class: "cv-step", text: T("s2") }), h("div", { class: "cv-form" }, [phone]), hint, nameRow,
      h("h3", { class: "cv-step", text: T("s3") }), h("div", { class: "cv-form" }, [time, btn]),
      err, msg,
      state.sql ? sqlBlock(T("sqlrun"), state.sql).el : null
    ]));
    if (state.phone) await checkPhone();

    /* agenda */
    var sel = h("select", {}, [h("option", { value: "", text: T("f_all") })]);
    services.forEach(function (s) { sel.appendChild(h("option", { value: String(s[0]), text: s[1] })); });
    sel.value = state.filter;
    var agendaHost = h("div", {});
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("agenda") }),
      h("div", { class: "cv-filters" }, [h("label", {}, [sel])]),
      agendaHost
    ]));
    async function paintAgenda() {
      state.filter = sel.value;
      var sql = "SELECT a.time, c.name, c.phone, s.name AS service\nFROM appointments a\nJOIN customers c USING(customer_id)\nJOIN services s USING(service_id)" +
        (state.filter ? "\nWHERE s.service_id = " + Number(state.filter) : "") + "\nORDER BY a.appointment_id DESC;";
      var ar = await rows(db, sql);
      agendaHost.innerHTML = "";
      if (!ar.length) { agendaHost.appendChild(h("p", { class: "cv-empty", text: T("empty") })); return; }
      agendaHost.appendChild(h("div", { class: "cv-tablewrap" }, [h("table", { class: "cv-table" }, [
        h("thead", {}, [h("tr", {}, [h("th", { text: T("th_time") }), h("th", { text: T("th_cust") }), h("th", { text: T("th_phone") }), h("th", { text: T("th_serv") })])]),
        h("tbody", {}, ar.map(function (r) {
          return h("tr", {}, [
            h("td", {}, [h("b", { text: r[0] })]),
            h("td", {}, [h("span", { class: "cv-name" }, [avatar(r[1], ""), h("span", { text: r[1] })])]),
            h("td", { text: r[2] }), h("td", {}, [h("span", { class: "cv-badge", text: r[3] })])
          ]);
        }))
      ])]));
      agendaHost.appendChild(sqlBlock(T("sql"), sql).el);
    }
    sel.addEventListener("change", paintAgenda);
    await paintAgenda();

    /* customers */
    var custSql = "SELECT c.name, c.phone, COUNT(a.appointment_id) AS appointments\nFROM customers c\nLEFT JOIN appointments a USING(customer_id)\nGROUP BY c.customer_id\nORDER BY c.name;";
    var cr = await rows(db, custSql);
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("customers") }),
      h("div", { class: "cv-cards" }, cr.map(function (r) {
        return h("div", { class: "cv-person" }, [avatar(r[0], ""), h("div", {}, [
          h("strong", { text: r[0] }), h("span", { class: "cv-st ok", text: r[1] + " · " + r[2] + " " + T("visits") })
        ])]);
      })),
      sqlBlock(T("sql"), custSql).el
    ]));
  }

  await render();
  return { rerender: render };
};

/* ================= View: Periodic Table ("Periodic Table Explorer") ================= */
var PT = {
  en: { title: "Periodic Table Explorer", sub: "Elements in the database · the same lookup as element.sh",
    k_el: "Elements", k_types: "Types", k_heavy: "Heaviest element",
    look: "Look up an element", ph: "Atomic number, symbol or name (1, H, Hydrogen)", go: "Look up",
    prints: "element.sh prints:", table: "Periodic table", filter_all: "All types",
    mass: "Atomic mass", melt: "Melting point", boil: "Boiling point", state: "At 25 °C it is",
    gas: "a gas", liquid: "a liquid", solid: "a solid", t_metal: "Metal", t_metalloid: "Metalloid", t_nonmetal: "Nonmetal",
    chart: "Elements per type", note: "Colors: blue = metal, green = metalloid, gold = nonmetal" },
  es: { title: "Explorador de la tabla periódica", sub: "Elementos de la base de datos · la misma búsqueda de element.sh",
    k_el: "Elementos", k_types: "Tipos", k_heavy: "Elemento más pesado",
    look: "Busca un elemento", ph: "Número atómico, símbolo o nombre (1, H, Hydrogen)", go: "Buscar",
    prints: "element.sh imprime:", table: "Tabla periódica", filter_all: "Todos los tipos",
    mass: "Masa atómica", melt: "Punto de fusión", boil: "Punto de ebullición", state: "A 25 °C es",
    gas: "un gas", liquid: "un líquido", solid: "un sólido", t_metal: "Metal", t_metalloid: "Metaloide", t_nonmetal: "No metal",
    chart: "Elementos por tipo", note: "Colores: azul = metal, verde = metaloide, dorado = no metal" },
  fr: { title: "Explorateur du tableau périodique", sub: "Éléments de la base de données · la même recherche que element.sh",
    k_el: "Éléments", k_types: "Types", k_heavy: "Élément le plus lourd",
    look: "Chercher un élément", ph: "Numéro atomique, symbole ou nom (1, H, Hydrogen)", go: "Chercher",
    prints: "element.sh affiche :", table: "Tableau périodique", filter_all: "Tous les types",
    mass: "Masse atomique", melt: "Point de fusion", boil: "Point d'ébullition", state: "À 25 °C c'est",
    gas: "un gaz", liquid: "un liquide", solid: "un solide", t_metal: "Métal", t_metalloid: "Métalloïde", t_nonmetal: "Non-métal",
    chart: "Éléments par type", note: "Couleurs : bleu = métal, vert = métalloïde, or = non-métal" }
};
/* [row, column] of each element in the real periodic table (elements 1 to 10 for now) */
var PT_POS = { 1: [1, 1], 2: [1, 18], 3: [2, 1], 4: [2, 2], 5: [2, 13], 6: [2, 14], 7: [2, 15], 8: [2, 16], 9: [2, 17], 10: [2, 18] };
var TYPE_COLOR = { metal: "#60a5fa", metalloid: "#4ade80", nonmetal: "#fbbf24" };

VIEWS.periodic = async function (root, db, getLang) {
  var T = tt(PT, getLang);
  var state = { sel: 1, type: "", q: "", terminal: null };
  var wrap = shell(root);
  var listSql = "SELECT e.atomic_number, e.symbol, e.name, t.type, p.atomic_mass,\n       p.melting_point_celsius, p.boiling_point_celsius\nFROM elements e\nJOIN properties p USING(atomic_number)\nJOIN types t USING(type_id)\nORDER BY e.atomic_number;";
  var all = await rows(db, listSql);

  function byNum(n) { return all.filter(function (r) { return Number(r[0]) === Number(n); })[0]; }
  function typeName(t) { return T("t_" + t); }
  function sentence(r) {
    return "The element with atomic number " + r[0] + " is " + r[2] + " (" + r[1] + "). It's a " + r[3] + ", with a mass of " + r[4] +
      " amu. " + r[2] + " has a melting point of " + r[5] + " celsius and a boiling point of " + r[6] + " celsius.";
  }
  function pct(v) { return Math.max(0, Math.min(100, (Number(v) + 273) / 4400 * 100)); }

  async function render() {
    wrap.innerHTML = "";
    wrap.appendChild(titleBar(T("title"), T("sub")));

    var typeSql = "SELECT t.type, COUNT(*) AS elements\nFROM types t\nJOIN properties p USING(type_id)\nGROUP BY t.type\nORDER BY elements DESC, t.type;";
    var tr = await rows(db, typeSql);
    var heavy = all.slice().sort(function (a, b) { return Number(b[4]) - Number(a[4]); })[0];
    wrap.appendChild(h("div", { class: "cv-kpis" }, [
      kpiBox(T("k_el"), all.length, "blue"), kpiBox(T("k_types"), tr.length, "green"), kpiBox(T("k_heavy"), heavy ? heavy[2] : "–", "gold")
    ]));

    /* lookup (same logic as element.sh) */
    var input = h("input", { type: "text", placeholder: T("ph"), value: state.q, autocomplete: "off" });
    var go = h("button", { type: "button", class: "btn run", text: T("go") });
    var term = h("pre", { class: "cv-term" + (state.terminal ? "" : " hidden") });
    if (state.terminal) term.textContent = state.terminal;
    async function lookup() {
      var arg = input.value.trim();
      state.q = input.value;
      var out;
      if (!arg) out = "Please provide an element as an argument.";
      else {
        var cond = /^[0-9]+$/.test(arg) ? "e.atomic_number = " + Number(arg) : "e.symbol = " + lit(arg) + " OR e.name = " + lit(arg);
        var r = await rows(db, "SELECT e.atomic_number, e.name, e.symbol, t.type, p.atomic_mass, p.melting_point_celsius, p.boiling_point_celsius\nFROM elements e JOIN properties p USING(atomic_number) JOIN types t USING(type_id)\nWHERE " + cond + ";");
        if (!r.length) out = "I could not find that element in the database.";
        else {
          var x = r[0];
          out = sentence([x[0], x[2], x[1], x[3], x[4], x[5], x[6]]);
          state.sel = Number(x[0]);
        }
      }
      state.terminal = "$ ./element.sh" + (arg ? " " + arg : "") + "\n" + out;
      render();
    }
    go.addEventListener("click", lookup);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") lookup(); });
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("look") }), h("div", { class: "cv-form" }, [input, go]),
      h("p", { class: "cv-note", text: T("prints") }), term
    ]));

    /* type filter */
    var chips = [h("button", { type: "button", class: "cv-yr" + (state.type === "" ? " on" : ""), text: T("filter_all") })];
    chips[0].addEventListener("click", function () { state.type = ""; render(); });
    tr.forEach(function (t) {
      var b = h("button", { type: "button", class: "cv-yr" + (state.type === t[0] ? " on" : ""), text: typeName(t[0]) + " (" + t[1] + ")" });
      b.addEventListener("click", function () { state.type = t[0]; render(); });
      chips.push(b);
    });

    /* the table itself */
    var grid = h("div", { class: "cv-ptable" }, all.map(function (r) {
      var pos = PT_POS[Number(r[0])];
      var tile = h("button", { type: "button", class: "cv-el" + (Number(r[0]) === state.sel ? " sel" : "") + (state.type && state.type !== r[3] ? " dim" : "") }, [
        h("small", { text: String(r[0]) }), h("strong", { text: r[1] }), h("span", { text: r[2] })
      ]);
      tile.style.borderTopColor = TYPE_COLOR[r[3]] || "#94a3b8";
      if (pos) { tile.style.gridRow = String(pos[0]); tile.style.gridColumn = String(pos[1]); }
      tile.addEventListener("click", function () { state.sel = Number(r[0]); render(); });
      return tile;
    }));
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("table") }), h("div", { class: "cv-years" }, chips), h("p", { class: "cv-note", text: T("note") }),
      h("div", { class: "cv-scroll" }, [grid]), sqlBlock(T("sql"), listSql).el
    ]));

    /* selected element */
    var r = byNum(state.sel);
    if (r) {
      var melt = Number(r[5]), boil = Number(r[6]);
      var stateKey = boil < 25 ? "gas" : (melt > 25 ? "solid" : "liquid");
      function bar(label, val) {
        var b = h("span", { class: "cv-gbar" }); b.style.width = pct(val) + "%";
        return h("div", {}, [h("span", { text: label }), h("strong", { text: val + " °C" }), h("span", { class: "cv-gtrack wide" }, [b])]);
      }
      var big = h("span", { class: "cv-el big" }, [h("small", { text: String(r[0]) }), h("strong", { text: r[1] })]);
      big.style.borderTopColor = TYPE_COLOR[r[3]] || "#94a3b8";
      wrap.appendChild(h("div", { class: "cv-card" }, [
        h("div", { class: "cv-profile" }, [big, h("div", {}, [
          h("h3", { text: r[2] }),
          h("p", { class: "cv-note", text: typeName(r[3]) + " · " + T("state") + " " + T(stateKey) })
        ])]),
        h("div", { class: "cv-facts" }, [
          h("div", {}, [h("span", { text: T("mass") }), h("strong", { text: r[4] + " amu" })]),
          bar(T("melt"), r[5]), bar(T("boil"), r[6])
        ])
      ]));
    }

    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("chart") }),
      barList(tr.map(function (t) { return { label: typeName(t[0]), value: t[1] }; })), sqlBlock(T("sql"), typeSql).el
    ]));
  }

  await render();
  return { rerender: render };
};

/* ================= View: Number Guessing Game ("Play and keep score") ================= */
var NG = {
  en: { title: "Number Guessing Game", sub: "Play the same game as number_guess.sh · every game is saved in the real tables",
    k_players: "Players", k_games: "Games played", k_best: "Best game (guesses)", k_avg: "Average guesses",
    rules: "The secret number is between 1 and 1000. Usernames can have up to 22 characters. You can also type something that is not a number.",
    user_ph: "Enter your username", guess_ph: "Your guess", play: "Play", send: "Send", auto: "Let the computer play", again: "New game",
    board: "Leaderboard (best game)", th_player: "Player", th_games: "Games", th_best: "Best game",
    recent: "Recent games", th_secret: "Secret number", th_guesses: "Guesses", sqlrun: "SQL run by the game" },
  es: { title: "Juego de adivinar números", sub: "Juega el mismo juego de number_guess.sh · cada partida se guarda en las tablas reales",
    k_players: "Jugadores", k_games: "Partidas jugadas", k_best: "Mejor partida (intentos)", k_avg: "Intentos promedio",
    rules: "El número secreto está entre 1 y 1000. Los nombres pueden tener hasta 22 caracteres. También puedes escribir algo que no sea un número.",
    user_ph: "Escribe tu nombre de usuario", guess_ph: "Tu intento", play: "Jugar", send: "Enviar", auto: "Que juegue el computador", again: "Nueva partida",
    board: "Tabla de posiciones (mejor partida)", th_player: "Jugador", th_games: "Partidas", th_best: "Mejor partida",
    recent: "Partidas recientes", th_secret: "Número secreto", th_guesses: "Intentos", sqlrun: "SQL que ejecutó el juego" },
  fr: { title: "Jeu de devinettes", sub: "Jouez au même jeu que number_guess.sh · chaque partie est enregistrée dans les vraies tables",
    k_players: "Joueurs", k_games: "Parties jouées", k_best: "Meilleure partie (essais)", k_avg: "Essais en moyenne",
    rules: "Le nombre secret est entre 1 et 1000. Les noms peuvent avoir jusqu'à 22 caractères. Vous pouvez aussi saisir autre chose qu'un nombre.",
    user_ph: "Entrez votre nom d'utilisateur", guess_ph: "Votre essai", play: "Jouer", send: "Envoyer", auto: "Laisser l'ordinateur jouer", again: "Nouvelle partie",
    board: "Classement (meilleure partie)", th_player: "Joueur", th_games: "Parties", th_best: "Meilleure partie",
    recent: "Parties récentes", th_secret: "Nombre secret", th_guesses: "Essais", sqlrun: "SQL exécuté par le jeu" }
};

VIEWS.numguess = async function (root, db, getLang) {
  var T = tt(NG, getLang);
  var wrap = shell(root);
  var state = { phase: "user", user: null, secret: 1, tries: 0, lines: [], sql: [], busy: false };

  function out(t) { state.lines.push(t); }
  function newGame() {
    state.phase = "user"; state.user = null; state.tries = 0; state.sql = [];
    state.secret = Math.floor(Math.random() * 1000) + 1;
    state.lines = ["Enter your username:"];
  }
  newGame();

  /* the same steps as number_guess.sh */
  async function submit(raw) {
    var v = String(raw).trim();
    if (!v) return;
    state.lines.push("> " + v);
    if (state.phase === "user") {
      var name = v.slice(0, 22);
      var q = await rows(db, "SELECT user_id FROM users WHERE username = " + lit(name));
      if (!q.length) {
        out("Welcome, " + name + "! It looks like this is your first time here.");
        var ins = "INSERT INTO users(username) VALUES(" + lit(name) + ");";
        await db.query(ins); state.sql.push(ins);
        q = await rows(db, "SELECT user_id FROM users WHERE username = " + lit(name));
      } else {
        var id0 = Number(q[0][0]);
        var gp = (await rows(db, "SELECT COUNT(*) FROM games WHERE user_id = " + id0))[0][0];
        var bg = (await rows(db, "SELECT MIN(guesses) FROM games WHERE user_id = " + id0))[0][0];
        out("Welcome back, " + name + "! You have played " + gp + " games, and your best game took " + (bg === null ? "" : bg) + " guesses.");
      }
      state.user = { id: Number(q[0][0]), name: name };
      out("Guess the secret number between 1 and 1000:");
      state.phase = "guess";
    } else if (state.phase === "guess") {
      state.tries++;
      if (!/^[0-9]+$/.test(v)) out("That is not an integer, guess again:");
      else {
        var n = Number(v);
        if (n === state.secret) {
          var g = "INSERT INTO games(user_id, guesses, secret_number) VALUES(" + state.user.id + ", " + state.tries + ", " + state.secret + ");";
          await db.query(g); state.sql.push(g);
          out("You guessed it in " + state.tries + " tries. The secret number was " + state.secret + ". Nice job!");
          state.phase = "done";
        } else if (n > state.secret) out("It's lower than that, guess again:");
        else out("It's higher than that, guess again:");
      }
    }
  }

  async function autoPlay() {
    state.busy = true;
    var lo = 1, hi = 1000;
    while (state.phase === "guess") {
      var mid = Math.floor((lo + hi) / 2);
      await submit(String(mid));
      var last = state.lines[state.lines.length - 1];
      if (/lower/.test(last)) hi = mid - 1; else if (/higher/.test(last)) lo = mid + 1;
      await render();
      await new Promise(function (r) { setTimeout(r, 220); });
    }
    state.busy = false;
    await render();
  }

  async function render() {
    wrap.innerHTML = "";
    wrap.appendChild(titleBar(T("title"), T("sub")));

    var kpiSql = "SELECT (SELECT COUNT(*) FROM users) AS players,\n       (SELECT COUNT(*) FROM games) AS games,\n       (SELECT MIN(guesses) FROM games) AS best_game,\n       (SELECT ROUND(AVG(guesses), 1) FROM games) AS average_guesses;";
    var k = (await rows(db, kpiSql))[0];
    wrap.appendChild(h("div", { class: "cv-kpis" }, [
      kpiBox(T("k_players"), k[0], "blue"), kpiBox(T("k_games"), k[1], "violet"),
      kpiBox(T("k_best"), k[2] === null ? "–" : k[2], "green"), kpiBox(T("k_avg"), k[3] === null ? "–" : k[3], "gold")
    ]));
    wrap.appendChild(sqlBlock(T("sql"), kpiSql).el);

    /* the game */
    var term = h("pre", { class: "cv-term cv-game", text: state.lines.join("\n") });
    var input = h("input", { type: "text", autocomplete: "off", spellcheck: "false", placeholder: state.phase === "user" ? T("user_ph") : T("guess_ph") });
    if (state.phase === "user") input.setAttribute("maxlength", "22");
    var send = h("button", { type: "button", class: "btn run", text: state.phase === "user" ? T("play") : T("send") });
    async function go() {
      if (state.busy) return;
      var val = input.value; input.value = "";
      state.busy = true;
      try { await submit(val); } catch (e) { out("ERROR: " + (e && e.message ? e.message : e)); }
      state.busy = false;
      await render();
    }
    send.addEventListener("click", go);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    var controls;
    if (state.phase === "done") {
      var again = h("button", { type: "button", class: "btn run", text: T("again") });
      again.addEventListener("click", function () { newGame(); render(); });
      controls = h("div", { class: "cv-form" }, [again]);
    } else {
      var kids = [input, send];
      if (state.phase === "guess") {
        var auto = h("button", { type: "button", class: "btn ghost", text: "🤖 " + T("auto") });
        auto.addEventListener("click", function () { if (!state.busy) autoPlay(); });
        kids.push(auto);
      }
      controls = h("div", { class: "cv-form" }, kids);
      if (state.busy) { input.disabled = true; send.disabled = true; }
    }
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("p", { class: "cv-note", text: T("rules") }), term, controls,
      state.sql.length ? sqlBlock(T("sqlrun"), state.sql.join("\n")).el : null
    ]));
    setTimeout(function () { term.scrollTop = term.scrollHeight; if (!state.busy && state.phase !== "done") input.focus(); }, 0);

    /* leaderboard */
    var boardSql = "SELECT u.username, COUNT(g.game_id) AS games, MIN(g.guesses) AS best_game\nFROM users u\nLEFT JOIN games g USING(user_id)\nGROUP BY u.user_id\nORDER BY best_game NULLS LAST, u.username;";
    var br = await rows(db, boardSql);
    var medals = ["🥇", "🥈", "🥉"];
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("board") }),
      h("div", { class: "cv-tablewrap" }, [h("table", { class: "cv-table" }, [
        h("thead", {}, [h("tr", {}, [h("th", { text: "#" }), h("th", { text: T("th_player") }), h("th", { text: T("th_games") }), h("th", { text: T("th_best") })])]),
        h("tbody", {}, br.map(function (r, i) {
          return h("tr", {}, [
            h("td", { text: medals[i] || String(i + 1) }),
            h("td", {}, [h("span", { class: "cv-name" }, [avatar(String(r[0]), ""), h("span", { text: r[0] })])]),
            h("td", { text: String(r[1]) }), h("td", {}, [h("b", { text: r[2] === null ? "–" : String(r[2]) })])
          ]);
        }))
      ])]),
      sqlBlock(T("sql"), boardSql).el
    ]));

    /* recent games */
    var recentSql = "SELECT u.username, g.guesses, g.secret_number\nFROM games g\nJOIN users u USING(user_id)\nORDER BY g.game_id DESC\nLIMIT 6;";
    var rr = await rows(db, recentSql);
    wrap.appendChild(h("div", { class: "cv-card" }, [
      h("h3", { text: T("recent") }),
      h("div", { class: "cv-tablewrap" }, [h("table", { class: "cv-table" }, [
        h("thead", {}, [h("tr", {}, [h("th", { text: T("th_player") }), h("th", { text: T("th_guesses") }), h("th", { text: T("th_secret") })])]),
        h("tbody", {}, rr.map(function (r) { return h("tr", {}, [h("td", { text: r[0] }), h("td", { text: String(r[1]) }), h("td", { text: String(r[2]) })]); }))
      ])]),
      sqlBlock(T("sql"), recentSql).el
    ]));
  }

  await render();
  return { rerender: render };
};

/* SQL reference object: no database, just the JSON cheat sheet built with Git.
   Signature (root, data, getLang) where data is the parsed sql_reference.json. */
VIEWS.sqlref = function (root, data, getLang) {
  var state = { q: "" };

  var CAT = {
    en: { database: "Database", table: "Table", row: "Row", column: "Column" },
    es: { database: "Base de datos", table: "Tabla", row: "Fila", column: "Columna" },
    fr: { database: "Base de données", table: "Table", row: "Ligne", column: "Colonne" }
  };
  var CMD = {
    en: { create: "Create", drop: "Drop", rename: "Rename", insert: "Insert", update: "Update", "delete": "Delete", add: "Add", primary_key: "Primary key", foreign_key: "Foreign key", unique: "Unique" },
    es: { create: "Crear", drop: "Eliminar", rename: "Renombrar", insert: "Insertar", update: "Actualizar", "delete": "Borrar", add: "Agregar", primary_key: "Clave primaria", foreign_key: "Clave foránea", unique: "Único" },
    fr: { create: "Créer", drop: "Supprimer", rename: "Renommer", insert: "Insérer", update: "Mettre à jour", "delete": "Supprimer", add: "Ajouter", primary_key: "Clé primaire", foreign_key: "Clé étrangère", unique: "Unique" }
  };
  var UI = {
    en: { title: "SQL Cheat Sheet", sub: "Common SQL commands, built with Git commit by commit.", search: "Search a command or keyword…", total: "{n} commands", copy: "Copy", copied: "Copied!", empty: "No command matches your search." },
    es: { title: "Chuleta de SQL", sub: "Comandos SQL comunes, construidos con Git commit a commit.", search: "Busca un comando o palabra clave…", total: "{n} comandos", copy: "Copiar", copied: "¡Copiado!", empty: "Ningún comando coincide con tu búsqueda." },
    fr: { title: "Aide-mémoire SQL", sub: "Commandes SQL courantes, construites avec Git commit par commit.", search: "Cherchez une commande ou un mot-clé…", total: "{n} commandes", copy: "Copier", copied: "Copié !", empty: "Aucune commande ne correspond à votre recherche." }
  };
  function L() { return getLang(); }
  function catName(k) { return (CAT[L()] || CAT.en)[k] || k; }
  function cmdName(k) { return (CMD[L()] || CMD.en)[k] || k.replace(/_/g, " "); }
  function U(k) { return (UI[L()] || UI.en)[k] || k; }

  var resultsEl, searchInput;

  function matches(cat, key, sql) {
    var q = state.q.trim().toLowerCase();
    if (!q) return true;
    return sql.toLowerCase().indexOf(q) >= 0 || cmdName(key).toLowerCase().indexOf(q) >= 0 || catName(cat).toLowerCase().indexOf(q) >= 0;
  }

  function doCopy(sql, btn) {
    try { if (navigator.clipboard) navigator.clipboard.writeText(sql); } catch (e) { /* ignore */ }
    var old = btn.textContent;
    btn.textContent = U("copied");
    btn.classList.add("ok");
    setTimeout(function () { btn.textContent = old; btn.classList.remove("ok"); }, 1200);
  }

  function paint() {
    resultsEl.innerHTML = "";
    var any = false;
    Object.keys(data).forEach(function (cat) {
      var keys = Object.keys(data[cat]).filter(function (k) { return matches(cat, k, data[cat][k]); });
      if (!keys.length) return;
      any = true;
      var card = h("div", { class: "cv-card" }, [
        h("h3", {}, [document.createTextNode(catName(cat) + " "), h("span", { class: "cv-badge", text: String(Object.keys(data[cat]).length) })])
      ]);
      var grid = h("div", { class: "cv-ref" });
      keys.forEach(function (k) {
        var sql = data[cat][k];
        var copyBtn = h("button", { class: "cv-copybtn", type: "button", text: U("copy") });
        copyBtn.addEventListener("click", function () { doCopy(sql, copyBtn); });
        grid.appendChild(h("div", { class: "cv-refrow" }, [
          h("div", { class: "cv-reftop" }, [h("span", { class: "cv-refname", text: cmdName(k) }), copyBtn]),
          h("code", { class: "cv-refsql", text: sql })
        ]));
      });
      card.appendChild(grid);
      resultsEl.appendChild(card);
    });
    if (!any) resultsEl.appendChild(h("p", { class: "cv-empty", text: U("empty") }));
  }

  function render() {
    var total = 0;
    Object.keys(data).forEach(function (c) { total += Object.keys(data[c]).length; });
    root.innerHTML = "";
    var wrap = h("div", { class: "cv" });
    searchInput = h("input", { class: "cv-search", type: "text", placeholder: U("search") });
    searchInput.value = state.q;
    searchInput.addEventListener("input", function () { state.q = searchInput.value; paint(); });
    wrap.appendChild(h("div", { class: "cv-head" }, [
      h("div", {}, [h("h2", { class: "cv-title", text: U("title") }), h("p", { class: "cv-sub", text: U("sub") })]),
      h("span", { class: "cv-kpi-mini", text: U("total").replace("{n}", String(total)) })
    ]));
    wrap.appendChild(searchInput);
    resultsEl = h("div", {});
    wrap.appendChild(resultsEl);
    root.appendChild(wrap);
    paint();
  }

  render();
  return { rerender: render };
};

/* Entry point used by viewer.js. ctx = { createDb(), loadSql(), lang() } */
export async function mountView(name, root, ctx) {
  var build = VIEWS[name];
  if (!build) return null;
  if (name === "sqlref") return build(root, ctx.data, ctx.lang); /* no database: ctx.data is the parsed JSON */
  root.textContent = TXT[ctx.lang()].loading;
  var db = await ctx.createDb();
  await ctx.loadInto(db);
  return build(root, db, ctx.lang);
}

export var VIEW_LANGS = LANGS;
