# Лента — learn Russian by scrolling (A2–B1)

A swipe feed of short Russian videos: ten accounts of true stories, scary stories, chats, confessions, facts and riddles, plus the cartoon series «Кот и рыба».
Static site, no build step, no tracking. Every video is drawn live in the browser from a small script (`eps/<id>.json`) and a soundtrack (`eps/<id>.mp3`).

- Stories are original retellings; sources are listed in each video's details. Invented stories are labelled «Вымышленная история».
- Photos and footage come from Wikimedia Commons under free licences (CC BY, CC BY-SA, CC0, public domain). Author, licence and link are shown in each video's details.
- Voices are synthetic, made with [Piper](https://github.com/OHF-Voice/piper1-gpl) Russian voices. Music, sound effects and drawings are original. Fonts: SIL Open Font License.

## Учёба (Learn)

A 30-day path through the 1,000 most common Russian words, about 46 new words a day. Each day mixes new-word cards, short dialogue scenes that use only the words learned so far, and quick checks. Words come back for review after 1, 3, 7, 14 and 30 days. Days 1–4 are ready.

Lines are read aloud by the phone's own Russian voice. The content is made and checked by the scripts in `factory/`.
