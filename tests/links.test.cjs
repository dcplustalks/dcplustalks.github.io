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

test('the contact page, speaker guide and suggestions share one series inbox', () => {
  const contact = main('credits.html');
  assert.ok(contact.includes('id="contact"'));
  const mailbox = contact.match(/href="mailto:([^"]+)"/)?.[1];
  assert.match(mailbox, /^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  assert.doesNotMatch(mailbox, /@googlegroups\.com$/);
  for (const file of ['credits.html', 'instructions-speakers.html', 'suggest-talk.html']) {
    const body = main(file);
    assert.deepEqual(body.match(/mailto:[^"]+/g), [`mailto:${mailbox}`], file);
    assert.ok(body.includes(`href="mailto:${mailbox}">${mailbox}</a>`), file);
  }
});

test('suggestions require a contact email and keep announcement signup separate', () => {
  const formPage = main('suggest-talk.html');
  assert.match(formPage, /href="https:\/\/docs\.google\.com\/forms\/d\/e\/[^"]+\/viewform"/);
  assert.match(formPage, /your email address is required/i);
  assert.match(formPage, /without signing in to Google/i);
  const signupLink = 'href="instructions-audience.html#email-announcements"';
  assert.equal(formPage.includes(signupLink), main('instructions-audience.html').includes('id="email-announcements"'));
});

test('the homepage and audience guide offer the same direct email signup', () => {
  const home = main('index.html');
  const guide = main('instructions-audience.html');
  const next = main('next-talk.html');
  const config = readFileSync(path.resolve(__dirname, '../_config.yml'), 'utf8');
  const origin = config.match(/^substack_url:\s*"([^"]*)"/m)?.[1];
  const group = config.match(/^google_group:\s*"([^"]*)"/m)?.[1];
  if (group) assert.ok(guide.includes(`href="mailto:${group}+unsubscribe@googlegroups.com"`));
  if (origin === '') {
    assert.doesNotMatch(home + guide, /<iframe|id="email-announcements"/);
    for (const page of [home, next]) assert.ok(page.includes('href="instructions-audience.html#subscribe"'));
    return;
  }
  assert.match(origin, /^https:\/\/[\w.-]+$/);
  for (const page of [home, guide]) {
    assert.equal(page.match(/id="email-announcements"/g)?.length, 1);
    const frames = page.match(/<iframe\b[^>]*>/g) || [];
    assert.equal(frames.length, 1);
    assert.ok(frames[0].includes(`src="${origin}/embed"`));
    assert.match(frames[0], /title="[^"]*(?:subscribe|email)[^"]*"/i);
    assert.ok(page.includes(`href="${origin}/subscribe"`));
    assert.doesNotMatch(page, /\+subscribe@googlegroups\.com|Copy subscription address/i);
    assert.match(page, /confirm/i);
  }
  assert.ok(home.includes('href="#email-announcements"'));
  assert.ok(next.includes('href="instructions-audience.html#email-announcements"'));
  assert.match(guide, /unsubscribe at the bottom/i);
});

test('the main menu includes Contact and identifies the current page', () => {
  const menu = file => read(file).match(/<nav id="primary-nav"[\s\S]*?<\/nav>/)[0];
  const links = [...menu('index.html').matchAll(/href="\/([^"]+)"/g)].map(m => m[1]);
  assert.ok(links.includes('credits.html'));
  for (const file of links) {
    const active = [...menu(file).matchAll(/href="\/([^"]+)" aria-current="page"/g)];
    assert.deepEqual(active.map(m => m[1]), [file]);
  }
});
