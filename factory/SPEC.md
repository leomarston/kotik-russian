# Scroll-to-learn: the spec

One app, one content format, any language. The learner starts at ZERO and scrolls a vertical feed of short drawn, voiced cartoons
(like TikTok/Reels). After 30 days they know the 1,000 most common words of the language.
The owner hates two things: Duolingo-style tap lessons, and text that sounds like AI. Everything is a video you scroll through.

- Days 1–25: 40 new words a day, in 8 blocks of 5. Each block = 5 word clips + 1 cartoon episode that uses those 5 words.
- Days 26–30: no new words. 8 longer episodes a day using everything.
- Every sentence may use only words taught so far (up to and including its own block), plus names and a few sounds (ah, oh, mm, eh…).
- The episodes of a language form one ongoing sitcom, so people want to scroll on.

Everything lives in `/home/claude/forge`. `L` is the language: `ru`, `es` (Spain), `it`.

## content/L/words.json — the 1,000 words
List of `{"id","show","en","note","pos","rank","forms","pic","draw"}`
- `id` dictionary form, lower case, unique ("casa", "querer", "дом").
- `show` what the word card shows. Nouns in es/it with their article ("la casa", "l'acqua"). ru with stress mark U+0301 on words of 2+ syllables (not on ё).
- `en` short meaning, at most 26 characters, the most common sense first ("house, home"). It is also a quiz answer: no two words of the same day may have the same `en`.
- `note` at most 60 characters: the most useful forms or pattern ("quiero = I want · quieres = you want", "у меня = I have"). May be "".
- `pos` one of noun verb adj adv pron prep conj num intj part phrase
- `rank` its place by frequency (1 = most common).
- `forms` list of forms the checker cannot find by itself (irregular or contracted). Usually [].
- `pic` id of an engine prop that clearly shows the word, or null. Only for things a picture settles without doubt.
- `draw` if a picture would settle it but no prop exists: 3–8 words saying what to draw. Else null.

## content/L/cast.json
`{"narrator":{"voice":N}, "cast":{"<actor id>":{"name","voice":0-9,"speed":0.9-1.1,"pitch":-3..3,"who","traits"}}}`
Voices 0–4 and 5–9 are the two genders (see `data/voices.json`). Two characters who often talk to each other never share a voice.

## content/L/plan.json
`{"lang","title","logline","grammar":[{"day":1,"focus","allowed":["…"]}],"days":[{"n":1,"title":{"t","en"},"arc","blocks":[{"words":[5 ids],"ep":{"title":{"t","en"},"set","cast":[ids],"beat"}}]}]}`
`beat`: 1–3 sentences in English: what happens and why it is funny, warm or tense. Days 26–30 have `"words":[]`.

## content/L/dayNN.json — what the day writers produce
```
{"n":3,"blocks":[{
  "words":[{"id":"casa",
    "clip":{"set":"street","time":"day","cast":{"lucia":"L","mateo":"R"},"props":["house@C*1.2"],
      "say":[{"who":"mateo","t":"¿Esta es tu casa?","en":"Is this your house?","do":["mood mateo surprised","gest mateo point"]},
             {"who":"lucia","t":"No. Mi casa es esa.","en":"No. My house is that one.","do":["cam lucia close","mood lucia smug"]}]},
    "more":[["Estoy en casa.","I'm at home."],["…","…"],["…","…"]]}, …5],
  "ep":{"title":{"t":"…","en":"…"},"set":"plaza","time":"day","cast":{"lucia":"L","mateo":"OFFR"},"props":["bench@C"],
    "say":[ …lines and beats… ],
    "ask":{"q":"¿Dónde está Mateo?","en":"Where is Mateo?","a":["En casa","At home"],"no":[["En el bar","At the bar"],["En la plaza","In the square"]]}}
}, …8 ]}
```
### Word clip
A 4–8 second mini cartoon that makes the word's meaning obvious. 1–3 lines (2 is best: statement and reply). The word itself (any form) is in at least one line.
Show, don't explain: if the word is "tired", someone is lying on the floor. Then the app itself shows the word card and says the word.
`more`: exactly 3 other sentences with the word. The first two are played right after the clip, so they may use only words up to this block; the third is for later days and may use any word of the day. Take them from the human pool whenever one fits (see tools). 2–8 words each.
### Episode
Days 1–3: 4–7 lines. Days 4–10: 6–10. Days 11–25: 8–14. Days 26–30: 12–20. Uses all 5 block words, each at least once. `ask`: one question about the plot, only learned words, one right answer and two wrong ones that are plausible.
### A line
`{"who","t","en","do":[…],"after":[…]}`. `"off":true` = the speaker is not in the picture; `"anon":true` = the caption shows "?" instead of the name (someone the story keeps secret). `do` runs as the line starts, `after` when it ends. A beat with no speech: `{"do":[…],"wait":1.2}` (0.4–2.5 s). A cut to another place: `{"cut":{"set","time","weather","cast","props"}}`.
Lines are short: at most 9 words up to day 5, 12 up to day 15, 15 after that.
`en` is what an English speaker would really say there, not a word-for-word gloss.
### Staging
Slots across the floor: `LL L CL C CR R RR`, plus `OFFL OFFR` (waiting off screen). People stand well at L/R, CL/R, L/CR. At most 3 on screen, 2 is best.
Props: `"prop@SLOT"`, bigger/smaller `*1.3`, on another prop `cup@C on:table`, own id `my=cup@C`. Commands for `do`:
```
mood WHO neutral|happy|sad|angry|surprised|scared|sleepy|love|thinking|smug|confused
gest WHO rest|wave|point|raise|shrug|hips|chest|phone|cover|clap
look WHO TARGET|cam|left|right|up|down
hold WHO PROP|none            eat WHO | drink WHO (needs hold first)
enter WHO SLOT [walk|hop|slide|drop|pop]     exit WHO left|right|poof|down     move WHO SLOT
jump|shake|nod|no|spin|laugh|cry|dance|sleep|wake|fall|faint WHO
prop [ID=]PROP@SLOT[*S] [on:ID] [pop|drop|slide]     unprop ID     swap ID PROP
think WHO PROP[,PROP]         (thought bubble)
cam WHO_OR_ID mid|close|xclose    cam wide
fx hearts|splash|stars|confetti|sweat|anger|question|exclaim|zzz|notes|poof|sparkle WHO_OR_ID
time day|evening|night|morning    weather none|rain|snow
sfx music|pop|ding|door|knock|ring|boing|whoosh|crash|splash|click|buzz|cheer|gasp|meow|bark|coin|steps
```
Good to know:
- `gest point` points the way the body faces (right at LL–C, left at CR–RR; `move` changes it). LL and RR are cut by the screen edge. People in neighbouring slots cover each other: use L/R, L/CR or CL/R for two and L/C/R for three.
- Anyone parked at OFFL/OFFR may show at the edge when the camera is `mid` on somebody at L or R: use `close` or `wide` there. `enter` works without listing the person in `cast`.
- `fall` gets up again after 1.5 s, `faint` stays down (eyes shut; from RR the head lands on the left). People stand on sofas, chairs and beds, they cannot sit or lie in them: standing behind a `table` looks like sitting. Things on a table hide small people behind it.
- `word:TEXT@SLOT` is a paper card with that text (capitals, short). `clock:7:30` is a clock.
- Things that carry a running story: `tapeline` (tape across the floor), `moka`, `tornpaper`, `betboard`, `onecoin`, `emptypan`, `rope`.
- Voices: in `more`, sentence 1 is spoken by the first speaker of the clip, 2 by the second, 3 by someone else. Mind sola/solo and the like.
- See your staging: `python3 tools/preview.py L DAY w01-w10,e2 /tmp/x.png` (then open the PNG). Look at every episode and every clip once.
The app adds a sensible camera, looks and blinking by itself, so stage only what matters: moods, entrances, props that show the meaning, the punchline.
Props, sets and actors that exist: `data/inventory.json`.

## Style: must read like people
- Write what someone would really say in that country today. Short, unfinished, off-hand. People dodge questions, repeat a word, change the subject.
- Start from real sentences: `python3 tools/pool.py L DAY word` lists sentences written by people that fit the words known on that day. Use them as they are, or as a model.
- No textbook lines ("This is a table. The table is big."), no morals, no speeches, no narrator explaining feelings.
- Humour comes from character and situation, not from puns on grammar. A twist only when it is earned; many episodes just end on a look or a dry reply.
- Never: a question to the viewer, "and suddenly", rhetorical questions, three-part lists, everyone being nice, "!" on every line (at most 1 line in 6), the same joke or opening twice in a day.
- es = Spain (tú/vosotros, vale, coche, móvil). it = everyday spoken Italian. ru = everyday spoken Russian, ты among friends.
- Nothing sexual, violent or cruel. Beer or wine on a table is fine.

## Tools (run from /home/claude/forge)
- `python3 tools/check_plan.py L` checks words.json, cast.json and plan.json.
- `python3 tools/pool.py L DAY [word …]` real human sentences that use only words known by the end of that day.
- `python3 tools/old.py L DAY` earlier words that are due again, per block: work at least 8 into each block, where they fit by themselves.
- `python3 tools/check_day.py L DAY` checks a day file: format, staging, unknown words, repeats. A day is done when it prints `ALL GOOD`.
