#!/usr/bin/env bash
# Downloads the source data the factory needs into factory/.data (not kept in git).
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p .data && cd .data
pip install --quiet pymorphy3 pymorphy3-dicts-ru scikit-learn xlrd openpyxl numpy
# 1. Russian National Corpus frequency list and the Kelly learner list (Serge Sharoff)
mkdir -p sharoff
curl -fsSL -o sharoff/rnc-orig.out.lpos-clean2-biwt.tsv.xz https://raw.githubusercontent.com/ssharoff/ssharoff.github.io/master/frqc/ru/rnc-orig.out.lpos-clean2-biwt.tsv.xz
xz -dkf sharoff/rnc-orig.out.lpos-clean2-biwt.tsv.xz
curl -fsSL -o sharoff/ru_m3.xls https://raw.githubusercontent.com/ssharoff/ssharoff.github.io/master/kelly/ru_m3.xls
# 2. Spoken Russian: film and TV subtitles word list (OpenSubtitles 2018)
curl -fsSL -o ru_50k.txt https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/ru/ru_50k.txt
# 3. Stress marks and meanings (OpenRussian.org, CC BY-SA 4.0)
[ -d openrussian ] || git clone --depth 1 -q https://github.com/Badestrand/russian-dictionary openrussian
# 4. Human-written Russian from before AI tools, for the naturalness check
[ -d taiga ] || git clone --depth 1 -q https://github.com/UniversalDependencies/UD_Russian-Taiga taiga
if [ ! -d tatoeba ]; then
  git clone -q --depth 1 --filter=blob:none --sparse https://github.com/Helsinki-NLP/Tatoeba-Challenge tatoeba
  git -C tatoeba sparse-checkout set data/release/dev/v2021-08-07
fi
if [ ! -f subtitles/subtitles_ru.txt ]; then
  git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/dbklim/Russian_subtitles_dataset subs_repo
  git -C subs_repo checkout HEAD -- data/subtitles_ru.txt.zip
  mkdir -p subtitles && unzip -o -q subs_repo/data/subtitles_ru.txt.zip -d subtitles
fi
echo "Data ready in factory/.data"
