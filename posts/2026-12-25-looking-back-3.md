# Looking back: December 2026, good manners and speed

From v0.9.0 to v0.15.0, openLitfass learnt to respect publishers who say no, closed some security
holes, gained a pile of features and now builds a site about six times faster.

<!--more-->

## v0.9.0 and v0.10.0: good manners

openLitfass reads other people's pages. So it should say who it is and accept a "no".
[v0.9.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.9.0) sends an
identifiable User-Agent and respects `robots.txt`.
[v0.10.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.10.0) added reservations
for text and data mining, `noindex`, and 401/403. It also throttles per host and uses an HTTP cache,
so an unchanged source costs the publisher almost nothing.

If you have permission from a publisher, a source can override most of these checks. Asking is
still your job.

## v0.11.0: closing security holes

I had Claude review the code for security. It found things I'd rather not have shipped: `/metrics` and fetch errors
were visible to every visitor, and a source could send the fetcher into your private network.
[v0.11.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.11.0) closed both and
added limits for what a single source may deliver.

## v0.12.0 to v0.14.0: features

[v0.12.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.12.0) reads calendars
that export one month at a time, and expands monthly rules based on weekdays properly. Thanks to
[@Mawiguk0](https://github.com/Mawiguk0)!

[v0.13.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.13.0) was
a big one: embed the calendar on your website, subscribe to it as `.ics`, import events from another
openLitfass, show opening hours. The image shrank from 50 to 16 MiB compressed.

[v0.14.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.14.0) added a distance
filter (your position stays in the browser), "sold out" and "postponed", advance and door prices, and
sources behind a password the publisher gave you.

Also from that month: Mawiguk0 runs two calendars, for [Stralsund](https://hst-mv.de) and
[Greifswald](https://hgw-mv.de), and
[told the story](https://github.com/schreibtischhelden/openlitfass/pull/146), including what didn't
work.

## v0.15.0: faster and smaller

[v0.15.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.15.0) is a clean-up
release with numbers, measured on a copy of weissens.ee with 518 events:

| What | v0.14.0 | v0.15.0 |
| :--- | :--- | :--- |
| Site build | 2.3 s | 0.4 s |
| Container image (compressed, amd64) | 17.5 MB | 9.9 MB |
| Largest front-end file | `app.js`, 2,332 lines | 235 lines |

Most of the build time went into recalculating time zone rules for every single `.ics` file. Once per
build is enough, it turns out.

One warning if you upgrade: a mistyped setting or field name is no longer ignored. In
`instance.json` it stops the start; a source file with one is skipped. Run `fetch` once against a
copy first, the log tells you which field it is.

Tip: before every upgrade, load your instance into the [config UI](https://config.openlitfass.org). If a new version changes the file format, it migrates your files and lists every change first.

By the way, Claude is still on board: most commits since v0.9.0 carry a Claude co-author trailer, and
it drafted this post too.

Next up is v0.16.0: date ranges, a reworked interface, and English as the base language with German
as a translation.
