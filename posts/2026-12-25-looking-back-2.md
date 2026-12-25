# Looking back: November 2026, hard sources and a U-turn

Four more releases in November: v0.5.0 to v0.8.0 taught openLitfass to read awkward sources, show images only when you allow it, and added a feature that did not last.

<!--more-->

## v0.5.0: some calendars need several steps

Some calendars don't hand out their events in one request: first you collect IDs, then you fetch the details. Since [v0.5.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.5.0) a source can list such `steps` in its JSON file. The first user was the infomax event widget, used for example by the tourism board of Mecklenburg-Western Pomerania. It renders uncached entries slowly: 222 events took longer than the fixed limit of 20 seconds, so the limit became a setting.

Nobody wants to write that configuration twice, so there are now presets: `"preset": "infomax"` plus a few parameters.

On the front end, events that are still running float in a small strip while you scroll, and you can swipe through the detail view. The documentation moved to [docs.openlitfass.org](https://docs.openlitfass.org).

## v0.6.0: pictures, but ask first

[v0.6.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.6.0) brought event images. The calendar never copies them, it only points to the source. That also means your browser would talk to a foreign server, so images load only after you allow it in the new settings. The settings live on your device; there are no cookies.

The rest was mostly about reality:

- Category rules per source.
- An optional pause between requests.
- Lenient iCalendar parsing for exporters with broken line breaks, odd quotes and wrong UTC times.
- Events that run for several days now appear on every one of them.

## v0.7.0 and v0.8.0: in and out again

[v0.7.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.7.0) let an instance write its Impressum and Datenschutzerklärung in Markdown, rendered in the browser by [markdown-pages.js](https://github.com/schreibtischhelden/markdown-pages.js).

Then [v0.8.0](https://github.com/schreibtischhelden/openlitfass/releases/tag/v0.8.0) took it out again. Legal pages are plain HTML in `site/`, and the config UI at [config.openlitfass.org](https://config.openlitfass.org) is the place that produces them. One thing less in the core. The code still sits on a branch called `archive/markdown-pages`, just in case.

markdown-pages.js got its second chance, though: you are reading it right now.

Next: being a good guest on other people's servers.
