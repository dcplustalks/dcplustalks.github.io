(() => {
  'use strict';

  const talkFields = new Set(['id', 'title', 'speaker', 'start', 'end', 'affiliation', 'speaker_url', 'bio', 'abstract', 'zoom', 'slides', 'recording', 'calendar']);
  const resourceLabels = {zoom: 'Join on Zoom', slides: 'Slides', recording: 'Recording', calendar: 'Event page'};
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const timeOptions = {weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'};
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
    for (const key of [...Object.keys(resourceLabels), 'speaker_url']) {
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

  function talkURL(talk) {
    return 'talk.html?id=' + encodeURIComponent(talk.id);
  }

  function byline(talk) {
    return [talk.speaker, talk.affiliation].filter(Boolean).join(' · ');
  }

  function ics(talk) {
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DC Plus Talks//Seminar//EN',
      'BEGIN:VEVENT', 'UID:' + talk.id + '@dcplustalks.org', 'DTSTAMP:' + icsTime(Date.now()),
      'DTSTART:' + icsTime(talk.start),
    ];
    if (talk.end) lines.push('DTEND:' + icsTime(talk.end));
    const description = [talk.speaker, talk.affiliation, talk.abstract, talk.zoom].filter(Boolean).join('\n\n');
    lines.push('SUMMARY:' + icsText(talk.title), 'DESCRIPTION:' + icsText(description),
      'URL:' + new URL(talkURL(talk), base).href, 'END:VEVENT', 'END:VCALENDAR');
    return lines.map(foldLine).join('\r\n') + '\r\n';
  }

  function googleCalendarURL(talk) {
    // Google Calendar requires an end time, so a talk without one is entered as one hour long.
    const end = talk.end || Date.parse(talk.start) + 3600000;
    const details = [byline(talk), new URL(talkURL(talk), base).href, talk.zoom && 'Zoom: ' + talk.zoom].filter(Boolean).join('\n\n');
    const query = new URLSearchParams({action: 'TEMPLATE', text: talk.title, dates: icsTime(talk.start) + '/' + icsTime(end), details});
    return 'https://calendar.google.com/calendar/render?' + query;
  }

  // "Thu, Dec 17, 2026, 2:00 – 3:00 PM CST": a shared date appears once. Without timeZone, the visitor's zone is used.
  function timeText(talk, timeZone) {
    const format = new Intl.DateTimeFormat('en-US', {...timeOptions, timeZone});
    const start = new Date(talk.start);
    if (!talk.end) return format.format(start);
    const end = new Date(talk.end);
    return format.formatRange ? format.formatRange(start, end) : format.format(start) + ' – ' + format.format(end);
  }

  function el(tag, text, className) {
    const item = document.createElement(tag);
    if (text) item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function link(label, href, className) {
    const item = el('a', label, className);
    item.href = href;
    return item;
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

  function talkHeading(talk, tag) {
    const heading = el(tag);
    heading.append(link(talk.title, talkURL(talk)));
    return heading;
  }

  function timeRange(talk, className = 'talk-meta') {
    const time = el('time', timeText(talk), className);
    time.dateTime = talk.start;
    return time;
  }

  function paragraphs(text) {
    return text.split(/\n\s*\n/).map(paragraph => el('p', paragraph));
  }

  // "Speaker · Affiliation"; on the talk page the name links to the speaker's homepage when one is given.
  function speakerLine(talk, linked = false) {
    const line = el('p', '', 'talk-speaker');
    line.append(linked && talk.speaker_url ? link(talk.speaker, resourceURL(talk.speaker_url, 'speaker_url')) : talk.speaker);
    if (talk.affiliation) line.append(' · ' + talk.affiliation);
    return line;
  }

  // Returns the resource links and, for talks still to come, the add-to-calendar links.
  function talkActions(talk, past, prominent = false) {
    const blocks = [];
    const resources = el('div', '', 'talk-actions');
    for (const [key, label] of Object.entries(resourceLabels)) {
      if (!talk[key] || (past && key === 'zoom')) continue;
      const style = prominent ? (key === 'zoom' ? 'button button-solid' : 'button button-quiet') : '';
      resources.append(link(label, resourceURL(talk[key], key), style));
    }
    if (resources.childElementCount) blocks.push(resources);
    if (!past) {
      const calendars = el('div', '', 'add-calendar');
      const google = link('Google Calendar', googleCalendarURL(talk));
      google.target = '_blank';
      google.rel = 'noopener';
      const file = link('Outlook / Apple (.ics)', 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics(talk)));
      file.download = talk.id + '.ics';
      calendars.append(el('span', 'Add to calendar:'), google, file);
      blocks.push(calendars);
    }
    return blocks;
  }

  function renderCard(talk, {past = false, heading = 'h3'} = {}) {
    const card = el('article', '', 'talk-card');
    card.append(timeRange(talk), talkHeading(talk, heading), speakerLine(talk));
    if (talk.abstract) {
      const details = el('details', '', 'talk-abstract');
      details.append(el('summary', 'Abstract'), ...paragraphs(talk.abstract));
      card.append(details);
    }
    card.append(...talkActions(talk, past));
    return card;
  }

  function showFeatured(talk) {
    const hero = document.querySelector('.hero-copy');
    const label = el('p', '', 'overline');
    label.append(el('span'), 'Next talk');
    const actions = el('div', '', 'hero-actions');
    const details = link('Talk details', talkURL(talk), 'button button-accent');
    if (talk.zoom) {
      actions.append(link('Join on Zoom', resourceURL(talk.zoom, 'zoom'), 'button button-accent'));
      details.className = 'button button-outline';
    }
    actions.append(details);
    hero.classList.add('featured-talk');
    // First-time visitors still learn what the series is while a talk replaces the introduction.
    const series = el('p', 'DC Plus Talks is an online seminar series on distributed computing and related areas, bringing research talks to a global audience.', 'hero-series');
    hero.replaceChildren(label, talkHeading(talk, 'h1'), el('p', byline(talk), 'hero-desc'),
      timeRange(talk, 'featured-time'), actions, series);
  }

  // The hero features the next talk, so the schedule beside it lists the talks after that one.
  function showHomeSchedule(container, talks) {
    showFeatured(talks[0]);
    const heading = document.querySelector('.schedule-heading .section-title');
    if (heading) heading.textContent = 'Later talks';
    const later = talks.slice(1, 4);
    if (later.length) {
      const list = el('ul', '', 'upcoming-list');
      for (const talk of later) {
        const row = el('li');
        row.append(timeRange(talk), talkHeading(talk, 'h3'), speakerLine(talk));
        list.append(row);
      }
      container.append(list);
    } else {
      container.append(el('p', 'Further talks will be listed here once they are confirmed.', 'schedule-note'));
    }
    container.append(link('Full schedule', 'next-talk.html', 'full-schedule'));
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
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const note = el('p', 'Shown in your time zone' + (zone ? ' (' + zone.replace(/_/g, ' ') + ')' : '') + '.', 'time-note');
      title.after(speakerLine(talk, true), timeRange(talk), note);
      const past = Date.parse(talk.end || talk.start) <= now;
      container.replaceChildren(...talkActions(talk, past, true));
      if (talk.abstract) container.append(el('h2', 'Abstract'), ...paragraphs(talk.abstract));
      if (talk.bio) container.append(el('h2', 'About the speaker'), ...paragraphs(talk.bio));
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

  // Opens on the day of the next talk (or today when none is scheduled), unless ?date=YYYY-MM-DD asks for another day.
  function mountCalendar(section, talks, next) {
    const first = next ? new Date(next.start) : new Date();
    let selected = new Date(first.getFullYear(), first.getMonth(), first.getDate());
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
        const date = new Date(year, month, day);
        const scheduled = talks.filter(talk => dayContains(talk, date));
        const titles = scheduled.map(talk => talk.title);
        const button = el('button', String(day), 'calendar-day');
        button.type = 'button';
        const active = day === selected.getDate();
        button.tabIndex = active ? 0 : -1;
        button.setAttribute('aria-pressed', String(active));
        button.setAttribute('aria-label', [localDateString(date), ...titles].join(' · '));
        if (dateStamp(date) === dateStamp(new Date())) {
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
          for (const talk of scheduled) info.append(renderCard(talk, {past: Date.parse(talk.end || talk.start) <= Date.now(), heading: 'h4'}));
          if (!scheduled.length) info.append(el('p', 'No talks scheduled for this day.'));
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
    const past = document.querySelector('#past-talks'), detail = document.querySelector('#talk-detail');
    const calendars = [...document.querySelectorAll('[data-calendar]')];
    if (!home && !next && !past && !detail && !calendars.length) return;
    let data = null;
    try { data = await readData('talks'); }
    catch (error) { console.error('Talk data:', error.message); }
    const loaded = Array.isArray(data), records = [], ids = new Set();
    let omitted = 0;
    for (const talk of loaded ? data : []) {
      try { records.push(validateTalk(talk, ids)); }
      catch (error) { omitted++; console.error('Talk data:', error.message); }
    }
    const now = Date.now();
    if (detail) {
      const id = new URLSearchParams(window.location.search).get('id');
      showDetail(detail, records.find(talk => talk.id === id), loaded, now);
      return;
    }
    const {upcoming, past: previous} = divideTalks(records, now);
    const pending = 'The date, speaker and joining details will appear here when confirmed.';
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
      if (container === past) container.append(empty('No past talks yet', 'Talks will appear here after they take place, with any published slides and recordings.'));
      else if (previous.length) container.append(empty('Next talk to be announced', pending, 'past-talks.html', 'Browse past talks'));
      else container.append(empty('Next talk to be announced', pending));
    }
    // While the archive is empty, the homepage's second button suggests a talk instead.
    const archiveLink = document.querySelector('[data-archive-link]');
    if (archiveLink && loaded && !previous.length) {
      archiveLink.textContent = 'Suggest a talk';
      archiveLink.href = 'suggest-talk.html';
    }
    for (const section of calendars) {
      mountCalendar(section, records, upcoming[0]);
      if (!loaded || omitted) section.append(el('p', 'Some calendar entries could not be loaded.'));
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {validateTalk, divideTalks, dayContains, resourceURL, ics, googleCalendarURL, timeText};
  } else {
    mount();
  }
})();
