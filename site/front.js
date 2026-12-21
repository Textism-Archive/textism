/* The home page: Textism as it was on this day in a year of the cycle (2026 shows 2001).
   Runs in <head>, after front/index.js and before theme.js, then writes the posts into the page.
   Works from file:// with no server: the posts come in script files, and a browser loads those
   from a disk. index.html?on=2001-12-25 shows a given day, and index.html?top=a412 shows the
   front page that had that post at its top. */
(function () {
  var F = window.TEXTISM_FRONT, P = F.posts;
  var MONTHS = "January February March April May June July August September October November December".split(" ");
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  // The day in the archive that a real day shows: the same month and day, in the cycle's year
  F.dayFor = function (date) {
    var n = F.cycle.length, year = F.cycle[(((date.getFullYear() - F.start) % n) + n) % n];
    return year + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  };
  // How many posts Dean's front page held on a day
  function count(day) {
    var n = F.counts[0][1];
    F.counts.forEach(function (c) { if (day >= c[0]) n = c[1]; });
    return n;
  }
  // The oldest post on the front page that has post i at its top. The site of 2008 showed
  // no post from before its own start.
  F.first = function (i) {
    var a = Math.max(0, i - count(P[i][1]) + 1);
    if (P[i][1] >= F.floor) while (P[a][1] < F.floor) a++;
    return a;
  };
  // Which front page to show: {top, first, day, older, newer}, where the others index F.posts
  F.state = function (search, now) {
    var top = -1, day, i, m = /[?&]top=([^&#]+)/.exec(search);
    if (m) for (i = 0; i < P.length; i++) if (P[i][0] === decodeURIComponent(m[1])) top = i;
    if (top >= 0) day = P[top][1];
    else {
      m = /[?&]on=(\d{4}-\d\d-\d\d)(?:&|$)/.exec(search);
      day = m ? m[1] : F.dayFor(now);
      for (i = 0; i < P.length && P[i][1] <= day; i++) top = i;
      if (top < 0) { top = P.length - 1; day = P[top][1]; }  // Before the first post: the last front page
    }
    // "Older" starts just under this page. "Newer" is the page that starts just over it; where
    // Dean made the front page shorter, no page does, and the nearest one repeats a few posts.
    var first = F.first(top), newer = -1;
    for (i = top + 1; i < P.length && F.first(i) <= top + 1; i++) newer = i;
    return { top: top, first: first, day: day, older: first - 1, newer: newer };
  };

  var S = F.state(location.search, new Date());
  document.documentElement.setAttribute("data-date", S.day);  // theme.js gives the page that day's design
  F.html = {};
  F.add = function (n, list) { F.html[n] = list; };
  // Called where the posts go: loads the files that hold them (one or two), then writes them out
  F.write = function () {
    var s = "";
    for (var n = Math.floor(S.first / F.per); n <= Math.floor(S.top / F.per); n++) {
      s += '<script src="front/' + F.files[n] + '.js"><\/script>';
    }
    document.write(s + "<script>TEXTISM_FRONT.show()<\/script>");
  };
  F.show = function () {
    var out = [], links = [], d = S.day.split("-");
    for (var i = S.top; i >= S.first; i--) out.push((F.html[Math.floor(i / F.per)] || [])[i % F.per] || "");
    if (S.newer >= 0) links.push('<a href="index.html?top=' + encodeURIComponent(P[S.newer][0]) + '">&#8592; Newer</a>');
    if (S.older >= 0) links.push('<a href="index.html?top=' + encodeURIComponent(P[S.older][0]) + '">Older &#8594;</a>');
    document.write(out.join('\n<hr class="rule">\n') + '\n<hr class="rule">\n<p class="nav">' + links.join(" | ") + "</p>");
    document.title = "Textism: " + (+d[2]) + " " + MONTHS[d[1] - 1] + " " + d[0];
  };
})();
