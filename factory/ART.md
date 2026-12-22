# Drawing for the engine

Everything is code: plain JS drawing on a canvas through helpers in `app/engine/lib.js` (read it first: `shape`, `blob`, `poly`, `curve`, `ell`, `rr`, `ink`, `fill`, `G`, `speck`, palette `C`, time `T`, 8 fps "boil").
Registries: `ACTORS[id]={w,h,head:[x,y],draw(p)}`, `SETS[id]={floor,bg(o),live(o)}`, `PROPS[id]={w,h,grip?,top?,d(o)}`. Origin of actors and props = middle of the bottom edge, up is negative y. Sets are drawn in world space x −460…1540, y −300…1500, floor at y 1180 (people stand there, about 800 high); `bg` is cached, `live` runs each frame and must be cheap; `o.time` is day|evening|night|morning, `o.weather` none|rain|snow.
Study how the existing files do it and match them exactly: thick dark ink line slightly off register, flat retro print colours from the palette `C` (a few close tints are fine), speckle, small witty details, no gradients that look digital. A viewer must not be able to tell the new art from the old.
Text on signs: `ctx.fillText('TEXT',…)` in capitals with font Dela or Sh; Spanish in *-es files, Italian in *-it files; in shared files draw no words, only pictograms.
Rules: one file per artist, wrapped in `(()=>{ … })();`, no globals, no images, no network, no Math.random (use `hash`). Must run fast on phones: under about 250 shapes per actor or prop, put repeated tiny marks into one path.
See your work: `python3 /home/claude/forge/tools/look.py actors|sets|props a,b,c /tmp/x.png [day,night] [who,who]`, then look at the PNG with the Read tool. Iterate until it is really good: compare side by side with existing art, check all moods, gestures and times of day. Nothing may print an error.
Work only in your own file. No subagents, no git. Final message: at most 6 lines.
