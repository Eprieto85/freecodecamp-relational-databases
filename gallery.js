/* Renders the demo gallery from window.EP_CATALOG. */
(function () {
  var REPO = "https://github.com/Eprieto85/freecodecamp-relational-databases/blob/main/";
  var state = { filter: "all", q: "" };
  var KIND = { term: "Bash", sql: "SQL", shq: "Bash + SQL", src: "" };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function renderStats() {
    var live = 0, ws = 0, pr = 0;
    window.EP_CATALOG.forEach(function (m) {
      m.items.forEach(function (it) {
        if (it.k !== "src") live++;
        if (it.t === "w") ws++; else pr++;
      });
    });
    var box = document.getElementById("stats");
    box.innerHTML = "";
    [[live, "stat_live"], [window.EP_CATALOG.length, "stat_mod"], [ws, "stat_ws"], [5, "stat_pr"]].forEach(function (s) {
      box.appendChild(el("div", "stat", "<b>" + s[0] + "</b><span>" + esc(EP.t(s[1])) + "</span>"));
    });
  }

  function matches(m, it) {
    if (state.filter !== "all" && it.t !== state.filter) return false;
    if (!state.q) return true;
    var hay = (it.n + " " + it.f + " " + it.d[EP.lang] + " " + m.title[EP.lang]).toLowerCase();
    return hay.indexOf(state.q) > -1;
  }

  function render() {
    renderStats();
    var root = document.getElementById("gallery");
    root.innerHTML = "";
    var shown = 0;

    window.EP_CATALOG.forEach(function (m) {
      var items = m.items.filter(function (it) { return matches(m, it); });
      if (!items.length) return;
      shown += items.length;

      var head = el("div", "module");
      head.appendChild(el("h2", "", esc(m.title[EP.lang])));
      head.appendChild(el("small", "", esc(m.dir)));
      root.appendChild(head);

      var grid = el("div", "grid");
      items.forEach(function (it) {
        var card = el("article", "card");
        var tags = el("div", "tags");
        tags.appendChild(el("span", "tag " + it.t, esc(EP.t(it.t === "w" ? "ws" : "pr"))));
        if (KIND[it.k]) tags.appendChild(el("span", "tag k", esc(KIND[it.k])));
        if (it.draft) tags.appendChild(el("span", "tag draft", esc(EP.t("draft"))));
        if (it.view) tags.appendChild(el("span", "tag cv", "✨ " + esc(EP.t("cv_tag"))));
        card.appendChild(tags);
        card.appendChild(el("h3", "", esc(it.f)));
        card.appendChild(el("p", "", esc(it.d[EP.lang])));
        if (it.k === "src") card.appendChild(el("span", "soon", esc(EP.t("soon"))));

        var actions = el("div", "actions");
        if (it.k !== "src") {
          var run = el("a", "btn run", esc(EP.t("run")));
          run.href = "viewer.html?d=" + encodeURIComponent(it.id) + (it.view ? "&v=code" : "");
          actions.appendChild(run);
        }
        if (it.view) {
          var cvb = el("a", "btn cvbtn", esc(EP.t("cv_btn")));
          cvb.href = "viewer.html?d=" + encodeURIComponent(it.id) + "&v=client";
          actions.appendChild(cvb);
        }
        var src = el("a", "btn ghost", esc(EP.t("code")));
        src.href = REPO + m.dir + "/" + it.f;
        src.target = "_blank";
        src.rel = "noopener";
        actions.appendChild(src);
        card.appendChild(actions);
        grid.appendChild(card);
      });
      root.appendChild(grid);
    });

    if (!shown) root.appendChild(el("p", "empty", esc(EP.t("empty"))));
  }

  document.getElementById("search").addEventListener("input", function (e) {
    state.q = e.target.value.trim().toLowerCase();
    render();
  });

  document.querySelectorAll(".chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      state.filter = chip.getAttribute("data-filter");
      document.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("active", c === chip); });
      render();
    });
  });

  window.addEventListener("ep-lang", render);
  render();
})();
