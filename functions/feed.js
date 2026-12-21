// The feed, at /feed. Cloudflare Pages runs this file for that address and serves every other
// address as a static file. It is the only server code of the archive.
//
// The feed follows the home page: a post arrives on the day the home page first shows it, in the
// year of the cycle (2026 shows 2001; see CYCLE in scripts/build.py). An item is a title, the
// post's date and a link, so the post is read on its own page, in the design of its day.
//
// - The time of an item is Dean's own: Vancouver time until he moved in August 2001, then French
//   time. Only the posts of 2008 have a time of day. The others get noon.
// - The posts of years outside the cycle (2005 and 2006) arrive together on 1 January of the next
//   year in it, which is the day the home page first shows them.
// - The id of an item holds the real year, so the post is new again in the next cycle.
// - /feed?now=2030-01-02T12:00:00Z shows the feed as it will be at that time.
//
// All the data comes from /front/feed.json. build.py writes it together with /front/index.js, the home
// page's data, from the same cycle and the same posts.

const ITEMS = 15;
const MONTHS = "January February March April May June July August September October November December".split(" ");
const formats = {};

// The UTC time of a wall-clock time in a time zone, with that zone's summer time rules
export function zoned(year, month, day, hour, minute, zone) {
  const f = formats[zone] || (formats[zone] = new Intl.DateTimeFormat("en-US", {
    timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }));
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  let t = wall;
  for (let i = 0; i < 2; i++) {
    const p = {};
    for (const part of f.formatToParts(new Date(t))) p[part.type] = +part.value;
    t = wall - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t);
  }
  return t;
}

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function path(key) {  // The page of a post, as post_path() in scripts/build.py gives it
  if (key[0] === "a") return "article/" + key.slice(1) + ".html";
  const m = /^d(\d{4})-(\d\d)-(\d\d)-(.*)$/.exec(key);
  return `${m[1]}/${m[2]}/${m[3]}/${m[4]}.html`;
}

// The newest items at a moment: [{key, title, date, time, at, year}], newest first
export function items(F, now, count = ITEMS) {  // The Daily Oliver feed asks for more
  const n = F.cycle.length, late = {};
  const list = F.posts.map(([key, date, title, time]) => {
    const year = +date.slice(0, 4);
    let c = F.cycle.indexOf(year), month = +date.slice(5, 7), day = +date.slice(8, 10);
    let [hour, minute] = (time || "12:00").split(":").map(Number);
    if (c < 0) {  // A year outside the cycle: 1 January of the next year in it, one minute apart, oldest first
      c = F.cycle.findIndex((y) => y > year);
      if (c < 0) c = 0;
      late[c] = (late[c] || 0) + 1;
      [month, day, hour, minute] = [1, 1, 0, late[c]];
    }
    let zone = F.zones[0][1];
    for (const [from, name] of F.zones) if (date >= from) zone = name;
    // The newest real year that shows this post. A rough time is enough to sort by: the exact
    // one needs the time zone, which costs more, so only the newest few get it.
    let real = new Date(now).getUTCFullYear() + 1;
    while ((((real - F.start) % n) + n) % n !== c) real--;
    if (Date.UTC(real, month - 1, day, hour, minute) > now + 36 * 3600e3) real -= n;
    return { key, title, date, time, zone, month, day, hour, minute, year: real, rough: Date.UTC(real, month - 1, day, hour, minute) };
  });
  list.sort((a, b) => b.rough - a.rough);
  const out = [];
  for (const p of list.slice(0, count * 3)) {
    p.at = zoned(p.year, p.month, p.day, p.hour, p.minute, p.zone);
    if (p.at <= now) out.push(p);
  }
  // Posts of one day with no time of day keep the order of the site: the later post is the newer item
  const order = new Map(F.posts.map((p, i) => [p[0], i]));
  out.sort((a, b) => b.at - a.at || order.get(b.key) - order.get(a.key));
  return out.slice(0, count);
}

export function rss(F, now, origin) {
  const list = items(F, now);
  const item = (p) => {
    const [y, m, d] = p.date.split("-").map(Number), url = origin + "/" + path(p.key);
    return "<item>\n<title>" + escape(p.title) + "</title>\n<link>" + escape(url) + "</link>\n"
      + '<guid isPermaLink="false">' + escape(url) + "#" + p.year + "</guid>\n"
      + "<pubDate>" + new Date(p.at).toUTCString() + "</pubDate>\n"
      + "<description>" + escape(F.item.replace("{{DATE}}", `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`).replace("{{URL}}", escape(url))) + "</description>\n</item>\n";  // The words are in src/notes.md
  };
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n'
    + "<title>Textism</title>\n<link>" + origin + "/</link>\n"
    + '<atom:link href="' + origin + '/feed" rel="self" type="application/rss+xml"/>\n'
    + "<description>" + escape(F.feed || "Textism, by Dean Allen, 2001 to 2008.") + "</description>\n"  // The words are in src/notes.md
    + "<language>en</language>\n"
    + (list.length ? "<lastBuildDate>" + new Date(list[0].at).toUTCString() + "</lastBuildDate>\n" : "")
    + list.map(item).join("") + "</channel>\n</rss>\n";
}

// Answer a request for a feed, for this file and for oliver/feed.js. A request costs little (about
// 0.5 ms for this feed and 2 ms for the Daily Oliver's, on a Mac), but two things make it cheaper:
// - The data is read and parsed one time in each copy of this code that Cloudflare keeps running.
//   It changes only when the site is published again, and a publish starts new copies.
// - The finished feed is kept in Cloudflare's cache in each data centre for 15 minutes, so most
//   requests get it from there and do not run this code. So an item can arrive up to 15 minutes
//   after its time. A request with ?now= (for a test) is never cached.
const MAX_AGE = 900;
const loaded = {};
export async function serve(context, file, parse, make) {
  const url = new URL(context.request.url), asked = Date.parse(url.searchParams.get("now") || "");
  const store = isNaN(asked) && typeof caches !== "undefined" ? caches.default : null;
  if (store) {
    const hit = await store.match(context.request);
    if (hit) return hit;
  }
  if (!loaded[file]) {
    loaded[file] = context.env.ASSETS.fetch(new URL(file, url)).then((r) => r.text()).then(parse);
    loaded[file].catch(() => delete loaded[file]);  // A failed read is tried again on the next request
  }
  const res = new Response(make(await loaded[file], isNaN(asked) ? Date.now() : asked, url.origin), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": `public, max-age=${MAX_AGE}` },
  });
  if (store) context.waitUntil(store.put(context.request, res.clone()));
  return res;
}

export function onRequestGet(context) {
  return serve(context, "/front/feed.json", JSON.parse, rss);
}
