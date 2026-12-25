# Looking back: November 2026, the first four releases

openLitfass went from the first commit to v0.4.0 in November. Here is what came out of it: a
calendar that reads other people's pages, a time zone bug and 61 vulnerabilities.

<!--more-->

openLitfass is a digital advertising pillar (a *Litfaßsäule*) you build yourself: it collects events
from the sources you pick and puts them on a static site. No database, no accounts, no tracking. The
first calendar is [weissens.ee](https://weissens.ee) for Berlin-Weißensee.

One thing up front: Claude wrote most of the code with me. 107 of the 108 commits up to v0.4.0 carry
a `Co-Authored-By: Claude Opus 5.5` trailer. Claude also drafted this post from the tags and pull
requests.

## v0.1.0: collect, merge, show

The initial commit was honest about its quality: "Not yet compiled: no Go toolchain
available in this environment." It soon moved from Forgejo to GitHub Actions.

[v0.1.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.1.0) followed:

- Sources: RSS, JSON APIs, iCalendar feeds, WordPress calendars and HTML pages without any feed
  (CSS selectors).
- An inbox for events typed in by hand, including recurring ones.
- The same event from several sources is merged. A failing source keeps its events from the last
  run.
- Date navigation, search, categories, bookmarks, dark mode and pages for places.

The nicest bug showed up on weissens.ee: "today" came from the device's
time zone. Browsers with fingerprinting protection report UTC, so they could still be shown yesterday.
Now "today" and "now" follow the calendar's time zone.

## v0.2.0: real life has holidays

[v0.2.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.2.0) taught the inbox
real life: series without an end date, yearly seasons such as October to March, Easter-based days and
a `holidays.json` for public holidays. The list also started scrolling to what is on now.

## v0.3.0: the boring release that mattered

[v0.3.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.3.0) updated Go,
`golang.org/x/net` and Alpine and thereby fixed 61 known vulnerabilities that were reachable from the
code.

So that this doesn't creep back in, every change now goes through lint, race tests, `govulncheck`,
CodeQL and a Trivy scan of the image. No image is pushed unless the scan passes. One breaking change:
the container runs as an unprivileged user now.

## v0.4.0: places get a proper address

Up to then, events found their place by matching words. Since
[v0.4.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.4.0) they can point to it
explicitly, for example with a reference from offene-werkstaetten.org or OpenStreetMap. A workshop
inside a community centre stays a place of its own.

Next: sources that don't give up their events so easily.
