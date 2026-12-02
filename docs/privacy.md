# Privacy

Riddles has **no backend, no accounts, no analytics and no advertising**.

## Controller

Controller within the meaning of the GDPR (Art. 4(7), Art. 13(1)(a)):

Stefan Niedermaier\
Ostendstr. 5\
85777 Fahrenzhausen\
Germany

Email: [stefan@niedermaier.bayern](mailto:stefan@niedermaier.bayern)

Riddles is a private, non-commercial open-source project. No data protection officer is
appointed (not required, Art. 37 GDPR). The same details are shown in the app under
**Imprint** (home screen footer, Settings → About); they are defined once in
`src/core/legal.ts`.

## What is stored

All data is stored in your browser's `localStorage` on your device, under keys starting
with `riddles:`:

- settings (language, theme, animations, game options) – `settings`, `<game>:settings`
- which games are shown and in which order – `gameLayout:v1`
- running games, so you can continue later
- pre-generated puzzles for a quick start
- statistics and personal bests (incl. the calendar days on which you played, for the
  "days played" and day-streak figures) – `stats:v1`, `activity:v1` – level progress and records
- daily puzzle results – `daily:v1` – and the games whose daily is not listed on the home
  screen – `daily:home:v1`
- where the current puzzle came from: the daily's date, or a friend's shared link with the
  friend's result (and for Cave Flyer distance and speed), shown next to your own result –
  `shared:origin:v1`
- the last app version you saw, so the release notes appear once after an update –
  `app:seenVersion`
- the games whose tutorial you finished or skipped, so the offer before the first game
  appears only once – `tutorial:done`

Nothing of this is ever sent anywhere.

**Motion sensor (Tilt Maze):** while Tilt Maze is played with tilt control, the app reads the
device orientation (`deviceorientation` events; on iOS only after the player allows motion
access). The values only move the ball in memory – they are neither stored nor sent – and the
app stops listening as soon as the game is paused or left. Tilt control can be switched off
(*Settings → Tilt Maze → Control*). Storing it is strictly necessary for the app to work
(§ 25(2) no. 2 TDDDG), so no consent is required; it stays until the user deletes it (see
below).

## Network access

The app's files are downloaded from GitHub Pages on the first visit and cached by a service
worker. Afterwards the app only contacts GitHub Pages to check for a new version. GitHub
(GitHub, Inc., USA) is the **hosting provider**: like any web server it logs technical request
data (e.g. IP address) in its server logs – as a processor on the provider's behalf under
GitHub's data protection agreement, and for its own purposes such as security as described in
the [GitHub Privacy Statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement).
The legal basis is the legitimate interest in delivering the app securely and reliably
(Art. 6(1)(f) GDPR). The data may be processed in the USA; GitHub transfers it on the basis of
the EU–US Data Privacy Framework and the EU standard contractual clauses (Art. 45 and 46
GDPR). GitHub's privacy statement describes how long it keeps this data.

## Sharing

The share button on the home screen hands the app link to the device's share sheet (or copies
it to the clipboard). After a win, *Share result* does the same with a result image and a challenge
link that contains only the game, the difficulty and the time or points (no name, no device
data) – for games with shared puzzles also the puzzle's seed and the generator version (and,
for the daily puzzle, its date; for Cave Flyer the distance flown and the speed), so the friend
can play the very same puzzle; the lobby's daily card can
share the solved daily the same way later. *Share personal records* (lobby and statistics)
hands over an image of the game's best times or high scores per difficulty and a link to the
game. The app does not learn whether or with whom it was shared. Opening a friend's link
stores the friend's result locally (`shared:origin:v1`) to show it next to your own; it is
replaced by the next puzzle's origin.

The **daily puzzle** is derived from the date on the device; no server is asked and nothing is
sent. Daily results stay on the device like all other statistics (`daily:v1`).

The same information is shown in the app under **Settings → Your data → Privacy notice**.

## Backup, transfer and deletion

- **Settings → Your data → Export backup** saves everything as a JSON file.
- **Import backup** replaces the data on this device with the content of such a file.
- **Delete all data** removes every `riddles:` entry from this device. Uninstalling the app
  or clearing the browser's site data has the same effect.

## Right to object (Art. 21 GDPR)

**You may object at any time**, on grounds relating to your particular situation, to the
processing of your connection data based on Art. 6(1)(f) GDPR (hosting, see *Network access*).
The data is then no longer processed unless there are compelling legitimate grounds that
override your interests, rights and freedoms, or the processing serves legal claims. An email
to the controller is enough. The app cannot be delivered without the connection data. In the
app this is a separate, highlighted paragraph of the privacy notice (Art. 21(4) GDPR).

## Your rights

You have the right of access, rectification, erasure, restriction of processing, data
portability and objection (Art. 15–21 GDPR); contact the controller above. As the app itself
collects no data about you, these rights mainly concern the connection data processed by
GitHub. You may also lodge a complaint with a supervisory authority (Art. 77 GDPR), e.g. the
Bavarian Data Protection Authority (Bayerisches Landesamt für Datenschutzaufsicht, BayLDA).
