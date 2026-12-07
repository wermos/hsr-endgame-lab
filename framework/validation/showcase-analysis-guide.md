# Guide: reading a third-party showcase video (YouTube clears)

For agents asked to analyse a creator's clear video (videos live in `videos/`; git-ignored). The goal is the same as for
the user's own recordings (ledger rows 68, 74, 80, 89, 90 show the house style). Find out what the game does and how a
top run plays, so we can **compare it with the sim** (`tools/nousr`, `framework/nousr`, `framework/optimizer`) and with
the user's own account and play. A showcase is **evidence, not ground truth**: it is a selected run (often the best of
many resets), on someone else's account.

## Privacy and provenance
- Frames show the creator's UID and name. **Frames stay in the scratchpad; never commit them.** Name a video by its YouTube
  title and id (the `[...]` in the file name). Write no UIDs into any committed file.
- Quote creator overlay text sparingly: paraphrase, with at most one short verbatim phrase where the exact words matter.
- Record the game version from the title or the UI (e.g. "4.6"/"4.7"), and check that the stage matches ours: MoC 1036 =
  "Survival of the Fittest (XII)", 45-cycle pool. Compare the enemies with `tools/nousr/data/stages/<id>.json`.

## How these videos are laid out (patterns seen so far)
1. **Pre-battle (first ~5 s):** the MoC node screen or the overworld: "Remaining Cycles", the star targets, the team, and
   often the Technique use (who leads, who opens).
2. **The fight**, usually played manually, with the HUD visible. Some creators cut or speed up animations.
3. **Results:** "Challenge Ended" or "Combat Complete", with **Cycles Used per node** and the cycles remaining (the
   ground truth for the claim in the title).
4. **Builds at the end** (start here: they are the cheapest to read and frame everything else). Two formats so far:
   - **HoYoLAB-style cards**: one per character, ~5 s each. Header with eidolons (lit circles = owned), light cone (level,
     superimposition), traces (grey = not unlocked), the full stat panel, then the six relics with main stat, subs and
     roll counts (">>2" = rolled twice). At 4K the card spans x ~730-3110 of 3840. Crop the stat panel, the relic grid and
     the light cone/traces separately at full resolution.
   - **In-game Character screens**: the relic ring (six pieces with set names and 2/4-piece effects), the Light Cone page,
     the Eidolon page and the Details/stats page, each shown for a few seconds. Step at 2-4 fps through these: the
     creator often hovers individual pieces.
5. **Overlay text by the creator, on top of the fight.** It often flags run-killers ("if X happens, reset"), breakpoints
   (SPD tiers, Energy thresholds), RNG (crits, enemy targeting, extra actions) and key decisions. **Capture every overlay
   with its timestamp**: they say which parts of the run are skill and which are luck.

## HUD (MoC, as of 4.6/4.7)
- **Top left:** the wave counter "1/2"; below it the **action order**. Each portrait shows the **AV until it acts**
  (a number on the icon, e.g. 2 / 26 / 36 / 42 / 55 / 57). This is the most valuable reading: compare it with the sim's
  timeline directly. Under the order: the hourglass with **Remaining Cycles** (it drops by one at each cycle boundary
  crossed), and a counter box (an orange mask with a number and a second number below it). Work out what it is (MoC
  period buff stacks? cycle AV?) and say how you decided.
- **Bottom:** the four party slots in line-up order (slot 1 = leftmost) with HP, Energy ring, buffs; memosprite charge
  (e.g. "18%") and character resources (e.g. "67/15") sit on the portraits.
- **Bottom right:** the **Skill Points** (number and pips; Sparkle raises the cap) and the Ultimate/Technique buttons.
- **Top right:** the total-damage counter during an action, and the enemy HP/toughness bars (the boss bar at the top centre).
- "Your Turn" / "Enemy's Turn" labels at the bottom right; ability names appear as banners (e.g. "Unlimited Blade Works").

## Workflow
0. Tools: ffmpeg / ffprobe are on PATH. For Python image work (Pillow, numpy, opencv), make a uv venv in your own scratch
   folder (`uv venv <scratch>/venv`, `uv pip install --python <scratch>/venv pillow numpy`, run with
   `<scratch>/venv/Scripts/python`). Never install into the system Python or a repo.
1. `ffprobe` for the duration, resolution and fps.
2. **Overview:** `ffmpeg -i v -vf "fps=1/5,scale=480:-1,tile=8x8" ov%02d.jpg` to see the segments.
3. **Builds:** full-resolution single frames (`-ss t -frames:v 1`), cropped per panel. Read every number.
4. **Results screen:** crop and read "Cycles Used" per node and the cycles remaining.
5. **The fight:** 1 fps sheets to find each action, then 4-10 fps (or single frames) around each action to read the
   action-order AVs, SP, Energy, HP and damage numbers. Zoom on HUD regions (crop) rather than reading whole frames.
   Ultimates interrupt the order: note each one and what it was cast inside (e.g. Archer's Skill chain).
6. **Overlays:** step through the fight at 1-2 fps looking only for text the game doesn't draw.
7. Keep a running log in the scratchpad; write the report only at the end.

## Lessons from earlier reports (keep adding)
- **Before calling an effect "new" or "inferred", check the game's own text** for the light cones, relic sets and kits involved
  (`node tools/gamedata/kit-text.mjs <id>`, `lc-text.mjs <id>`, relic set text in `.gamedata-merged` / `.gamedata-full`). Example:
  a 40% action advance at battle start on high-ERR characters is simply Sprightly Vonwacq's 2-piece (ERR +5%; at SPD >= 120, a 40%
  advance at battle start). HoYoLAB cards don't print set names: identify a set from its piece icons or from the stat it adds, then
  confirm with its text. Only an effect that no text explains is a finding.
- **Overlays:** none of the first four videos (three Archer Node 1, one Elation Node 2) had creator overlays. Still scan for them.
- **The MoC cycle restarts at each wave change** (EN2): a slow wave 1 costs nothing as long as it ends inside its 150 AV.
  Creators use this: they don't race wave 1; they set up wave 2 (Energy, SP, Godmode uses, Mem's Charge).
- **Memosprites (e.g. Mem) are units on the field:** enemy attacks and blasts can land on them. Log which unit each enemy hit
  lands on.
- **Selected runs:** note near-misses (e.g. an ally finishing on 18 HP); they show what a reset would have followed.
- **In-game build screens** may show only the stat panel and set names, not relic substats; say so rather than guess.

## What to report (one file per video in `framework/validation/showcases/<short-slug>.md`)
1. **Metadata:** title, YouTube id, game version, the node, the claim (e.g. "0 cycles"), and the verified Cycles Used.
2. **Team and builds:** a table per character: eidolon, light cone (level, superimposition), traces complete or not,
   the stat panel (SPD, ATK/HP/DEF, CRIT Rate / DMG, ERR, EHR, Effect RES, Break Effect, element DMG), relic sets with
   main stats, and the notable subs (SPD rolls). Note the **line-up order** and who opened with a Technique.
3. **Action log:** a table with time, actor, action (Basic / Skill / Enhanced / Ultimate / follow-up / memosprite /
   enemy), target, SP before and after, the action order with AVs where readable, and notable damage numbers. Mark wave
   changes, cycle boundaries, deaths and enemy extra actions (enemies here can act twice per turn: `OneMorePerTurn`).
4. **Overlays:** each with a timestamp, paraphrased.
5. **RNG and selection:** which events were luck (crits on key hits, enemy targets, procs) and what a reset would have
   followed.
6. **Lessons:** the decisions that made the run work (rotation, Ultimate timing, Skill Point management, targeting,
   SPD tiers), each with the frame evidence. Note anything that contradicts our engine's assumptions (cite
   `tools/nousr/docs/in-game-checks.md` / `framework/validation/assumptions.md` IDs where they apply).
7. **Open questions** you couldn't settle from the video.

Be precise about what you read and what you inferred: write "read" (a number on screen) or "inferred" (and from what).
