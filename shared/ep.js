/* Shared language switcher (EN / ES / FR).
   Each page defines window.EP_PAGE_T = { en: {...}, es: {...}, fr: {...} } BEFORE loading this file.
   - Static text:   <span data-i18n="key"></span>   (and data-i18n-placeholder="key" for inputs)
   - JS:            EP.t("key"), EP.lang, and the "ep-lang" event on window when the language changes
*/
(function () {
  var LANGS = ["en", "es", "fr"];

  var COMMON = {
    en: {
      badge: "freeCodeCamp · Relational Databases",
      sig_built: "Built by",
      sig_role: "Developer in training · Bash, SQL and Git",
      sig_all: "All projects"
    },
    es: {
      badge: "freeCodeCamp · Bases de datos relacionales",
      sig_built: "Creado por",
      sig_role: "Desarrollador en formación · Bash, SQL y Git",
      sig_all: "Todos los proyectos"
    },
    fr: {
      badge: "freeCodeCamp · Bases de données relationnelles",
      sig_built: "Créé par",
      sig_role: "Développeur en formation · Bash, SQL et Git",
      sig_all: "Tous les projets"
    }
  };

  var PAGE = window.EP_PAGE_T || { en: {}, es: {}, fr: {} };
  var lang = "en";

  try {
    var saved = localStorage.getItem("ep-lang");
    if (LANGS.indexOf(saved) > -1) lang = saved;
  } catch (e) { /* storage may be unavailable */ }

  function t(key) {
    var v = PAGE[lang] && PAGE[lang][key];
    if (v === undefined) v = COMMON[lang][key];
    if (v === undefined) v = (PAGE.en && PAGE.en[key]) || COMMON.en[key];
    return v === undefined ? key : v;
  }

  function apply() {
    document.documentElement.lang = lang;

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].innerHTML = t(nodes[i].getAttribute("data-i18n"));
    }

    var inputs = document.querySelectorAll("[data-i18n-placeholder]");
    for (var j = 0; j < inputs.length; j++) {
      inputs[j].setAttribute("placeholder", t(inputs[j].getAttribute("data-i18n-placeholder")));
    }

    var titleKey = document.body.getAttribute("data-i18n-title");
    if (titleKey) document.title = t(titleKey);

    var buttons = document.querySelectorAll(".ep-lb");
    for (var k = 0; k < buttons.length; k++) {
      buttons[k].classList.toggle("active", buttons[k].getAttribute("data-lang") === lang);
    }
  }

  function setLang(next) {
    if (LANGS.indexOf(next) === -1) return;
    lang = next;
    try { localStorage.setItem("ep-lang", lang); } catch (e) { /* ignore */ }
    apply();
    window.dispatchEvent(new CustomEvent("ep-lang", { detail: lang }));
  }

  window.EP = {
    get lang() { return lang; },
    t: t,
    setLang: setLang
  };

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".ep-lb");
    if (btn) setLang(btn.getAttribute("data-lang"));
  });

  apply();
})();
