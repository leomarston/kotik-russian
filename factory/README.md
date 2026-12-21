# Factory

Scripts that make the content of the Learn tab (Учёба). Russian is first. Another language gets its own folder next to `ru/` and its own word list.

## How a day gets made

1. `./fetch_data.sh` downloads the sources into `factory/.data` (not kept in git).
2. **Word list.** `wordlist/build.py` ranks words by how often they appear in writing (Russian National Corpus) and in speech (film and TV subtitles). A word ranks high only if it is common in both. `wordlist/assemble.py` adds stress and meanings from OpenRussian, and `wordlist/finalize.py` applies the hand-checked meanings in `wordlist/overrides.py`. The result is `wordlist/ru_top1000.json` (and a spreadsheet copy).
3. **Days.** `ru/days/dayNN_words.json` lists each day's new words, about 46 a day. `ru/days/dayNN/*.txt` holds that day's scenes, one turn per line: `Speaker: Russian<TAB>English`.
4. **Checks.** `python3 check_day.py N` fails a day unless:
   - every word is from days 1 to N, or a name;
   - every new word appears at least twice;
   - each scene reads like real people talking (see below);
   - lines don't start with the same filler far more often than real dialogue does.
5. `python3 build_course.py` writes `learn/ru/course.json`, with stress marks and the day's new words marked.

## The naturalness check

`naturalness/` compares scenes with Russian that people wrote before AI writing tools existed: Tatoeba sentences (2021 release), social media posts from the Taiga corpus, and TV-series subtitles from 2019. It learned the difference between those and the old app texts, and it also checks a few habits that made the old texts sound machine-made: too many "!", "?!", speech retold in quotes, sentences opening with А/Но/И, sentences all the same length.

A scene passes when it scores like real dialogue that uses the same words. For day 1 that means comparing with subtitle lines built only from day 1's 47 words. `same_words.py` makes that pass line for each day.

Passing doesn't prove a scene is natural. A native speaker should still read some of each day.

## Who writes the scenes

Scenes are meant to be written by a model other than Claude (Codex, or OpenCode set to a non-Anthropic model), with `naturalness/style_ru.md` as the brief. Claude runs the checks and sends failing scenes back. Days 1–4 were written by Claude because the computer with Codex and OpenCode wasn't connected at the time; they pass the same checks.

## Adding a language

You need, for that language: a written and a spoken frequency list, a tool that finds dictionary forms (like pymorphy3 for Russian), a dictionary with meanings, human text from before 2022, and a speech voice on phones. Copy the `ru/` layout and point the scripts at the new sources.
