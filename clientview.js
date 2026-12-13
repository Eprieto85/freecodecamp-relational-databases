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

/* Entry point used by viewer.js. ctx = { createDb(), loadSql(), lang() } */
export async function mountView(name, root, ctx) {
  var build = VIEWS[name];
  if (!build) return null;
  root.textContent = TXT[ctx.lang()].loading;
  var db = await ctx.createDb();
  await ctx.loadInto(db);
  return build(root, db, ctx.lang);
}

export var VIEW_LANGS = LANGS;
