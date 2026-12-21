/* Runs in <head>, before first paint. Works from file:// with no server:
   the theme lives in the URL when browser storage is not shared between files. */
(function () {
  var THEMES = [
    ["written", "As written"],
    ["inertia", "Inertia, Mar 2001"],
    ["on-message", "On Message, 2001"],
    ["now-expensive", "Now Expensive, 2001"],
    ["theft", "Property Is Theft, 2002"],
    ["philology", "Philology, 2003"],
    ["foxtism", "Foxtism, Sep 2003"],
    ["pear", "Pear, 2003–08"],
    ["helvetica", "Helvetica, 2008"]
  ];
  var KEY = "textism-theme", root = document.documentElement;
  // The feed needs the server. A copy on a disk has none, so there each link to the feed leads to
  // the feed of the public site. build.py fills in its address.
  var FEED = "https://textism.org/feed", onDisk = location.protocol === "file:";
  // [start date, era] pairs. build.py fills these in from its own list.
  var ERAS = [["2001-03-01", "inertia"], ["2001-04-01", "on-message"], ["2001-09-01", "now-expensive"], ["2002-01-20", "theft"], ["2003-04-29", "philology"], ["2003-09-15", "foxtism"], ["2003-10-10", "pear"], ["2008-04-01", "helvetica"]];
  var ORDER = ERAS.map(function (e) { return e[1]; });
  var versioned = root.hasAttribute("data-versions");
  // A page of Dean's that had a design of its own is the same under every theme: no menu there
  var plain = root.hasAttribute("data-plain");
  function param(name) {
    var m = new RegExp("[?&]" + name + "=([\\w-]+)").exec(location.search);
    return m ? m[1] : null;
  }
  function eraFor(date) {
    var era = ORDER[0];
    ERAS.forEach(function (e) { if (date >= e[0]) era = e[1]; });
    return era;
  }
  // On a versioned page, ?at=DATE asks for the page as it was then (links from posts),
  // and ?era=NAME for the page in that design (links from a period sidebar).
  var at = versioned && /^\d{4}-\d\d-\d\d$/.test(param("at") || "") ? param("at") : null;
  var eraParam = versioned && ORDER.indexOf(param("era")) >= 0 ? param("era") : null;
  if (at) root.setAttribute("data-era", eraFor(at));
  else if (eraParam) root.setAttribute("data-era", eraParam);
  // The archive's own pages (About this archive, All posts, Search, not found) had no design of
  // Dean's. They go by the day that the home page shows today, as front.js counts it: its design,
  // masthead and sidebar. build.py fills in the cycle and the days of the first and last post.
  var CYCLE = {"start": 2026, "years": [2001, 2002, 2003, 2004, 2008], "first": "2001-02-28", "last": "2008-09-10"};
  if (CYCLE && root.hasAttribute("data-today")) {
    var now = new Date(), n = CYCLE.years.length, two = function (x) { return (x < 10 ? "0" : "") + x; };
    var today = CYCLE.years[(((now.getFullYear() - CYCLE.start) % n) + n) % n] + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate());
    root.setAttribute("data-date", today < CYCLE.first ? CYCLE.last : today);
  }
  // The home page shows a day that front.js picks. Its design is that day's.
  var shown = root.getAttribute("data-date");
  if (/^\d{4}-\d\d-\d\d$/.test(shown || "")) root.setAttribute("data-era", eraFor(shown));
  // One masthead came before its design: [first day, day the design came, name]. build.py fills it in.
  // A page can name its masthead too. It shows "as written" only: a picked theme has its own.
  var MAST = ["2003-03-15", "2003-04-29", "philology"];
  var ownMast = root.getAttribute("data-mast") || (MAST && shown && shown >= MAST[0] && shown < MAST[1] ? MAST[2] : null);
  function known(t) { return THEMES.some(function (x) { return x[0] === t; }); }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(t) { try { localStorage.setItem(KEY, t); } catch (e) {} }
  function fromUrl() {
    var m = /[?&]theme=([\w-]+)/.exec(location.search);
    return m ? m[1] : null;
  }
  var choice = fromUrl();
  if (known(choice)) store(choice); else choice = stored();
  if (!known(choice)) choice = "written";
  function apply() {
    var written = choice === "written";
    // The version of the page comes first: "as written", the frame takes the design that version had
    var pick = pickVersion(), mast = ownMast;
    if (pick && written) {
      root.setAttribute("data-era", pick.getAttribute("data-design") || pick.getAttribute("data-era"));
      mast = pick.getAttribute("data-mast");
    }
    if (pick && !plain) ["data-wide", "data-table", "data-quirks"].forEach(function (k) { root.toggleAttribute(k, pick.hasAttribute(k)); });
    if (written && mast) root.setAttribute("data-mast", mast); else root.removeAttribute("data-mast");
    root.setAttribute("data-theme", written ? root.getAttribute("data-era") : choice);
    if (window.TEXTISM_FILL) window.TEXTISM_FILL();
  }
  function pickVersion() {
    if (!versioned || !document.body) return null;
    // The versions of the text are one set. A page with side columns of its own has a set in each.
    var sets = [];
    Array.prototype.forEach.call(document.querySelectorAll(".version"), function (v) {
      var set = sets.filter(function (x) { return x.parent === v.parentNode; })[0];
      if (!set) sets.push(set = { parent: v.parentNode, vs: [] });
      set.vs.push(v);
    });
    if (!sets.length) return null;
    var main = sets.filter(function (x) { return x.parent.id === "main"; })[0] || sets[0];
    var n = main.vs.indexOf(pickOne(main.vs));
    sets.forEach(function (set) {
      set.vs.forEach(function (v, i) { v.classList.toggle("on", i === (set.vs.length === main.vs.length ? n : set.vs.length - 1)); });
    });
    // A page in its own design has a stylesheet for each version
    Array.prototype.forEach.call(document.querySelectorAll("link[data-for], style[data-for]"), function (l) {
      l.disabled = l.getAttribute("data-for") !== main.vs[n].getAttribute("data-date");
    });
    return main.vs[n];
  }
  function pickOne(vs) {
    var pick = null;
    function last(era) {
      var limit = ORDER.indexOf(era);
      vs.forEach(function (v) { if (ORDER.indexOf(v.getAttribute("data-era")) <= limit) pick = v; });
    }
    if (choice !== "written") last(choice);
    else if (at) {
      // Captures come after the changes they record, so take the nearest in time, not the last before.
      var day = function (d) { return Date.parse(d + "T00:00:00Z"); }, best = Infinity;
      vs.forEach(function (v) {
        var gap = Math.abs(day(v.getAttribute("data-date")) - day(at));
        if (gap < best) { best = gap; pick = v; }
      });
    } else if (eraParam) last(eraParam);
    else pick = vs.filter(function (v) { return v.hasAttribute("data-default"); })[0];
    return pick || vs[0];
  }
  apply();

  function withTheme(href) {
    var clean = href.replace(/([?&])theme=[\w-]+&?/, "$1").replace(/[?&]$/, "");
    if (choice === "written") return clean;
    var i = clean.indexOf("#"), hash = i < 0 ? "" : clean.slice(i);
    var base = i < 0 ? clean : clean.slice(0, i);
    return base + (base.indexOf("?") < 0 ? "?" : "&") + "theme=" + choice + hash;
  }
  function isLocal(a) {
    var h = a.getAttribute("href");
    // The Daily Oliver has one design of its own, and no theme
    return h && !/^(https?:|mailto:|#|javascript:)/i.test(h) && /\.html([?#]|$)/.test(h) && !/(^|\/)oliver\/(daily|tag)\//.test(h);
  }
  window.TEXTISM_RELINK = function () { relink(); };
  function relink() {
    Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
      if (isLocal(a)) a.setAttribute("href", withTheme(a.getAttribute("href")));
    });
    if (!onDisk || !FEED) return;
    Array.prototype.forEach.call(document.querySelectorAll('a[href], link[rel="alternate"]'), function (a) {
      if (/(^|\/)feed$/.test(a.getAttribute("href"))) a.setAttribute("href", FEED);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    apply();
    relink();
    if (plain) return;
    var box = document.createElement("label");
    box.id = "switcher";
    box.appendChild(document.createTextNode("Theme "));
    var sel = document.createElement("select");
    THEMES.forEach(function (t) {
      var o = document.createElement("option");
      o.value = t[0]; o.textContent = t[1];
      if (t[0] === choice) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () {
      choice = sel.value;
      store(choice);
      // A picked theme shows the version from that design, so the date in the URL goes.
      var search = location.search;
      if (versioned) {
        at = eraParam = null;
        search = search.replace(/([?&])(at|era)=[\w-]+&?/g, "$1").replace(/[?&]$/, "");
      }
      apply();
      relink();
      try { history.replaceState(null, "", withTheme(location.pathname.split("/").pop() + search + location.hash)); } catch (e) {}
    });
    box.appendChild(sel);
    document.body.appendChild(box);
  });

  /* Browse menu in the old sidebars */
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-browse") !== null && t.value) location.href = withTheme(t.value);
  });
  /* Sidebar search box */
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f && f.getAttribute("data-search") !== null) {
      e.preventDefault();
      var q = f.querySelector("input").value;
      var u = withTheme(f.getAttribute("action"));
      location.href = u + (u.indexOf("?") < 0 ? "?" : "&") + "q=" + encodeURIComponent(q);
    }
  });
})();
