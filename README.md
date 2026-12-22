# Русский

Learn the 1,000 most common words of Russian in 30 days by scrolling cartoons.

**Open it:** https://leomarston.github.io/kotik-russian/ (on a phone: Share → Add to Home Screen)

- Days 1–25: 40 new words a day. Every word is a five-second cartoon in which somebody needs it, then the word itself, then two more sentences.
- After every five words comes an episode of one long comedy that uses them. *Это мой дом*: Anya moves into her grandparents' flat with one suitcase and a job that doesn't exist. A cat says the flat is his, a goldfish says it's hers, the bear next door buys two loaves a day, and Grandpa, who only went out for bread, has been gone since the day before yesterday. Thirty days until the first day of summer, when somebody has to prove whose home this is.
- Days 26–30: no new words, the finale of the story with everything you know.
- A sentence never uses a word you have not met yet, and old words keep coming back: inside new scenes, and as short recalls after 1, 3, 7, 14 and 30 days.
- The first three days also show the 33 letters, and every line has Latin letters under it for as long as you want them.
- Everything stays on your phone. No account, no tracking.

## How it is made

`factory/` is the workshop: word list, story plan and the script of all 30 days (`content/`), the drawing engine (`app/`), and the tools that check every day (only words already taught, no repeated lines, staging that works) and record it. A push to `factory/render.json` records the listed days on GitHub Actions: every line is spoken by a synthetic voice, transcribed back by a speech recogniser, and recorded again if it was not understood.

The same workshop makes any language: a word list, a cast and a plan go in, a site comes out. See `factory/SPEC.md`.

## Credits

Scripts and drawings were made with AI (Claude); the drawings are code, no pictures. Voices: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (synthetic, OpenRAIL-M). Real sentences used as models: [Tatoeba](https://tatoeba.org) (CC BY 2.0). Word frequency: [FrequencyWords](https://github.com/hermitdave/FrequencyWords) from OpenSubtitles (CC BY-SA 4.0). Stress: [OpenRussian](https://en.openrussian.org) (CC BY-SA 4.0). Fonts: SIL Open Font License.

## Лента

The older feed of short Russian videos (A2–B1) lives on at [`lenta.html`](https://leomarston.github.io/kotik-russian/lenta.html).

A swipe feed of short Russian videos: ten accounts of true stories, scary stories, chats, confessions, facts and riddles, plus the cartoon series «Кот и рыба».
Static site, no build step, no tracking. Every video is drawn live in the browser from a small script (`eps/<id>.json`) and a soundtrack (`eps/<id>.mp3`).

- Stories are original retellings; sources are listed in each video's details. Invented stories are labelled «Вымышленная история».
- Photos and footage come from Wikimedia Commons under free licences (CC BY, CC BY-SA, CC0, public domain). Author, licence and link are shown in each video's details.
- Voices are synthetic, made with [Piper](https://github.com/OHF-Voice/piper1-gpl) Russian voices. Music, sound effects and drawings are original. Fonts: SIL Open Font License.
