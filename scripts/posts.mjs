// Pure functions for turning post files into the generated pages (unit tested).

const POST_FILE = /^(\d{4}-\d{2}-\d{2})-[a-z0-9_.-]+\.md$/i;
const TITLE = /^#\s+(\S.*)$/;
const MORE = /<!--\s*more\s*-->/i;
const UPDATED = /^\s*<!--\s*updated\b\s*(.*?)\s*-->\s*$/i;
const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const isPostFile = (name) => POST_FILE.test(name);

export function escapeHtml(text) {
	return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Lines of a Markdown text, each marked as inside or outside a fenced code block */
function scanLines(markdown) {
	let fence = null;
	return markdown.split(/\r?\n/).map((text) => {
		const marker = text.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
		if (fence) {
			if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) {
				fence = null;
			}
			return { text, code: true };
		}
		if (marker && !marker[2].includes('`')) {
			fence = marker[1];
			return { text, code: true };
		}
		return { text, code: false };
	});
}

const formatDate = (iso) => DATE_FORMAT.format(new Date(`${iso}T00:00:00Z`));

/** Date of the <!--updated YYYY-MM-DD--> line, or null without one; a wrong date fails the build */
function parseUpdated(name, published, lines) {
	const line = lines.find(({ text, code }) => !code && UPDATED.test(text));
	if (!line) {
		return null;
	}
	const iso = line.text.match(UPDATED)[1];
	const date = new Date(`${iso}T00:00:00Z`);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== iso) {
		throw new Error(`${name}: "${line.text.trim()}" needs a date like 2027-01-31`);
	}
	if (iso < published) {
		throw new Error(`${name}: updated ${iso} is before the publication date ${published}`);
	}
	return iso;
}

/** Splits at the first <!--more--> that is not part of code; rest is null without one */
function splitAtMore(markdown) {
	const lines = scanLines(markdown);
	for (let i = 0; i < lines.length; i++) {
		const match = lines[i].code ? null : lines[i].text.match(MORE);
		if (!match) {
			continue;
		}
		const before = lines[i].text.slice(0, match.index);
		if ((before.match(/`/g) ?? []).length % 2 === 1) {
			continue; // inline code
		}
		const text = lines.map((line) => line.text);
		return {
			intro: [...text.slice(0, i), before].join('\n'),
			rest: [lines[i].text.slice(match.index + match[0].length), ...text.slice(i + 1)].join('\n'),
		};
	}
	return { intro: markdown, rest: null };
}

export function parsePost(name, markdown) {
	const slug = name.replace(/\.md$/i, '');
	const lines = scanLines(markdown);
	const titleIndex = lines.findIndex((line) => !line.code && TITLE.test(line.text));
	const body = lines.filter((line, i) => i !== titleIndex && (line.code || !UPDATED.test(line.text))).map((line) => line.text).join('\n').trim();
	const { intro, rest } = splitAtMore(body);
	const iso = name.match(POST_FILE)[1];
	const updated = parseUpdated(name, iso, lines);
	return {
		slug,
		iso,
		updated,
		title: titleIndex < 0 ? slug : lines[titleIndex].text.match(TITLE)[1].trim(),
		url: `?posts=${encodeURIComponent(slug)}`,
		excerpt: intro.trim(),
		truncated: rest !== null && rest.trim() !== '',
		body: rest === null ? body : intro + rest,
	};
}

const time = (iso) => `<time datetime="${iso}">${formatDate(iso)}</time>`;
const dates = (post) => `<p class="post-date">${time(post.iso)}${post.updated ? ` · updated ${time(post.updated)}` : ''}</p>`;

/** Post titles are h2 on the home page, so headings inside an excerpt move down a level */
function demoteHeadings(markdown) {
	return scanLines(markdown)
		.map(({ text, code }) => (!code && /^#{1,5}\s/.test(text) ? `#${text}` : text))
		.join('\n');
}

export function renderPost(post) {
	return `# ${post.title}\n\n${dates(post)}\n\n${post.body}\n`;
}

export function renderExcerpts(posts) {
	if (posts.length === 0) {
		return '*No posts yet.*';
	}
	return posts.map((post) => [
		`<h2 class="post-title"><a href="${post.url}">${escapeHtml(post.title)}</a></h2>`,
		dates(post),
		demoteHeadings(post.excerpt),
		...(post.truncated ? [`<p class="post-more"><a href="${post.url}" aria-label="Read more: ${escapeHtml(post.title)}">Read more…</a></p>`] : []),
	].join('\n\n')).join('\n\n---\n\n');
}

export function renderArchive(posts) {
	const items = posts.map((post) => `<li>${time(post.iso)} <a href="${post.url}">${escapeHtml(post.title)}</a></li>`);
	return `# Archive\n\n{{tags}}\n\n<ul class="post-list">\n${items.join('\n')}\n</ul>\n`;
}

/**
 * Lists the posts below the archive in menu.json. The search of markdown-pages.js
 * and its tags cover the pages of the menu; {{menu:main}} only shows its top level.
 */
export function addPostsToMenu(menu, posts) {
	if (!menu.main.some((item) => item.page === 'archive')) {
		throw new Error('menu.json has no item with "page": "archive"');
	}
	const children = posts.map((post) => ({ title: post.title, href: post.url }));
	return { ...menu, main: menu.main.map((item) => (item.page === 'archive' ? { ...item, children } : item)) };
}

/** Markdown of an excerpt as plain text for the feed */
const plainText = (markdown) => markdown
	.replace(/<!--[\s\S]*?-->/g, '')
	.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
	.replace(/<[^>]+>/g, '')
	.replace(/^\s*(?:#{1,6}|>)\s+/gm, '')
	.replace(/[*`]/g, '')
	.trim();

/** Atom feed (RFC 4287) of the newest posts, in the order given */
export function renderFeed(posts, { base, title }) {
	const stamp = (post) => `${post.updated ?? post.iso}T00:00:00Z`;
	const newest = posts.map(stamp).sort().at(-1) ?? '1970-01-01T00:00:00Z';
	const entries = posts.map((post) => {
		const url = escapeHtml(new URL(post.url, base).href);
		return [
			'  <entry>',
			`    <title>${escapeHtml(post.title)}</title>`,
			`    <link href="${url}"/>`,
			`    <id>${url}</id>`,
			`    <published>${post.iso}T00:00:00Z</published>`,
			`    <updated>${stamp(post)}</updated>`,
			`    <summary>${escapeHtml(plainText(post.excerpt))}</summary>`,
			'  </entry>',
		].join('\n');
	});
	return [
		'<?xml version="1.0" encoding="utf-8"?>',
		'<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en-GB">',
		`  <title>${escapeHtml(title)}</title>`,
		`  <link href="${escapeHtml(base)}"/>`,
		`  <link rel="self" href="${escapeHtml(new URL('feed.xml', base).href)}"/>`,
		`  <id>${escapeHtml(base)}</id>`,
		`  <updated>${newest}</updated>`,
		`  <author><name>${escapeHtml(title)}</name></author>`,
		...entries,
		'</feed>',
		'',
	].join('\n');
}
