(() => {
  'use strict';

  const talkFields = new Set(['id', 'title', 'speaker', 'start', 'end', 'affiliation', 'abstract', 'zoom', 'slides', 'recording', 'calendar']);
  const resourceLabels = {zoom: 'Zoom', slides: 'Slides', recording: 'Recording', calendar: 'Calendar'};
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const base = typeof document === 'undefined'
    ? 'https://dcplustalks.github.io/'
    : new URL('../', document.currentScript.src).href;

  function zonedInstant(value) {
    if (typeof value !== 'string') return NaN;
    const match = /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(value);
    if (!match) return NaN;
    const [, year, month, day] = match;
    const days = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
    if (+month < 1 || +month > 12 || +day < 1 || +day > days) return NaN;
    return Date.parse(value);
  }

  function resourceURL(value, field) {
    if (typeof value !== 'string' || !value || value !== value.trim() || /[\\\x00-\x1f]/.test(value)) return null;
    const localMaterial = ['slides', 'recording'].includes(field) && /^[a-z0-9_-]+\//i.test(value);
    if (!localMaterial && !/^https:\/\//i.test(value)) return null;
    try {
      const url = new URL(value, base);
      if (url.username || url.password) return null;
      if (localMaterial && (!url.href.startsWith(base) || value.split('/').includes('..'))) return null;
      return url.href;
    } catch {
      return null;
    }
  }

  function validateTalk(talk, ids = new Set()) {
    if (!talk || typeof talk !== 'object' || Array.isArray(talk)) throw Error('Expected a talk object');
    for (const key of Object.keys(talk)) {
      if (!talkFields.has(key)) throw Error('Unknown field: ' + key);
      if (typeof talk[key] !== 'string' || !talk[key].trim()) throw Error('Empty or non-text field: ' + key);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(talk.id || '') || ids.has(talk.id)) throw Error('Invalid or duplicate id');
    if (!talk.title || !talk.speaker) throw Error('A title and speaker are required');
    const start = zonedInstant(talk.start);
    if (!Number.isFinite(start)) throw Error('Invalid start or missing timezone');
    if (talk.end && !(zonedInstant(talk.end) > start)) throw Error('End must follow start and include a timezone');
    for (const key of Object.keys(resourceLabels)) {
      if (talk[key] && !resourceURL(talk[key], key)) throw Error('Invalid ' + key + ' link');
    }
    ids.add(talk.id);
    return talk;
  }

  function divideTalks(talks, now) {
    const ordered = [...talks].sort((left, right) => Date.parse(left.start) - Date.parse(right.start));
    const upcoming = [], past = [];
    for (const talk of ordered) {
      (Date.parse(talk.end || talk.start) > now ? upcoming : past).push(talk);
    }
    return {upcoming, past: past.reverse()};
  }

  function icsTime(date) {
    return new Date(date).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  function icsText(value) {
    return value.replace(/\\/g, '\\\\').replace(/\r\n|[\r\n]/g, '\\n').replace(/[,;]/g, '\\$&');
  }

  function foldLine(text) {
    const encoder = new TextEncoder();
    let result = '', bytes = 0;
    for (const char of text) {
      const size = encoder.encode(char).length;
      if (bytes + size > 75) {
        result += '\r\n ';
        bytes = 1;
      }
      bytes += size;
      result += char;
    }
    return result;
  }

  function ics(talk, {floating = false} = {}) {
    // Original calendar samples specify wall-clock minutes without a timezone.
    const eventTime = floating ? value => value.replace(/[-:]/g, '') + '00' : icsTime;
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DC Plus Talks//Seminar//EN',
      'BEGIN:VEVENT', 'UID:' + talk.id + '@dcplustalks.org', 'DTSTAMP:' + icsTime(Date.now()),
      'DTSTART:' + eventTime(talk.start),
    ];
    if (talk.end) lines.push('DTEND:' + eventTime(talk.end));
    const description = [talk.speaker, talk.affiliation, talk.abstract, talk.zoom].filter(Boolean).join('\n\n');
    lines.push('SUMMARY:' + icsText(talk.title), 'DESCRIPTION:' + icsText(description));
    if (!floating) lines.push('URL:' + new URL(talkURL(talk), base).href);
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.map(foldLine).join('\r\n') + '\r\n';
  }

  function el(tag, text, className) {
    const item = document.createElement(tag);
    if (text) item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function link(label, href) {
    const item = el('a', label);
    item.href = href;
    return item;
  }

  function localDateTime(value) {
    return new Date(value).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
    });
  }

  function dateStamp(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  function localDateString(date) {
    return date.toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'});
  }

  function dayContains(talk, date) {
    const start = new Date(talk.start).getTime(), end = talk.end ? Date.parse(talk.end) : start + 1;
    const first = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
    return start < next && end > first;
  }

  function talkURL(talk) {
    return 'talk.html?id=' + encodeURIComponent(talk.id);
  }

  function talkHeading(talk, tag) {
    const heading = el(tag);
    heading.append(link(talk.title, talkURL(talk)));
    return heading;
  }

  function byline(talk) {
    return [talk.speaker, talk.affiliation].filter(Boolean).join(' · ');
  }

  function timeElement(value, className) {
    const time = el('time', localDateTime(value), className);
    time.dateTime = value;
    return time;
  }

  function timeRange(talk) {
    const range = el('div', '', 'talk-meta');
    range.append(timeElement(talk.start));
    if (talk.end) range.append(' – ', timeElement(talk.end));
    return range;
  }

  function abstractParagraphs(talk) {
    return talk.abstract.split(/\n\s*\n/).map(paragraph => el('p', paragraph));
  }

  function talkActions(talk, past) {
    const actions = el('div', '', 'talk-actions');
    for (const [key, label] of Object.entries(resourceLabels)) {
      if (!talk[key] || (past && key === 'zoom')) continue;
      actions.append(link(label, resourceURL(talk[key], key)));
    }
    const calendarTalk = past ? {...talk, zoom: undefined} : talk;
    const download = link('Download .ics', 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics(calendarTalk)));
    download.download = talk.id + '.ics';
    actions.append(download);
    return actions;
  }

  function renderCard(talk, {past = false, heading = 'h3'} = {}) {
    const card = el('article', '', 'talk-card');
    card.append(timeRange(talk), talkHeading(talk, heading), el('p', byline(talk), 'talk-speaker'));
    if (talk.abstract) {
      const details = el('details', '', 'talk-abstract');
      details.append(el('summary', 'Abstract'), ...abstractParagraphs(talk));
      card.append(details);
    }
    card.append(talkActions(talk, past));
    return card;
  }

  function showFeatured(talk) {
    const hero = document.querySelector('.hero-copy');
    const label = el('p', '', 'overline');
    label.append(el('span'), 'Next talk');
    const actions = el('div', '', 'hero-actions');
    const details = link('Talk details', talkURL(talk));
    details.className = 'button button-accent';
    if (talk.zoom) {
      const join = link('Join on Zoom', resourceURL(talk.zoom, 'zoom'));
      join.className = 'button button-accent';
      actions.append(join);
      details.className = 'button button-outline';
    }
    actions.append(details);
    hero.classList.add('featured-talk');
    hero.replaceChildren(label, talkHeading(talk, 'h1'), el('p', byline(talk), 'hero-desc'),
      timeElement(talk.start, 'featured-time'), actions);
  }

  function showHomeSchedule(container, talks) {
    showFeatured(talks[0]);
    const list = el('ul', '', 'upcoming-list');
    for (const talk of talks.slice(0, 3)) {
      const row = el('li');
      row.append(timeElement(talk.start, 'talk-meta'), talkHeading(talk, 'h3'), el('p', byline(talk), 'talk-speaker'));
      list.append(row);
    }
    const all = link('Full schedule', 'next-talk.html');
    all.className = 'full-schedule';
    container.append(list, all);
  }

  function showDetail(container, talk, loaded, now) {
    const title = document.getElementById('talk-title');
    if (!talk) {
      title.textContent = loaded ? 'Talk not found' : 'Talk details unavailable';
      const message = loaded ? 'This link does not match a published talk.' : 'The schedule could not be loaded. Please reload this page.';
      container.replaceChildren(el('p', message));
      const links = el('div', '', 'talk-actions');
      links.append(link('Upcoming talks', 'next-talk.html'), link('Past talks', 'past-talks.html'));
      container.append(links);
    } else {
      title.textContent = talk.title;
      title.after(el('p', byline(talk), 'talk-speaker'), timeRange(talk));
      const past = Date.parse(talk.end || talk.start) <= now;
      container.replaceChildren(talkActions(talk, past));
      if (talk.abstract) container.append(el('h2', 'Abstract'), ...abstractParagraphs(talk));
    }
    document.title = title.textContent + ' · DC Plus Talks';
  }

  function calendarNavigation(buttonLabel, title, handler) {
    const button = el('button', buttonLabel);
    button.type = 'button';
    button.setAttribute('aria-label', title);
    button.addEventListener('click', handler);
    return button;
  }

  function legacyCalendarCard(event, fromArchive) {
    const entry = el('article', '', 'talk-card');
    entry.append(el('h4', event.title + ' (sample)'), el('p', event.startDate + ' · ' + event.startTime + '–' + event.endTime + ' · Time zone unspecified', 'talk-meta'), el('p', event.description));
    const note = el('p', 'The original “' + event.linkText + '” led to the ');
    note.append(link('seminar homepage', event.link), '.');
    entry.append(note);
    const download = link('Download sample .ics', 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics({
      id: 'legacy-sample-' + event.startDate,
      title: event.title + ' (sample)',
      speaker: event.description,
      start: event.startDate + 'T' + event.startTime,
      end: event.endDate + 'T' + event.endTime
    }, {floating: true})));
    download.download = 'sample-' + event.startDate + '.ics';
    const actions = el('div', '', 'talk-actions');
    actions.append(download);
    if (fromArchive) actions.append(link('View in calendar', 'index.html?date=' + event.startDate + '#calendar'));
    entry.append(actions);
    return entry;
  }

  function mountCalendar(section, talks, samples) {
    const today = new Date();
    let selected = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const requested = new URLSearchParams(window.location.search).get('date');
    if (/^\d{4}-\d{2}-\d{2}$/.test(requested || '') && Number.isFinite(zonedInstant(requested + 'T00:00Z'))) {
      selected = new Date(requested + 'T00:00:00');
    }
    if (!section.id && !document.getElementById('calendar')) section.id = 'calendar';
    const header = el('div', '', 'calendar-header');
    const title = el('h2');
    title.setAttribute('aria-live', 'polite');
    const controls = el('div', '', 'calendar-controls');
    function navigate(year, month, day, focus) {
      selected = new Date(year, month, day);
      draw(focus);
    }
    function changeMonth(offset) {
      const last = new Date(selected.getFullYear(), selected.getMonth() + offset + 1, 0).getDate();
      navigate(selected.getFullYear(), selected.getMonth() + offset, Math.min(selected.getDate(), last), false);
    }
    controls.append(
      calendarNavigation('‹', 'Previous month', () => changeMonth(-1)),
      calendarNavigation('Today', 'Show today', () => { const now = new Date(); navigate(now.getFullYear(), now.getMonth(), now.getDate(), false); }),
      calendarNavigation('›', 'Next month', () => changeMonth(1))
    );
    header.append(title, controls);
    const weekdays = el('div', '', 'calendar-weekdays');
    weekdays.setAttribute('aria-hidden', 'true');
    for (const day of dayNames) weekdays.append(el('span', day));
    const grid = el('div', '', 'calendar-grid');
    const info = el('div', '', 'calendar-details');
    info.setAttribute('aria-live', 'polite');
    section.replaceChildren(header, weekdays, grid, info);

    function draw(focus) {
      const year = selected.getFullYear(), month = selected.getMonth();
      title.textContent = selected.toLocaleDateString('en-US', {year:'numeric', month:'long'});
      grid.replaceChildren();
      const offset = new Date(year, month, 1).getDay();
      for (let i = 0; i < offset; i++) grid.append(el('span', '', 'calendar-blank'));
      const last = new Date(year, month + 1, 0).getDate();
      for (let day = 1; day <= last; day++) {
        const date = new Date(year, month, day), stamp = dateStamp(date);
        const real = talks.filter(talk => dayContains(talk, date));
        const legacy = samples.filter(event => event.startDate <= stamp && stamp <= event.endDate);
        const titles = [...real.map(t => t.title), ...legacy.map(e => e.title + ' (sample)')];
        const button = el('button', String(day), 'calendar-day');
        button.type = 'button';
        const active = day === selected.getDate();
        button.tabIndex = active ? 0 : -1;
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('aria-label', [localDateString(date), ...titles].join(' · '));
        if (stamp === dateStamp(new Date())) {
          button.classList.add('is-today');
          button.setAttribute('aria-current', 'date');
        }
        if (titles.length) {
          button.classList.add('has-events');
          button.title = titles.join(' · ');
        }
        button.addEventListener('click', () => navigate(year, month, day, true));
        grid.append(button);
        if (active) {
          if (focus) button.focus();
          info.replaceChildren(el('h3', localDateString(date)));
          for (const talk of real) info.append(renderCard(talk, {past: Date.parse(talk.end || talk.start) <= Date.now(), heading: 'h4'}));
          for (const sample of legacy) info.append(legacyCalendarCard(sample, false));
          if (!titles.length) info.append(el('p', 'No talks scheduled for this day.'));
        }
      }
    }
    grid.addEventListener('keydown', event => {
      const steps = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7, Home:-selected.getDay(), End:6-selected.getDay()};
      if (!(event.key in steps)) return;
      event.preventDefault();
      navigate(selected.getFullYear(), selected.getMonth(), selected.getDate() + steps[event.key], true);
    });
    draw(false);
  }

  function legacyGroup(title) {
    const details = el('details', '', 'legacy-group');
    details.append(el('summary', title));
    return details;
  }

  function renderLegacy(container, legacy) {
    container.replaceChildren();
    for (const group of legacy.archive) {
      const details = legacyGroup('Past talks · ' + group.season);
      const list = el('ul', '', 'legacy-list');
      for (const item of group.entries) list.append(el('li', item));
      details.append(list);
      container.append(details);
    }
    const next = legacyGroup('Next talk sample');
    const item = legacy.next;
    next.append(el('h3', item.title), el('p', item.date + ' · ' + item.time), el('p', item.speaker), el('p', 'Abstract: ' + item.abstract), el('p', 'Original joining text: ' + item.how_to_join));
    const calendar = legacyGroup('Calendar samples');
    for (const event of legacy.calendar) calendar.append(legacyCalendarCard(event, true));
    container.append(next, calendar);
  }

  async function readData(file) {
    const response = await fetch(new URL('data/' + file + '.json', base));
    if (!response.ok) throw Error('Unable to read ' + file);
    return response.json();
  }

  function empty(message, detail, target, label) {
    const section = el('div', '', 'schedule-empty');
    section.append(el('h3', message), el('p', detail));
    if (target) section.append(link(label, target));
    return section;
  }

  async function mount() {
    const home = document.querySelector('#home-upcoming'), next = document.querySelector('#next-talks');
    const past = document.querySelector('#past-talks'), legacy = document.querySelector('#legacy-talks');
    const detail = document.querySelector('#talk-detail');
    const calendars = [...document.querySelectorAll('[data-calendar]')];
    if (!home && !next && !past && !legacy && !detail && !calendars.length) return;
    const [official, historical] = await Promise.allSettled([
      readData('talks'), (legacy || calendars.length) ? readData('legacy') : null
    ]);
    let records = [], omitted = 0;
    const loaded = official.status === 'fulfilled' && Array.isArray(official.value);
    if (loaded) {
      const ids = new Set();
      for (const talk of official.value) {
        try { records.push(validateTalk(talk, ids)); }
        catch (error) { omitted++; console.error('Talk data:', error.message); }
      }
    }
    const now = Date.now();
    if (detail) {
      const id = new URLSearchParams(window.location.search).get('id');
      showDetail(detail, records.find(talk => talk.id === id), loaded, now);
      return;
    }
    const {upcoming, past: previous} = divideTalks(records, now);
    for (const [container, entries] of [[home, upcoming], [next, upcoming], [past, previous]]) {
      if (!container) continue;
      container.replaceChildren();
      if (!loaded) {
        container.append(el('p', 'The talk schedule could not be loaded. Please reload this page.'));
        continue;
      }
      if (omitted) container.append(el('p', 'Some entries could not be loaded.'));
      if (container === home && entries.length) {
        showHomeSchedule(home, entries);
      } else {
        for (const talk of entries) container.append(renderCard(talk, {past: container === past}));
      }
      if (entries.length || omitted) continue;
      if (container === past) container.append(empty('No confirmed past talks', 'The examples published on the original website are preserved below.'));
      else container.append(empty('Next talk to be announced', 'The date, speaker and joining details will appear here when confirmed.', 'past-talks.html', 'Browse the archive'));
    }
    const historicalLoaded = historical.status === 'fulfilled' && Array.isArray(historical.value?.calendar);
    if (legacy) {
      if (historicalLoaded) renderLegacy(legacy, historical.value);
      else legacy.replaceChildren(el('p', 'The original site entries could not be loaded. Please reload this page.'));
    }
    for (const section of calendars) {
      mountCalendar(section, records, historicalLoaded ? historical.value.calendar : []);
      if (!loaded || !historicalLoaded || omitted) section.append(el('p', 'Some calendar entries could not be loaded.'));
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {validateTalk, divideTalks, dayContains, resourceURL, ics};
  } else {
    mount();
  }
})();
