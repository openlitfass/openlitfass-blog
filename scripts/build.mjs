// Builds the site into _site/ for GitHub Pages.
// - home.md becomes README.md (the home page of markdown-pages.js), with the
//   line "<!-- posts -->" replaced by excerpts of the newest posts
// - pages/archive.md lists all posts, and so does menu.json for the search
// - only the files the site needs are copied (allowlist)
// Usage: node scripts/build.mjs   (no dependencies)

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { addPostsToMenu, isPostFile, parsePost, renderArchive, renderExcerpts, renderFeed, renderPost } from './posts.mjs';

const OUT = '_site';
const LIB = 'lib/markdown-pages';
const MARKER = '<!-- posts -->';
const POSTS_ON_HOME = 7;
const FEED = { base: 'https://blog.openlitfass.org/', title: 'openLitfass Blog' };
const POSTS_IN_FEED = 20;

if (!existsSync(join(LIB, 'markdown-pages.js'))) {
	console.error(`${LIB} is missing - run: git submodule update --init ${LIB}`);
	process.exit(1);
}

rmSync(OUT, { recursive: true, force: true });

for (const path of [
	'index.html', 'CNAME', '.nojekyll', 'header.md', 'footer.md', 'menu.json', '404.md', 'assets', 'posts', 'pages',
	`${LIB}/markdown-pages.js`, `${LIB}/assets`, `${LIB}/LICENSE`,
]) {
	if (existsSync(path)) {
		cpSync(path, join(OUT, path), { recursive: true });
	}
}

const posts = readdirSync('posts')
	.filter(isPostFile)
	.map((name) => parsePost(name, readFileSync(join('posts', name), 'utf8')))
	.sort((a, b) => (a.slug < b.slug ? 1 : -1));

for (const post of posts) {
	writeFileSync(join(OUT, 'posts', `${post.slug}.md`), renderPost(post));
}

mkdirSync(join(OUT, 'pages'), { recursive: true });
writeFileSync(join(OUT, 'pages', 'archive.md'), renderArchive(posts));

const menu = JSON.parse(readFileSync('menu.json', 'utf8'));
writeFileSync(join(OUT, 'menu.json'), JSON.stringify(addPostsToMenu(menu, posts), null, '\t'));

const home = readFileSync('home.md', 'utf8');
if (!home.includes(MARKER)) {
	console.error(`home.md has no "${MARKER}" line`);
	process.exit(1);
}
writeFileSync(join(OUT, 'README.md'), home.replace(MARKER, () => renderExcerpts(posts.slice(0, POSTS_ON_HOME))));

writeFileSync(join(OUT, 'feed.xml'), renderFeed(posts.slice(0, POSTS_IN_FEED), FEED));

console.log(`Built ${OUT}/ with ${posts.length} post(s)`);
