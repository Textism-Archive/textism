// The Daily Oliver feed, at /oliver/feed. Cloudflare Pages runs this file for that address.
//
// It works as the Textism feed does (../feed.js, whose items() and serve() it uses), on a cycle of its
// own: each day of the Daily Oliver arrives on its day of the year, at noon in France, in a cycle of
// all nine of its years, 2002 to 2010, in real time (2026 shows 2002). The home page's cycle leaves
// out 2005 to 2007, 2009 and 2010; this one has them, slow years too.
// Only days whose full picture was recovered are in the feed. A picture found later (see RECOVERED in
// scripts/oliver.py) comes into it with the next build.
// An item is the day's picture, Dean's caption if it had one, its tags and the number of comments, and a link
// to the day's page.
// /oliver/feed?now=2030-01-02T12:00:00Z shows the feed as it will be at that time.
//
// All the data comes from /oliver/feed.json, which scripts/oliver.py writes.
import { items, serve } from "../feed.js";

const MONTHS = "January February March April May June July August September October November December".split(" ");
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The data in the form items() reads: [key, date, title, time of day]
export function asPosts(O) {
  return { ...O, posts: O.days.map(([date]) => ["o" + date, date, title(date), null]), byDate: new Map(O.days.map((d) => [d[0], d])) };
}

function title(date) {
  const [y, m, d] = date.split("-").map(Number);
  return `Oliver, Daily: ${d} ${MONTHS[m - 1]} ${y}`;
}

export function rss(F, now, origin) {
  const list = items(F, now);
  const item = (p) => {
    const [date, pic, w, h, tags, comments, caption] = F.byDate.get(p.date);
    const url = origin + "/oliver/daily/" + date.replace(/-/g, "/") + "/";
    let body = `<p><a href="${url}"><img src="${origin}/oliver/img/full/${pic}" width="${w}" height="${h}" alt="${escape(p.title)}"></a></p>`;
    if (caption) body += caption;  // HTML, as on the day's page
    if (tags) body += `<p>See also: ${escape(tags)}</p>`;
    if (comments) body += `<p><a href="${url}">${comments} comment${comments > 1 ? "s" : ""}</a></p>`;
    return "<item>\n<title>" + escape(p.title) + "</title>\n<link>" + escape(url) + "</link>\n"
      + '<guid isPermaLink="false">' + escape(url) + "#" + p.year + "</guid>\n"
      + "<pubDate>" + new Date(p.at).toUTCString() + "</pubDate>\n"
      + "<description>" + escape(body) + "</description>\n</item>\n";
  };
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n'
    + "<title>Oliver, Daily</title>\n<link>" + origin + "/oliver/daily/</link>\n"
    + '<atom:link href="' + origin + '/oliver/feed" rel="self" type="application/rss+xml"/>\n'
    + "<description>" + escape(F.feed) + "</description>\n"  // The words are in src/notes.md
    + "<language>en</language>\n"
    + (list.length ? "<lastBuildDate>" + new Date(list[0].at).toUTCString() + "</lastBuildDate>\n" : "")
    + list.map(item).join("") + "</channel>\n</rss>\n";
}

export function onRequestGet(context) {
  return serve(context, "/oliver/feed.json", (text) => asPosts(JSON.parse(text)), rss);
}
