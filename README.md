# DC Plus Talks

Each seminar has one Markdown file in [_talks](_talks/). GitHub Pages uses it for the [website](https://dcplustalks.github.io/), the talk’s permanent page and share preview, the [series calendar](https://dcplustalks.github.io/talks.ics) and the [RSS feed](https://dcplustalks.github.io/announcements.xml).

## Announce a talk from GitHub

1. Agree on the title, speaker and time. For a new series, it can help to confirm two or three speakers before advertising a regular schedule.
2. Open [_talks](_talks/) on GitHub, select **Add file → Create new file**, and choose a short filename using lowercase letters, digits and hyphens, such as `speaker-short-topic.md`. Keep the filename when a talk is rescheduled.
3. Paste the template below, including both lines of three hyphens. Replace the example values. The required fields are `title`, `speaker` and `start`. Omit any optional fields whose values you do not yet have.
4. Commit to `main` or merge a pull request. Once the Pages deployment succeeds, open the talk from the schedule and select **Copy link** near its title. If your browser blocks clipboard access, copy the address from **Permanent link**. For the example filename, the permanent path is `/talks/speaker-short-topic/`. The same link works before and after the talk.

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

Quote times and include the UTC offset for the event date, or use UTC with a trailing `Z`. For example, Chicago uses `-06:00` in January and `-05:00` in July. The static talk page gives UTC and the browser displays the visitor’s local time. Set `end` when the scheduled duration differs from one hour. When you omit it, the schedule, Zoom button and calendar entries use one hour from `start`. Visitors can join through the scheduled session.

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

**Sending an announcement is a separate step.** Publishing a talk on GitHub updates the site, calendar and RSS. To email subscribers after announcing, rescheduling or cancelling a talk, follow these steps.

1. Open the published talk and use **Copy link**. Include the title, speaker, date, time zone and permanent link in the message. For a change, make the new time or cancellation clear in the subject.
2. In the [DC Plus Talks dashboard](https://dcplustalks.substack.com/publish/home), choose **Create** and write a post. Preview it, check that the audience includes free subscribers and that email delivery is selected, then publish. Link to the talk page for current joining details. Leave private Zoom credentials out of public posts.
3. If the [original Google Group](https://groups.google.com/g/dcplustalks-announce) still has readers, have a group owner or manager send them the same update at `dcplustalks-announce@googlegroups.com`. The lists are independent. Let readers opt into the new list themselves. Keep their addresses and all subscriber exports out of GitHub.

### Maintaining email signup

The [homepage](https://dcplustalks.github.io/#email-announcements) and [audience guide](https://dcplustalks.github.io/instructions-audience.html#email-announcements) use [one shared form](_includes/email-signup.html). Substack handles the addresses, confirmation and unsubscribe links. The site uses no API key or mailing database.

- **Settings.** Keep [email confirmation](https://support.substack.com/hc/en-us/articles/23248358108692) enabled under **Settings → Emails**. Edit the welcome email there. Leave paid subscriptions and pledges off. Manage readers under **Audience → Subscribers**.
- **Changing the publication.** Set `substack_url` in [_config.yml](_config.yml) to its public origin without a trailing slash. The form uses [Substack’s embed](https://support.substack.com/hc/en-us/articles/360041759232) and links to the hosted signup page if the embed is blocked. Update the dashboard link above and check the tests. Clear the setting to show calendar signup instead. The `google_group` setting only supplies the original list’s unsubscribe address.
- **Checking signup.** In a private browser, try the form with an organizer-controlled test address. Check the inbox before submitting again if another tab opens. Follow the confirmation link, check for the welcome email, then test its unsubscribe link. Avoid sending a test post to the full list.

### Other updates

- **Organizers and website maintainer.** Edit the `organizers` list and the separate `website_maintainer` entry at the top of [credits.html](credits.html). Each person has a name, affiliation and public HTTPS homepage. At handover, replace the three fields under `website_maintainer`. This updates the public credit only. Manage GitHub permissions separately. Keep personal forwarding addresses private.
- **Inbox filters.** The contact, speaker and suggestion links prefill “DC Plus Talks inquiry”, “DC Plus Talks slides” and “DC Plus Talks suggestion”. Keep Gmail’s global forwarding off. Use [a separate filter for each verified destination](https://support.google.com/mail/answer/10957?hl=en) and review the inbox for messages with different subjects. Keep these filters in sync with the links and remove departing recipients’ filters and forwarding addresses at handover.
- **Schedule.** [Upcoming talks](https://dcplustalks.github.io/next-talk.html) lists scheduled talks. The [homepage calendar](https://dcplustalks.github.io/#calendar) marks talk dates. Select a date to open or close its details. To link to an expanded day, use `https://dcplustalks.github.io/?date=YYYY-MM-DD#calendar` with the visitor’s local date. Share the permanent talk page for audiences across time zones.
- **Calendar and RSS.** Both are generated at publication from the talk files. The [audience guide](instructions-audience.html) has calendar and reader instructions. The JSON at `/data/talks.json` is generated for the browser.
- **Series inbox.** Check `dcplustalks@gmail.com` for questions, slides and suggestions, especially before a talk. The [Contact page](https://dcplustalks.github.io/credits.html#contact), [speaker guide](instructions-speakers.html) and [suggestion page](suggest-talk.html) all use `contact_email` in [_config.yml](_config.yml). If it changes, also update the Substack welcome email.
- **Sharing.** The talk layout builds each page’s title, description and Open Graph tags into the HTML. The series image is `assets/social-card.jpg`.

## Speaker and topic suggestions

In Google Drive, open **DC Plus Talks — Speaker and topic suggestions** and choose **Responses**. To receive alerts, select **More → Get email notifications for new responses**. Use the submitter’s email for follow-up only. Visitors [subscribe to announcements](https://dcplustalks.github.io/instructions-audience.html#email-announcements) separately.

In **Settings → Responses → Collect email addresses**, keep [Responder input](https://support.google.com/docs/answer/139706?hl=en) selected. It requires a typed email on every path without requiring Google sign-in. Google checks the format only. The first question uses [Go to section based on answer](https://support.google.com/docs/answer/141062?hl=en). Each choice should lead to its own section and then to **Submit form**.

| Choice | Required in that section | Optional |
| --- | --- | --- |
| Recommend a speaker | Speaker’s name, affiliation and public work email or homepage | Topic and reason for the recommendation |
| Nominate yourself | Name, affiliation, proposed title or topic and a brief description | — |
| Suggest a topic | Research topic | Why the topic interests you |

Publish for **Anyone with the link** as a responder. Keep **Limit to 1 response** and **View results summary** off. To add a reviewer, give their account **Editor** access in **Share**. Restrict editors and access to any linked spreadsheet to the organizers reviewing suggestions. After changes, open the [suggestion page](https://dcplustalks.github.io/suggest-talk.html) while signed out and check all three paths. Update [the page text and form link](suggest-talk.html) if the questions or URL change.

## YouTube and Bluesky

- **Announcements.** Once the talk page is live, use **Copy link** and post the permanent link, title, speaker and time with time zone on [Bluesky](https://bsky.app/profile/dcplustalks.bsky.social). If a talk moves, post the new time with the same link. Publishing on GitHub does not post to social media.
- **Recordings.** With the speaker’s permission, publish the video on the [DC Plus Talks YouTube channel](https://www.youtube.com/@dcplustalks). Put the talk page in the video description. Open the video while signed out, then add its individual watch URL to `recording` in the talk’s Markdown file. Check the **Recording** link on the published talk page.
- **Changing accounts.** Edit `contact_email`, `youtube_url` or `bluesky_url` in [_config.yml](_config.yml) and update the corresponding link in this guide. Rebuild and check the [shared footer](_includes/footer.html), the [audience guide](instructions-audience.html) and [Contact](credits.html). The footer uses inline [Simple Icons](https://github.com/simple-icons/simple-icons) and loads no social media scripts.

## When an organizer leaves

Start before the outgoing organizer loses access. Confirm each service separately. Keep passwords, recovery codes and private contact details out of the repository and GitHub issues.

- **Series inbox.** In Gmail on a computer, open **Settings → See all settings → Accounts and Import → Grant access to your account → Add another account**. A [Gmail delegate](https://support.google.com/mail/answer/138350?hl=en) can read, send and delete mail. Invite only the organizer responsible for the mailbox. Confirm they can open it from their own account, then remove departing delegates. Delegation leaves Google account ownership unchanged. The account holder should also review [recovery options](https://support.google.com/accounts/answer/183723?hl=en). If the inbox will no longer be maintained, set up a replacement and update `contact_email` before departure.
- **YouTube.** In **YouTube Studio → Settings → Permissions → Invite**, give the successor [Editor access](https://support.google.com/youtube/answer/9481328?hl=en) for uploading and publishing, or **Manager** if they also manage access. Have them accept and verify the channel in Studio. Studio permissions alone do not transfer ownership. If ownership must change, check whether the channel uses a Brand Account and follow [YouTube’s ownership instructions](https://support.google.com/youtube/answer/4628007?hl=en). A new Brand Account owner must wait seven days before becoming primary owner.
- **Bluesky.** Designate one organizer to post. [Bluesky’s terms](https://bsky.social/about/support/tos) prohibit sharing accounts. Before that person leaves, contact [Bluesky support](https://bsky.social/about/support) about changing the representative. If a new profile is needed, verify it and update `bluesky_url`. Check that the footer and audience guide both open the correct profile.

- **Substack.** In **Settings → Team**, invite organizers using their own accounts. A [Contributor](https://support.substack.com/hc/en-us/articles/360039016832) can publish announcements. Give **Admin** only to someone who needs full control of settings. To change owners, the current owner opens **Settings → Danger Zone → [Transfer ownership](https://support.substack.com/hc/en-us/articles/46921770696340)**, enters the successor’s email and confirms the request by email. The successor must accept their email invitation within six hours. Verify access to settings, subscribers and drafts before removing the outgoing organizer. Keeping the same publication preserves the signup links.
- **Original Google Group.** Have the successor join the existing group. As a current owner, open **People → Members** and set the successor’s **Role** to **Owner**. Ask them to sign in and confirm they can open **Group settings** and see their Owner role. You can then leave the group. Subscribers keep their memberships. [Google Groups roles](https://support.google.com/groups/answer/2464975)
- **Suggestion form.** Share the form with the successor as an **Editor**. In **Share**, open the menu beside their name and select **Transfer ownership**. For a transfer between personal Google accounts, the successor must accept the invitation. Have them check their **Owner** role, open **Responses** and enable new-response alerts under their own account. If a response spreadsheet is linked, hand it over separately. [Google Forms ownership](https://support.google.com/docs/answer/2917111)
- **If moving the form from a personal account to a school or work account.** Google blocks direct ownership transfers between these account types. Have the successor create a copy in their account and publish it for **Anyone with the link**. Update the responder URL on the [suggestion page](suggest-talk.html) and open the deployed form while signed out. Once the new form is live, close the old form to submissions and include the new public link in its closed-form message. Export any earlier nominations from the old form using **Responses → More → Download responses (.csv)**. Share the archive privately with the incoming organizers and confirm they can read it. [Drive ownership restrictions](https://support.google.com/drive/answer/2494892) · [Manage form responses](https://support.google.com/docs/answer/139706)
- **Website.** Have a repository administrator give the successor access under their own GitHub account. For routine updates, confirm they can merge an update to `main` and view its deployment under **Actions**. If they will manage hosting settings too, confirm they can open **Settings → Pages**. Remove the outgoing organizer’s access after the successor has verified the services they will maintain. [GitHub Pages publishing permissions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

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

To retire the old site, the administrator of `dcplustalks.org` can set permanent redirects on its host to the matching pages at `https://dcplustalks.github.io/`. Include extensionless paths and `.html` links. For example, both `/past-talks` and `/past-talks.html` should lead to the new `/past-talks.html`. Check the old home, schedule, archive and guide URLs after enabling the redirects.

The original site contained the participation guides, organizer list, calendar and suggestion form. Its archive included 12 demonstration rows across three academic years, one next-talk example and two calendar examples. The original content is preserved in [repository history](https://github.com/dcplustalks/dcplustalks.github.io/blob/b84ccb54119c95bda0015b92005dfc76b1ace314/data/legacy.json). Only confirmed seminars appear in the public schedule and archive. The legacy suggestion form and recordings channel returned 404 during migration. [Original source at migration](https://github.com/aayush714/seminar-site/tree/1d5d4381e5d21f203f0864649b003fbbf7b20725)
