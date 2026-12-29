const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, existsSync} = require('node:fs');
const path = require('node:path');
const {validateTalk, divideTalks, dayContains, requestedDate, resourceURL, ics, googleCalendarURL, timeText} = require('../assets/talks.js');

const base = {id: 'sample-schedule-test', title: 'Time & clocks', speaker: 'Test speaker', start: '2026-02-12T18:00:00+01:00'};
const site = process.env.DCPLUS_SITE_DIR || path.resolve(__dirname, '../_site');

test('all published records use a unique id, a zoned start and valid optional resources', () => {
  const data = path.join(site, 'data/talks.json');
  assert.ok(existsSync(data), 'Build the site with Jekyll before testing. Set DCPLUS_SITE_DIR when using a custom build directory.');
  const talks = JSON.parse(readFileSync(data, 'utf8')), ids = new Set();
  assert.ok(Array.isArray(talks));
  for (const talk of talks) {
    assert.doesNotThrow(() => validateTalk(talk, ids), 'Invalid entry: ' + JSON.stringify(talk));
    assert.ok(existsSync(path.join(site, 'talks', talk.id, 'index.html')), 'Missing talk page: ' + talk.id);
    for (const key of ['slides', 'recording']) {
      if (talk[key] && !talk[key].startsWith('https://')) {
        const file = path.join(site, decodeURIComponent(talk[key].split(/[?#]/)[0]));
        assert.ok(existsSync(file), 'Missing local material: ' + talk[key]);
      }
    }
  }
});

test('duplicate ids, invalid dates, unknown field names and reversed intervals produce errors', () => {
  assert.equal(validateTalk(base), base);
  for (const changes of [{start:'2026-02-30T09:00Z'}, {start:'2026-02-14T09:00'}, {end:base.start}, {speaker:''}, {id:'A B'}, {recordings:'a typo'}]) {
    assert.throws(() => validateTalk({...base, ...changes}));
  }
  assert.throws(() => validateTalk(base, new Set([base.id])));
});

test('a speaker homepage must be a public HTTPS link; a speaker biography is plain text', () => {
  assert.doesNotThrow(() => validateTalk({...base, speaker_url:'https://example.org/~speaker', bio:'Works on consensus.\n\nSecond paragraph.'}));
  for (const url of ['http://example.org/', 'javascript:alert(1)', 'people/speaker.html']) {
    assert.throws(() => validateTalk({...base, speaker_url:url}), /speaker_url/);
  }
});

test('public and repository materials resolve; unsuitable schemes and cross-origin paths fail', () => {
  assert.equal(resourceURL('https://example.org/video', 'recording'), 'https://example.org/video');
  assert.match(resourceURL('materials/talk.pdf', 'slides'), /\/materials\/talk\.pdf$/);
  for (const url of ['//outside.test/v', 'javascript:alert(1)', 'http://example.org/', 'materials/../other', 'https://login:password@example.org/']) {
    assert.equal(resourceURL(url, 'slides'), null);
  }
});

test('live talks remain upcoming until their end; oldest finished talks appear last', () => {
  const live = {...base, end:'2026-02-12T18:30Z'};
  const next = {...base, start:'2026-02-13T09:00Z'};
  const old = {...base, start:'2026-02-01T02:00Z'};
  const now = Date.parse('2026-02-12T17:00Z');
  assert.deepEqual(divideTalks([old, live, next, base], now), {upcoming:[live,base,next], past:[old]});
  assert.deepEqual(divideTalks([live], Date.parse(live.end)).past, [live]);
});

test('a talk without an end remains open for one elapsed hour, including across a clock change', () => {
  const talk = {...base, start:'2026-03-08T01:30:00-05:00'};
  const finish = Date.parse('2026-03-08T03:30:00-04:00');
  assert.deepEqual(divideTalks([talk], finish - 1).upcoming, [talk]);
  assert.deepEqual(divideTalks([talk], finish).past, [talk]);
  assert.match(ics(talk), /DTSTART:20260308T063000Z\r\nDTEND:20260308T073000Z/);
  assert.equal(new URL(googleCalendarURL(talk)).searchParams.get('dates'), '20260308T063000Z/20260308T073000Z');
});

test('calendar bookmarks accept only real dates in YYYY-MM-DD format', () => {
  assert.equal(requestedDate('?date=2028-02-29&ref=share'), '2028-02-29');
  for (const date of ['', '2027-02-29', '2027-04-31', '2027-00-01', '2027-3-1', '2027-01-01T16:00Z']) {
    assert.equal(requestedDate('?date=' + date), null);
  }
  assert.equal(requestedDate('?other=2027-03-01'), null);
});

test('a midnight end belongs exclusively to the preceding calendar day', () => {
  const overnight = {...base, start:new Date(2026, 2, 6, 23, 30).toISOString(), end:new Date(2026, 2, 7, 0, 0).toISOString()};
  assert.equal(dayContains(overnight, new Date(2026, 2, 6)), true);
  assert.equal(dayContains(overnight, new Date(2026, 2, 7)), false);
  assert.equal(dayContains({...base, start:overnight.start}, new Date(2026, 2, 7)), true, 'the default hour crosses midnight');
  assert.equal(dayContains({...overnight, end:new Date(2026, 2, 7, 1, 0).toISOString()}, new Date(2026, 2, 7)), true);
});

test('calendar export keeps stable identity, UTC instants, UTF-8 folds and escaped text', () => {
  const body = ics({...base, title:'Seminar, A; B', end:'2026-02-12T19:00+01:00', abstract:'中'.repeat(80) + '\nsecond line'});
  assert.match(body, /DTSTART:20260212T170000Z\r\nDTEND:20260212T180000Z/);
  assert.ok(body.includes('UID:' + base.id + '@dcplustalks.org'));
  assert.ok(body.includes('URL:https://dcplustalks.github.io/talks/' + base.id + '/'));
  assert.ok(body.includes('SUMMARY:Seminar\\, A\\; B'));
  assert.ok(body.includes('\\nsecond line'));
  assert.ok(body.split('\r\n').every(line => Buffer.byteLength(line, 'utf8') <= 75));
  assert.equal(body.endsWith('END:VCALENDAR\r\n'), true);
});

test('Google Calendar links carry the title, UTC interval, talk page and Zoom link', () => {
  const url = new URL(googleCalendarURL({...base, end:'2026-02-12T19:30+01:00', zoom:'https://zoom.us/j/1'}));
  assert.equal(url.origin + url.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(url.searchParams.get('action'), 'TEMPLATE');
  assert.equal(url.searchParams.get('text'), base.title);
  assert.equal(url.searchParams.get('dates'), '20260212T170000Z/20260212T183000Z');
  assert.ok(url.searchParams.get('details').includes('https://dcplustalks.github.io/talks/' + base.id + '/'));
  assert.ok(url.searchParams.get('details').includes('Zoom: https://zoom.us/j/1'));
  assert.equal(new URL(googleCalendarURL(base)).searchParams.get('dates'), '20260212T170000Z/20260212T180000Z', 'no end: one hour');
});

test('talk times name the weekday, show a shared date once and keep the time zone', () => {
  const talk = {...base, start:'2026-12-17T14:00:00-06:00', end:'2026-12-17T15:00:00-06:00'};
  assert.match(timeText(talk, 'America/Chicago'), /^Thu, Dec 17, 2026, 2:00\s–\s3:00\sPM CST$/);
  assert.match(timeText({...talk, end:undefined}, 'UTC'), /^Thu, Dec 17, 2026, 8:00\sPM UTC$/);
  const overnight = timeText({...talk, end:'2026-12-18T01:00:00-06:00'}, 'America/Chicago');
  assert.match(overnight, /^Thu, Dec 17, 2026, 2:00\sPM CST\s–\sFri, Dec 18, 2026, 1:00\sAM CST$/);
});

test('the seminar calendar keeps CRLF line endings, builds in UTC and is offered on the audience guide', () => {
  const read = name => readFileSync(path.join(site, name), 'utf8');
  const feed = read('talks.ics');
  assert.doesNotMatch(feed, /\r(?!\n)|(?<!\r)\n/, 'every line ends with CRLF');
  assert.match(feed, /^BEGIN:VCALENDAR\r\n[\s\S]+\r\nEND:VCALENDAR\r\n$/);
  const guide = read('instructions-audience.html');
  assert.ok(guide.includes('href="webcal://dcplustalks.github.io/talks.ics"'));
  assert.ok(guide.includes('href="https://calendar.google.com/calendar/render?cid=webcal://dcplustalks.github.io/talks.ics"'));
});
