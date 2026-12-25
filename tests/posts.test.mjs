import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPostsToMenu, isPostFile, parsePost, renderArchive, renderExcerpts, renderFeed, renderPost } from '../scripts/posts.mjs';

const NAME = '2023-05-01-sample.md';

test('accepts only dated Markdown files as posts', () => {
	assert.deepEqual([NAME, 'draft.md', '2023-05-01-sample.txt'].map(isPostFile), [true, false, false]);
});

test('cuts the excerpt at the more comment', () => {
	const post = parsePost(NAME, '# Title\n\nIntro<!--more-->\n\nRest\n');
	assert.equal(post.excerpt, 'Intro');
	assert.equal(post.truncated, true);
});

test('keeps the whole text and drops the comment on the post page', () => {
	const page = renderPost(parsePost(NAME, '# Title\n\nthey used <!--more-->an index\n'));
	assert.match(page, /^# Title\n/);
	assert.match(page, /1 May 2023/);
	assert.match(page, /they used an index/);
});

test('shows a post without more comment in full, without a link', () => {
	const post = parsePost(NAME, '# Title\n\nShort\n');
	assert.equal(post.excerpt, 'Short');
	assert.doesNotMatch(renderExcerpts([post]), /Read more/);
});

test('ignores more comments in code', () => {
	const post = parsePost(NAME, '# Title\n\nUse `<!--more-->`.\n\n```\n<!--more-->\n```\n\nEnd\n');
	assert.match(post.excerpt, /End$/);
	assert.equal(post.truncated, false);
});

test('does not take a comment in a code block for the title', () => {
	assert.equal(parsePost(NAME, '```\n# not me\n```\n# Title\n').title, 'Title');
});

test('does not take a hashtag line for the title', () => {
	assert.equal(parsePost(NAME, '#tag line\n\nText\n').title, '2023-05-01-sample');
});

test('moves headings in excerpts down, but not in code', () => {
	const html = renderExcerpts([parsePost(NAME, '# Title\n\n## Part\n\n```\n# comment\n```\n')]);
	assert.match(html, /^### Part$/m);
	assert.match(html, /^# comment$/m);
});

test('escapes titles in generated HTML', () => {
	const post = parsePost(NAME, '# A <b> & "c"\n\nText<!--more-->Rest\n');
	for (const html of [renderExcerpts([post]), renderArchive([post])]) {
		assert.match(html, /A &lt;b&gt; &amp; &quot;c&quot;/);
		assert.doesNotMatch(html, /<b>/);
	}
});

test('says so when there are no posts', () => {
	assert.equal(renderExcerpts([]), '*No posts yet.*');
});

test('lists posts below the archive menu item only', () => {
	const menu = { main: [{ title: 'Home', href: '.' }, { title: 'Archive', page: 'archive' }] };
	const result = addPostsToMenu(menu, [parsePost(NAME, '# Title\n')]);
	assert.deepEqual(result.main, [
		{ title: 'Home', href: '.' },
		{ title: 'Archive', page: 'archive', children: [{ title: 'Title', href: '?posts=2023-05-01-sample' }] },
	]);
});

test('fails when the menu has no archive', () => {
	assert.throws(() => addPostsToMenu({ main: [] }, []), /archive/);
});

test('shows the tag overview in the archive', () => {
	assert.match(renderArchive([]), /^\{\{tags\}\}$/m);
});

test('shows the update date on the post and the home page, not in the archive', () => {
	const post = parsePost(NAME, '# Title\n<!--updated 2024-02-29-->\n\nIntro<!--more-->Rest\n');
	for (const html of [renderPost(post), renderExcerpts([post])]) {
		assert.match(html, /1 May 2023<\/time> · updated <time datetime="2024-02-29">29 February 2024/);
		assert.doesNotMatch(html, /<!--/);
	}
	assert.doesNotMatch(renderArchive([post]), /2024/);
});

test('shows no update date without the comment or with it in code', () => {
	const post = parsePost(NAME, '# Title\n\n```\n<!--updated 2024-01-01-->\n```\n');
	assert.equal(post.updated, null);
	assert.match(post.body, /<!--updated 2024-01-01-->/);
	assert.doesNotMatch(renderPost(post), /· updated/);
});

test('rejects invalid update dates', () => {
	for (const date of ['', 'soon', '2024-02-30', '24-01-01']) {
		assert.throws(() => parsePost(NAME, `# Title\n<!--updated ${date}-->\n`), /needs a date/);
	}
	assert.throws(() => parsePost(NAME, '# Title\n<!--updated 2023-04-30-->\n'), /before the publication date/);
});

test('writes an Atom entry with absolute link, dates and plain-text summary', () => {
	const post = parsePost(NAME, '# A & B\n\nSee [the docs](?page=x) for **more**.\n');
	const feed = renderFeed([post], { base: 'https://blog.example/', title: 'Blog' });
	assert.match(feed, /<title>A &amp; B<\/title>/);
	assert.match(feed, /<id>https:\/\/blog\.example\/\?posts=2023-05-01-sample<\/id>/);
	assert.match(feed, /<published>2023-05-01T00:00:00Z<\/published>/);
	assert.match(feed, /<summary>See the docs for more\.<\/summary>/);
});
