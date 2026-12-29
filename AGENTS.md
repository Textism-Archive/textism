# Notes for AI assistants

This repo is a static archive of Dean Allen’s sites, textism.com and cardigan.com.
Dean died in 2018, and the archive is published with the written permission of Gail
Armstrong. You are probably here to help someone add a missing post or photo, or fix
a page.

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. The [Code of Conduct](CODE_OF_CONDUCT.md)
covers what you write in issues and pull requests too.

## Rules

- Never write, complete, correct or modernize Dean’s words. Text must come from a
  capture or a saved copy, exactly as it was, typos included.
- Never generate, upscale, retouch or recompress a picture. Add the original bytes.
- Give the source of every addition: a full Wayback Machine address with its
  timestamp, or what the contributor told you about their own copy.
- Say plainly what is a guess, such as a date or a post number.
- Don’t add email addresses or other private details of commenters or third parties.
- Don’t use captures of textism.com from 2014 or later. The domain had stopped
  working by then and later passed to other owners.
- Ask the person you’re helping how much they want to do. Sending only the files is
  a complete contribution.

## The least work that is still useful

Put the files in `incoming/`, with a short `incoming/NOTES.md` that lists each file,
what it is, the page or day it belongs to, and its source. Change nothing else. The
maintainer does the rest.

## Where things are

| Path | What it is |
|---|---|
| `site/article/N.html` | Posts from 2001 to 2006, by Dean’s post number |
| `site/2008/MM/DD/slug.html` | Posts from 2008 |
| `site/oliver/daily/YYYY/MM/DD/index.html` | One day of the Daily Oliver |
| `site/oliver/img/full/` | Daily Oliver photos, under Dean’s file names |
| `site/media/` | Other pictures, at the paths they had on textism.com |
| `site/cardigan/` | Cardigan Industries, Dean’s earlier site |
| `functions/` | The two RSS feeds (Cloudflare Pages Functions) |

A missing picture shows as an element with the class `lost-img`. To list the pages
that have one:

    grep -rl 'lost-img' site --include='*.html'

`/resources/N` and `/article/N` are numbered separately. The same number is not the
same piece.

## Generated files

Everything in `site/` is made by a build that isn’t in this repo. Edits there are
welcome, but the maintainer has to repeat them in the source. So keep a change small,
and don’t regenerate or reformat files. Leave these alone, because the build rewrites
them: `site/front/`, `site/search-index.js`, `site/oliver/days.js`,
`site/oliver/feed.json`, `site/oliver/img/thumbs/`, `site/archive.html`,
`site/category/`, and the counts in `README.md` and `site/about-this-archive.html`.

## Searching the Wayback Machine

- Add `id_` after the timestamp to get the original file, with no toolbar or changed
  links: `https://web.archive.org/web/20010305083541id_/http://www.textism.com/`
- Make one request at a time, with at least four seconds between them. It blocks
  faster clients.
- Dean’s files were also served from `otherwords.net` and `209.68.2.121/textism/`.
- Check that a picture is really a picture. Many captures are error pages.

## Pull requests

Use the template. List what you added, the source of each item, and anything you
weren’t sure of. Keep separate finds in separate commits, under the contributor’s
name.
