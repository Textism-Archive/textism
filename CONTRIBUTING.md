# Contributing

If you have something of Dean’s that isn’t in this archive, by all means send
it in! Do as much or as little of the work as you like. I’m happy to do the
housekeeping, and you’ll be credited by name either way.

Everyone taking part here is expected to follow the
[Code of Conduct](CODE_OF_CONDUCT.md).

## How to send stuff

You have three choices:

1. **If you don’t know Git: Just send the files.** [Open an issue][new] and
   attach them. You don’t need to know Git. Put photos in a zip file first,
   because GitHub changes the names of images that are attached one by one, and
   Dean’s file names are useful.

2. **Open a pull request with only the files.** Put them in a new folder named
   `incoming/` at the top of the repo, under any names you like, and say in the
   pull request what they are. I’ll move them to where they belong.

3. **Fit them into the site yourself.** Edit anything in `site/` and open a pull
   request. The next section has some things that will save you work.

With a pull request, your commits stay in the log under your name. With an issue,
I’ll name you in the commit. If you’d rather be credited under another name, or
not at all, just say so.

## If you edit the site yourself

The pages in `site/` are made by a build that isn’t in this repo. Your edits are
welcome there, but I have to carry them back into the source, so I’ll probably add
a commit or two to your branch to make it match the build. Please leave “Allow
edits by maintainers” checked.

You can skip these, since the build makes them:

- synthesizing new thumbnails for photos when you don’t have the original
  thumbnails
- the photo and post counts in the README and on “About this archive”
- `site/front/`, `site/search-index.js`, `site/oliver/days.js`,
  `site/oliver/feed.json`, and the year, category and “All posts” lists

There’s nothing to install. Open `site/index.html` in a browser to see your
changes. To clone the repo you need a recent version of Git (2.42 or later),
because it uses SHA-256 commit IDs.

## Where it came from

Whatever you send, please say where you got it:

- **From the Wayback Machine:** the full address of the capture, with its date.
- **From your own copies:** how and roughly when you saved them.
- **For Daily Oliver photos:** the day each one was posted, if you know it.

A guess is fine, as long as you say it’s a guess.

## Corrections

Typos in Dean’s posts are kept as they were captured, unless another capture shows
that he fixed them. If a page here doesn’t match what he published, or something
is broken, an issue with a link to the page is all I need.

If you use an AI assistant, point it to [AGENTS.md](AGENTS.md).

[new]: https://github.com/Textism-Archive/textism/issues/new/choose
