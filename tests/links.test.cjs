const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const path = require('node:path');

const site = process.env.DCPLUS_SITE_DIR || path.resolve(__dirname, '../_site');
const read = file => readFileSync(path.join(site, file), 'utf8');
const main = file => read(file).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
const footer = file => read(file).match(/<footer\b[\s\S]*?<\/footer>/)?.[0];

test('all pages, including nested talks, have the same rendered footer', () => {
  const shared = footer('index.html');
  assert.ok(shared?.includes('data-year'));
  assert.match(shared, /href="\/credits\.html"/);
  assert.match(shared, /href="\/suggest-talk\.html"/);
  const pages = readdirSync(site).filter(file => file.endsWith('.html'));
  for (const talk of JSON.parse(read('data/talks.json'))) {
    pages.push(`talks/${talk.id}/index.html`);
  }
  for (const page of pages) assert.equal(footer(page), shared, page);
});

test('the archive and audience guide link to the same public profiles as the footer', () => {
  const links = footer('index.html');
  const youtube = links.match(/href="(https:\/\/www\.youtube\.com\/@[^"]+)"/)?.[1];
  const bluesky = links.match(/href="(https:\/\/bsky\.app\/profile\/[^"]+)"/)?.[1];
  assert.ok(youtube && bluesky);
  assert.ok(main('past-talks.html').includes(`href="${youtube}"`));
  const guide = main('instructions-audience.html');
  for (const url of [youtube, bluesky]) assert.ok(guide.includes(`href="${url}"`));
  assert.ok(guide.includes('href="credits.html#contact"'));
});

test('the contact section shows the same mailbox its email link opens', () => {
  const organizers = main('credits.html');
  const contact = organizers.match(/<section id="contact">([\s\S]*?)<\/section>/)?.[1];
  const mailbox = contact?.match(/href="mailto:([^"]+)"/)?.[1];
  assert.match(mailbox, /^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  assert.ok(contact.includes(`href="mailto:${mailbox}">${mailbox}</a>`));
  assert.doesNotMatch(mailbox, /@googlegroups\.com$/);
});
