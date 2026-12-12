# DC Plus Talks

DC Plus Talks is an online seminar series in distributed computing and related areas. Organizers can announce a seminar, reschedule it and add its materials by editing one file. [Website](https://dcplustalks.github.io/) · [Talk data](data/talks.json)

## Plan the first few talks

Start by agreeing on dates with two or three speakers. Publish each confirmed talk as soon as you have its title, speaker and start time. Announce a monthly schedule once the speakers and organizers can commit to it.

Before each talk, share its permanent page with the speaker and audience. Copy the link from the talk title on the schedule. Its address is `https://dcplustalks.github.io/talk.html?id=<id>`, where `<id>` is the talk’s ID in the data file. Listeners can subscribe to the seminar calendar from the [Audience guide](https://dcplustalks.github.io/instructions-audience.html#subscribe), so every talk appears in their own calendar, or add the [RSS feed](https://dcplustalks.github.io/announcements.xml) to a feed reader. If the organizers set up a mailing list, include the same talk page in reminder emails.

Ask the speaker in advance whether you may record the talk and which materials you may share publicly. Afterward, add the approved slides and recording to the existing entry so the link in the original announcement still works.

## Announce a talk on GitHub

1. Open the talk data above and select the pencil icon. The file is a JSON list. For the first talk, replace `[]` with the example below and fill in the confirmed details. For subsequent talks, insert another `{ ... }` object inside the list, with a comma between neighboring objects.
2. Give the talk a unique `id` made from lowercase letters, digits and hyphens. Keep it when you correct details or reschedule the event.
3. Include the UTC offset for the **date of the talk** in both timestamps. For example, `14:00` in Chicago uses `-06:00` in January and `-05:00` in July. You can also use UTC, such as `2027-01-20T20:00:00Z`. The schedule displays the corresponding time in each visitor’s time zone.
4. Review the diff, choose **Commit changes**, and either commit to `main` or create a branch and merge its pull request. Once Pages publishes the update, check the event on the site and open its resource links.

```json
[
  {
    "id": "example-seminar",
    "title": "Replace with the confirmed title",
    "speaker": "Speaker name",
    "affiliation": "University or institute",
    "speaker_url": "https://example.org/speaker-homepage",
    "start": "2027-01-20T14:00:00-06:00",
    "end": "2027-01-20T15:00:00-06:00",
    "abstract": "Paste the speaker’s abstract here.",
    "bio": "One or two sentences about the speaker."
  }
]
```

`id`, `title`, `speaker` and `start` are required. On the talk page, `speaker_url` (a public HTTPS address) links the speaker’s name, and `bio` appears under **About the speaker**. Delete either line if you don’t have it. To split an abstract or bio into paragraphs, put `\n\n` between them. An `end` later than `start` keeps the talk on the upcoming schedule through the session. With just a start time, the talk moves into the archive at that instant. To enter a historical talk, use its actual past date. The homepage, schedule, calendar, archive, talk pages and RSS announcements all use the same file.

## Zoom, calendar, slides and recordings

Add an optional field to the same talk object when its destination is ready. JSON uses double quotes around names and values. Omit a field until you have the link.

| Field | What to enter |
| --- | --- |
| `zoom` | The public HTTPS invitation or registration link for this session. The site shows it as **Join on Zoom** until the talk ends. |
| `calendar` | A public HTTPS event page, if the organizers already have one. The site labels it **Event page**. Whether or not you add one, visitors can add any upcoming talk to Google Calendar or download an `.ics` file for Outlook and Apple Calendar. A talk without an `end` is added to Google Calendar as one hour long. |
| `slides` | A public HTTPS slide deck or a repository path such as `materials/example-seminar.pdf`. |
| `recording` | A public HTTPS video page or a repository path to the recording. Check that the intended audience can open it. |

For a local slide deck, upload it with GitHub’s **Add file → Upload files** and use its exact path and capitalization. To reschedule, edit `start` and `end` together and update any external event in its own calendar. Subscribers to the [seminar calendar](https://dcplustalks.github.io/talks.ics) receive the change when their calendar app next refreshes, which can take several hours. The seminar calendar shows a talk without an `end` as one hour long. People who downloaded a single talk’s `.ics` file may need to update their calendar entry.

## Other updates

| To change | Edit |
| --- | --- |
| Organizer names, affiliations and contact pages | [Organizers page](credits.html) |
| Audience instructions and the series recording channel | [Audience guide](instructions-audience.html) |
| Speaker guidance | [Speaker guide](instructions-speakers.html) |
| Destination for talk suggestions | [Suggestion page](suggest-talk.html) |
| Link previews in chat apps and social media | The `og:` tags in each page’s `<head>` and the image `assets/social-card.jpg`. The image address is absolute, so update it if the site moves to another domain. |

The legacy Google Form and `@DSSeminars` YouTube channel both returned HTTP 404 during migration. Their original addresses are preserved alongside organizer contact options. Once an organizer supplies a replacement, update the corresponding page above, open the destination while signed out, and update its availability note. [Original form](https://docs.google.com/forms/d/e/1FAIpQLSeLefYUA6gcB1DFDhkkFSoitjHY0LnfzS9EN3POqUARfpvCbw/viewform?usp=dialog) · [Original channel](https://www.youtube.com/@DSSeminars)

## Preview, check and publish

From the repository’s top-level directory, run the tests with a current Node.js LTS release. The tests use Node’s built-in test runner and require no package installation.

```sh
node --test
```

For a local preview of the HTML pages, serve the repository with Python 3 so the browser can load the JSON files. GitHub Pages renders the RSS feed and the seminar calendar (`talks.ics`) with Jekyll during deployment, so the local preview shows them as unrendered templates.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [local preview](http://127.0.0.1:8000/). Find the talk in the schedule or archive and select it in its calendar month. Open its Google Calendar link and import its `.ics` file to check the date and time. Check the narrow-screen layout as well. Stop the server with `Ctrl+C`.

GitHub Pages serves the repository root. Under **Settings → Pages → Build and deployment**, the source is **Deploy from a branch**, branch `main`, folder `/(root)`. A push or merge to `main` triggers publication. Check the latest **pages build and deployment** run in **Actions**, then check the [public site](https://dcplustalks.github.io/), the [published RSS feed](https://dcplustalks.github.io/announcements.xml) and the [seminar calendar](https://dcplustalks.github.io/talks.ics).

## Migration record

The original public site contained the series introduction, participation and speaker guides, two organizer profiles, calendar and suggestion form. Its talk listings consisted of demonstration entries. The historical data preserves all 12 archive rows, including repeated entries under 2025–2026 (2), 2024–2025 (6) and 2023–2024 (4), plus the single next-talk example and both calendar examples. The original archive supplied no named speakers for those talks, slides, individual recordings or working Zoom invitations. The verified talk list starts empty. Organizers can publish the first confirmed event using the example above. The demonstration entries stay in the legacy data file for reference. The site no longer displays them. [Legacy data](data/legacy.json) · [Original site](https://dcplustalks.org/) · [Source at migration](https://github.com/aayush714/seminar-site/tree/1d5d4381e5d21f203f0864649b003fbbf7b20725)
