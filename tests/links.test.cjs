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
  assert.doesNotMatch(shared, /suggest-talk\.html/);
  const pages = readdirSync(site).filter(file => file.endsWith('.html'));
  for (const talk of JSON.parse(read('data/talks.json'))) {
    pages.push(`talks/${talk.id}/index.html`);
  }
  for (const page of pages) {
    assert.equal(footer(page), shared, page);
    assert.match(read(page), /aria-label="DC Plus Talks home" href="\/"/, page);
    assert.doesNotMatch(main(page), /class="back-home"/, page);
  }
});

test('the homepage offers suggestions only in the main menu and Taking part', () => {
  const home = read('index.html');
  assert.equal(home.match(/href="\/?suggest-talk\.html"/g)?.length, 2);
  const guides = main('index.html').match(/<section class="guides">[\s\S]*?<\/section>/)?.[0];
  assert.match(guides, /href="suggest-talk\.html"/);
  assert.match(home, /href="past-talks\.html" data-archive-link hidden/);
});

test('the homepage and speaker guide agree on the one-hour seminar format', () => {
  const plainText = html => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim();
  const format = main('index.html').match(/<p class="hero-format">([\s\S]*?)<\/p>/)?.[1];
  assert.ok(format);
  assert.equal(plainText(format), 'Monthly · Live on Zoom · 60 minutes including Q&A');
  const timing = main('instructions-speakers.html').match(/<li><strong>Timing\.<\/strong>([\s\S]*?)<\/li>/)?.[1];
  assert.ok(timing);
  assert.match(plainText(timing), /60 minutes.*50 minutes for the talk and 10 minutes for questions/);
});

test('the month view lives on the homepage and Upcoming links to it', () => {
  const home = main('index.html');
  assert.equal(home.match(/data-calendar\b/g)?.length, 1);
  assert.match(home, /id="calendar"/);
  assert.doesNotMatch(home, /About the series|The next date will be announced/);
  const upcoming = main('next-talk.html');
  assert.doesNotMatch(upcoming, /data-calendar/);
  assert.match(upcoming, /href="index.html#calendar"/);
});

test('the Contact page keeps the organizer credit separate from signup and suggestions', () => {
  const contact = main('credits.html');
  assert.doesNotMatch(contact, /suggest-talk\.html|Speaker suggestions|Talk announcements|#subscribe|#email-announcements/i);
});

test('the website maintainer has an independent section and a single profile link', () => {
  const contact = main('credits.html');
  const section = id => contact.match(new RegExp(`<section[^>]*aria-labelledby="${id}"[^>]*>([\\s\\S]*?)</section>`))?.[1];
  const organizers = section('organizers');
  const maintainer = section('website-maintainer');
  assert.ok(organizers && maintainer);
  assert.doesNotMatch(organizers, /website-maintainer/);
  assert.match(maintainer, /<h2[^>]*id="website-maintainer">Website Administrator and Maintainer<\/h2>/);
  const profile = maintainer.match(/<a href="(https:\/\/[^"]+)">([^<]+)<\/a>/);
  assert.ok(profile && new URL(profile[1]).hostname);
  assert.match(maintainer, /<span>[^<]+<\/span>/);
  assert.equal(contact.split(`href="${profile[1]}"`).length - 1, 1);
  assert.ok(!organizers.includes(profile[2]));
});

test('the archive keeps YouTube in the footer and the audience guide retains both profiles', () => {
  const links = footer('index.html');
  const youtube = links.match(/href="(https:\/\/www\.youtube\.com\/@[^"]+)"/)?.[1];
  const bluesky = links.match(/href="(https:\/\/bsky\.app\/profile\/[^"]+)"/)?.[1];
  assert.ok(youtube && bluesky);
  assert.equal(read('past-talks.html').split(`href="${youtube}"`).length - 1, 1);
  const guide = main('instructions-audience.html');
  for (const url of [youtube, bluesky]) assert.ok(guide.includes(`href="${url}"`));
  assert.ok(guide.includes('href="credits.html#contact"'));
});

test('the contact page links each organizer to an academic homepage', () => {
  const contact = main('credits.html');
  assert.match(contact, /<h2[^>]*id="organizers">Organizers<\/h2>/);
  const roster = contact.match(/<ul class="organizer-list">([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(roster);
  const entries = [...roster.matchAll(/<li>([\s\S]*?)<\/li>/g)];
  assert.ok(entries.length > 0);
  const pages = new Set();
  for (const [, entry] of entries) {
    const url = entry.match(/<a href="(https:\/\/[^"]+)">[^<]+<\/a>/)?.[1];
    assert.ok(url && new URL(url).hostname);
    assert.match(entry, /<span>[^<]+<\/span>/);
    pages.add(url);
  }
  assert.equal(pages.size, entries.length);
});

test('the three contact links share one series inbox with distinct seminar subjects', () => {
  const contact = main('credits.html');
  assert.ok(contact.includes('id="contact"'));
  const mailbox = contact.match(/href="mailto:([^"?]+)\?/)?.[1];
  assert.match(mailbox, /^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  assert.doesNotMatch(mailbox, /@googlegroups\.com$/);
  const subjects = {'credits.html': 'inquiry', 'instructions-speakers.html': 'slides', 'suggest-talk.html': 'suggestion'};
  for (const [file, topic] of Object.entries(subjects)) {
    const body = main(file);
    const link = `mailto:${mailbox}?subject=${encodeURIComponent('DC Plus Talks ' + topic)}`;
    assert.deepEqual(body.match(/mailto:[^"]+/g), [link], file);
    assert.ok(body.includes(`href="${link}">${mailbox}</a>`), file);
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
  assert.doesNotMatch(home, /href="#email-announcements"/);
  assert.match(guide, /<details class="signup-help">[\s\S]*?Please confirm your subscription[\s\S]*?<\/details>/);
  assert.ok(next.includes('href="instructions-audience.html#email-announcements"'));
  assert.match(guide, /unsubscribe at the bottom/i);
});

test('the main menu includes Contact and identifies the current page', () => {
  const menu = file => read(file).match(/<nav id="primary-nav"[\s\S]*?<\/nav>/)[0];
  const links = [...menu('index.html').matchAll(/href="\/([^"]+)"/g)].map(m => m[1]);
  assert.ok(links.includes('credits.html'));
  assert.ok(links.includes('suggest-talk.html'));
  for (const file of links) {
    const active = [...menu(file).matchAll(/href="\/([^"]+)" aria-current="page"/g)];
    assert.deepEqual(active.map(m => m[1]), [file]);
  }
});
