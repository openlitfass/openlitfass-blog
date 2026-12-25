# openlitfass-blog

Source of the blog [blog.openlitfass.org](https://blog.openlitfass.org). The posts are Markdown
files, rendered in the browser by
[markdown-pages.js](https://github.com/schreibtischhelden/markdown-pages.js) (included as a
submodule) and published with GitHub Pages. The blog is written in British English.

## Writing a post

1. Create `posts/YYYY-MM-DD-title.md`; letters, digits, `-`, `_` and `.` are allowed.
   The date is the day the post is written.
2. Start with the heading `# Title`.
3. Put `<!--more-->` where the excerpt on the home page and in the feed should end.
4. After changing the content of a published post, add `<!--updated YYYY-MM-DD-->` below the title.
5. Open a pull request. A post is published when it is merged.

In the text and title of a post, say when something happened by month only (`November 2026`):
no days, weekdays, times of day or day counts. The date in the file name stays a full date.

A word like `#docker` in the text becomes a tag; write `\#docker` where it should stay plain text.

## Layout

| File / folder | Purpose |
| :--- | :--- |
| `posts/*.md` | Posts |
| `home.md`, `header.md`, `footer.md`, `menu.json` | Home page, header, footer, navigation |
| `index.html`, `assets/` | HTML skeleton, styles, options, icons |
| `lib/markdown-pages/` | Submodule markdown-pages.js, never edit by hand |
| `scripts/` | Build of `_site/`, including archive and `feed.xml` (no dependencies) |
| `tests/` | Unit tests |

## Local preview

```sh
git submodule update --init
node --test tests/*.test.mjs
node scripts/build.mjs
python -m http.server -d _site
```

## Updates

Dependabot opens pull requests for the submodule (daily) and the GitHub Actions (weekly). The
workflow merges them once the build is green, except major updates of actions.

## Licence

[MIT](LICENSE). The build script is adapted from
[cptsanifair/blog](https://github.com/cptsanifair/blog). markdown-pages.js and its libraries keep
their own licences.
