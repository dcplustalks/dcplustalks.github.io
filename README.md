# DC Plus Talks

Each seminar has one Markdown file in [_talks](_talks/). GitHub Pages uses it for the [website](https://dcplustalks.github.io/), the talk’s permanent page and share preview, the [series calendar](https://dcplustalks.github.io/talks.ics) and the [RSS feed](https://dcplustalks.github.io/announcements.xml).

## Announce a talk from GitHub

1. Agree on the title, speaker and time. For a new series, it can help to confirm two or three speakers before advertising a regular schedule.
2. Open [_talks](_talks/) on GitHub, select **Add file → Create new file**, and choose a short filename using lowercase letters, digits and hyphens, such as `speaker-short-topic.md`. Keep the filename when a talk is rescheduled.
3. Paste the template below, including both lines of three hyphens. Replace the example values. The required fields are `title`, `speaker` and `start`. Omit any optional fields whose values you do not yet have.
4. Commit to `main` or merge a pull request. Once the Pages deployment succeeds, open the talk from the schedule and share its address. For the example filename, the permanent path is `/talks/speaker-short-topic/`. The same link works before and after the talk.

```yaml
---
title: "Replace with the confirmed title"
speaker: "Speaker name"
affiliation: "University or institute"
start: "2027-01-20T14:00:00-06:00"
end: "2027-01-20T15:00:00-06:00"
abstract: |
  Paste the speaker's abstract here.

  Separate paragraphs with a blank line.
---
```

Quote times and include the UTC offset for the event date, or use UTC with a trailing `Z`. For example, Chicago uses `-06:00` in January and `-05:00` in July. The static talk page gives UTC and the browser displays the visitor’s local time. An `end` keeps the event on the upcoming list through the session. Without one, the website archives it at the start time. The series calendar and Google Calendar link use a one-hour duration when the end time is unknown.

## Add materials or reschedule

| Optional field | What to enter |
| --- | --- |
| `speaker_url` | The speaker’s public HTTPS homepage. |
| `bio` | A short speaker biography. Use the same multiline format as the abstract. |
| `zoom` | The public HTTPS invitation or registration page. |
| `calendar` | An existing public HTTPS event page. Visitors can also add an upcoming event to Google Calendar or download it as an iCalendar file. |
| `slides`, `recording` | A public HTTPS link or a repository path such as `materials/speaker-short-topic.pdf`. To upload a file, use **Add file → Upload files**. |

Before the talk, share its permanent page and agree with the speaker on recording and public distribution. Afterward, add the approved slides or recording to the same file. To reschedule, change `start` and `end` together and update any separately managed external event. Subscribed calendar apps pick up changes on their next refresh. A one-off download may need to be imported again.

## Announcements and contact

- **Email announcements.** After publishing or rescheduling a talk, an owner or manager sends the title, speaker, date, time zone and permanent talk URL to `dcplustalks-announce@googlegroups.com`. Publishing a talk updates the site, calendar and RSS automatically. Email delivery starts when an organizer sends the announcement. Use **People → Members** in [DC Plus Talks Announcements](https://groups.google.com/g/dcplustalks-announce) to give a fellow organizer the Manager role. Visitors can subscribe or unsubscribe themselves. If the group address changes, update `email_signup_url` in [_config.yml](_config.yml) and the two email links in the [audience guide](instructions-audience.html).
- **Calendar and RSS.** Both are generated at publication from the talk files. The [audience guide](instructions-audience.html) has calendar and reader instructions. The JSON at `/data/talks.json` is generated for the browser.
- **Speaker and topic suggestions.** The [suggestion page](suggest-talk.html) links to the public Google Form. In Google Drive, open **DC Plus Talks — Speaker and topic suggestions** and choose **Responses** to review nominations. In the Responses menu, enable **Get email notifications for new responses** if desired. To hand over maintenance, give the next organizer editor access through **Share**. If the form is replaced, publish it for **Anyone with the link**, copy its responder link into the suggestion page, and open it in a signed-out window before publishing the site.
- **Contact details.** Edit [Organizers](credits.html), [Suggest a talk](suggest-talk.html) and the [speaker guide](instructions-speakers.html) if the contact changes. Gopal Pandurangan’s published address is in the [University of Houston directory](https://ddi.uh.edu/people/gopal-pandurangan).
- **Sharing.** The talk layout builds each page’s title, description and Open Graph tags into the HTML. The series image is `assets/social-card.jpg`.

## Preview, test and publish

GitHub builds from the root of `main` using Jekyll. Organizers can make ordinary updates entirely in GitHub. For a local check with Jekyll 3.10 and a current Node.js installation, run these commands from the repository root.

```sh
jekyll build
node --test
jekyll serve
```

Open the [local preview](http://127.0.0.1:4000/). Inspect the talk page at a narrow viewport, click its materials, and check the rendered calendar and RSS. To check a build in another directory, run `DCPLUS_SITE_DIR=/path/to/build node --test`. Stop the preview with Ctrl+C.

Under **Settings → Pages**, the source is **Deploy from a branch**, branch `main`, folder `/(root)`. After pushing, check **Actions → pages build and deployment**, then open the public site.

## Migration notes

The original site contained the participation guides, organizer list, calendar and suggestion form. Its archive included 12 demonstration rows across three academic years, one next-talk example and two calendar examples. The original content is preserved in [repository history](https://github.com/dcplustalks/dcplustalks.github.io/blob/b84ccb54119c95bda0015b92005dfc76b1ace314/data/legacy.json). Only confirmed seminars appear in the public schedule and archive. The legacy suggestion form and recordings channel returned 404 during migration. [Original source at migration](https://github.com/aayush714/seminar-site/tree/1d5d4381e5d21f203f0864649b003fbbf7b20725)
