# My Cows! — Game design and implementation specification

A mobile-first, single-player browser game about a road trip through the Alps. Spot herds, count cows, marry them at churches, save some in barns, and avoid overlooking graveyards. Play three deterministic daily drives, each increasingly challenging, and compare the combined score with friends.

**Current playtest (v2)** — Each drive lasts two minutes. Count 6–10, 6–15 or 6–20 cows, depending on the level. Tap a cow or the space between cows after counting the full herd. The new challenge uses a separate save from the previous three-minute edition.

**Retry and terrain update** — Each completed daily drive has a Retry button. Revisit that day’s route for practice. Your first score stays official, even if you beat it on a retry.

**Scope:** Build a playable MVP. No accounts, backend, multiplayer, live leaderboard, steering, or 3D rendering are required.

## 1. Visual reference and art direction

**Primary reference:** [Alpenweiden, Kühe und versteckte Kirche.png — approved mid-game concept](https://chatgpt.com/library?file_id=libfile_c0f77a26d9dc8191b660db42a71a80ea&account_id=personal)

Download the reference image and place it in the repository at `docs/reference/gameplay-reference.png` if working outside ChatGPT. Use it as the art and HUD reference, not as a single background image for the game.

The reference defines the final visual direction:
- Retro Alpine holiday: mid-century Swiss, Austrian and Bavarian travel-poster aesthetics, warm cream typography and panels, deep pine green, sage and meadow green, brick/rust red, dusty blue, and muted warm earth tones.
- Cheerful, playful, graphic 2D illustrations with lightly textured printed-paper surfaces, stylized silhouettes and subtle outlines. Do not use 3D models, photorealism, glossy generic mobile-game art, or a perspective road receding towards a horizon.
- Small ponds with ducks occasionally appear in open meadow space on level 1. Ponds and Christmas decorations are purely scenic and never affect scoring or placement of encounters.
- Early spring in the Alps and Alpine foothills (Voralpen): green pastures, spring flowers, blossoming trees, fir forests, occasional snow patches, rocks, streams, cottages, farms and mountain terrain. Represent hills and rocky/snow-covered mountain slopes at the edges using overhead terrain textures, shapes and gentle contours; vary the landscape along each route.
- Orthographic, strongly top-down camera with constant object scale. A slight illustrated angle to building facades is acceptable, as in the screenshot, provided every asset is a 2D sprite and the world has no vanishing point or dynamic perspective.
- A perfectly straight, central vertical road of constant width. The small vintage red car stays at a fixed position near the lower part of the screen and points upward. Land, road markings and encounters scroll from top to bottom. The car need not steer or rotate.
- Cow herds have irregular, natural arrangements. Some cows overlap or are partially obscured by trees and bushes; cow-sized sheep and goats graze between cows. Their wool, coats, horns and silhouettes distinguish them at the same scale. Avoid uniform rows of cows or obvious fenced-in encounter boxes. However, each group remains unambiguously countable.
- Churches and graveyards should blend into the environment and require active scanning. They remain identifiable from their shape, steeple/cross, or gravestones, not from explicit outlines or floating game markers.
- **Every functional bank barn must use exactly the same unmistakable sprite:** rust-red gabled roof, white X emblem and timber facade. Ordinary cottages and decorative buildings must look different. Barns are rare; the two visible barns in the reference image demonstrate their shared appearance, not their intended spawn density.
- The compact floating HUD in the reference is the target layout and visual style.

In v2, draw animals, trees, buildings, the car and other scenery at 84% of their original scale. Use a 28-unit road in the 360-unit viewport. Draw graveyards at approximately 49%, 44% and 40% of the original full-size artwork. Tuck them behind vegetation and rocks, leaving several headstones visible. Preserve the floating controls, text size and generous tap targets.

The reference is a visual mockup. Its exact object locations, counts, encounter density and object dimensions are not gameplay requirements.

## 2. Daily player journey

1. Open a landing screen for **My Cows!**.
2. On the first visit only, show a brief illustrated guide to cows, churches, graveyards, barns and speed. Keep “Let’s go!” visible and tappable at all times, including on short screens, in landscape and with enlarged text. Let the instructions scroll independently when needed. Apply the same layout to “Back to drives” when opening Help.
3. Display today's three drives in sequence, with the current daily total always visible.
4. Only the next unfinished drive is available for an official score. Completed drives stay available for practice. The next level unlocks after completing the previous one.
5. On completion, return to the daily overview, showing the newly achieved drive score and accumulated daily score. The user can then start the next drive.
6. After all three are completed, show all three individual scores, the combined daily score and an option to share the result.

| Level | Name | Difficulty | Character |
| --- | --- | --- | --- |
| 1 | Meadow Meander | Easy | Open Alpine foothills with occasional duck ponds, clearer groups of 6–10 cows and occasional competing landmarks. |
| 2 | Alpine Adventure | Medium | Forested Alpine valleys with rocky ridges, snow pockets and streams; groups of 6–15 cows, distractors and overlapping encounters. |
| 3 | Mountain Madness | Hard | High Alpine passes with exposed rock, the existing snowfields and occasional decorated Christmas firs, groups of 6–20 cows, less prominent encounters and more competing demands on attention. |

Each drive:
- Starts with zero active cows and zero banked cows, regardless of preceding scores.
- Lasts exactly **120 seconds of active driving time**. The drive timer does not run during pauses or cow-count questions.
- Has its own deterministic route and score.
- The first run of each unlocked drive is official. Resume interruptions with the same route and progress. Once that score is recorded, offer unlimited retries from the daily overview.
- Mark retries as practice in the HUD, questions, pause and results. Each starts at zero on the same route. Show the practice score separately and keep the official daily total fixed. A retry never changes official scores, statistics, unlocks or shared results. Allow leaving a retry from pause.

## 3. Core game loop

1. The landscape scrolls continuously downward while the car remains fixed.
2. The player visually scans both sides of the road.
3. The player taps or clicks a recognized encounter to activate it.
4. A cow herd opens a counting question; churches, barns and graveyards resolve immediately.
5. Encounters which move out of the playable interaction area can no longer be activated. A missed graveyard has a special penalty.
6. Adjust speed at any time during active driving.
7. At 120 active seconds, save an official score or show a separate practice result.

There may be several encounters simultaneously, especially in higher levels. Do not turn the scene into a dense hidden-object puzzle: the player should have a fair chance to recognize and activate each object. At most one cow-count question may be open.

## 4. Mechanics

### 4.1 Cow herds

- Herds appear on either side of the road; sometimes two separate herds are visible together.
- Players count before clicking the herd. Count only cows, not sheep, goats or other animals.
- Clicking a cow or an interior gap in an eligible, unanswered herd immediately freezes the world and timer, hides the whole gameplay landscape, and opens the number-selection screen.
- There is **one attempt** per herd. Four large answer tiles in a 2×2 layout show distinct positive integer counts. Exactly one is correct.
- Selecting the correct number adds the herd's full cow count to active cows. A wrong answer adds nothing and does not otherwise penalize the player. There is no partial credit.
- Allow unlimited time on the answer screen, but do not allow going back to inspect the herd, changing the answer, closing the question without answering, or interacting with the underlying world.
- After an answer, show brief positive or negative feedback and automatically resume driving. The herd is permanently consumed, whether the answer was correct or wrong. A tiny check/X feedback may appear on the herd on resumption, but not a persistent visual distraction.
- If an unclicked herd scrolls away, it simply becomes unavailable.

#### Answer generation

Draw counts from a seeded shuffle of every integer from 6 through the level maximum. Use each size once before reshuffling and avoid consecutive identical counts across shuffles. Sheep and goats are additional animals.

Let `n` be the actual cow count. Generate the options from a deterministic random stream specific to the herd encounter ID:
1. Start with `n`.
2. For herds of up to 11 cows, sample three distinct distractors from `n ± 1` and `n ± 2`.
3. For 12 or more cows on levels 2 and 3, spread the choices slightly to help estimation. Use distractors up to three cows away and a total span of five or six. Keep at least one count on either side of the answer in every question.
4. Seed-shuffle all four options.
5. Cache the question when generated so its answer order cannot change on reload.

For example, a 14-cow question might offer 16, 13, 14 and 11. Near the level limits, distractors may fall outside the herd range.

#### Fair counting and hit areas

- Assign every cow to exactly one herd ID. Other animals never contribute to the count.
- Vary herd placement, cow rotations, colours and overlap. Never hide an entire cow behind an obstacle; leave enough of each animal visibly distinct to count.
- Reserve a small gap between different herds so the grouping is interpretable even without fences. Avoid intermingling two herds.
- Open a herd once all cows have entered the clear band starting at y=88. Leave it tappable through the bottom of the viewport, including the space beside and below the speed control, until the last cow has scrolled off. Never let a tap on a control activate a herd. Landmark deadlines stay at the original safe boundary. Sheep and goats do not determine the window.
- Accept taps within 25 logical units of a cow or in the gaps inside the herd’s bounds. Direct hits on sheep or goats take priority and do nothing. Keep different groups separated and avoid triggering questions from scenery outside the herd.

### 4.2 Churches

- A visually recognizable church activates immediately when clicked.
- Multiply the current active herd by two. Banked cows are unchanged.
- Each church can be used once; ignoring it simply misses the opportunity.
- Smaller churches and partial occlusion are encouraged, as long as they remain recognizable and tappable.

### 4.3 Graveyards

- A real graveyard must be clicked before it leaves the interaction region. Its smaller artwork retains a 62 × 48 logical-unit hit area.
- A timely click neutralizes it permanently, with no change to cow balances.
- On expiration, if it was never neutralized, reset active cows to zero. Banked cows remain safe.
- Multiple missed graveyards are processed independently.
- Stone walls, boulders and other similar-looking but harmless objects are false alarms. Clicking these has **no effect and no penalty**. Never punish incorrect graveyard guesses.
- Graveyards must not be hidden under the HUD or fully hidden by scenery. They should be subtle but legible.
- Process a graveyard penalty only once, when an eligible graveyard has actually passed its deadline during the drive; don't wipe the herd for objects still ahead of the car when the timer ends.

### 4.4 Barns — rare strategic opportunities

- Clicking an eligible barn instantly transfers half of the active cows into the bank:
  - transferred = floor(active / 2)
  - active = active - transferred
  - banked = banked + transferred
- If active is odd, the remaining extra cow stays active. If active is 0 or 1, no cow is transferred; the barn still counts as used if clicked.
- Banked cows cannot be lost to graveyards and cannot be doubled at churches.
- Players may deliberately ignore barns to retain more cows for future church multipliers.
- All bank barns use the same unique visual asset and are activated at most once.
- **Barns must be rare and valuable, never a regular or frequent resource.** Default tuning target: one barn in the guaranteed reachable part of a drive, plus an occasional second farther along the route, with a hard maximum of two along the entire reachable route. Require substantial spacing (initial target ≥ 40 seconds at normal speed), so two functional barns are not on screen simultaneously. Do not bunch barns near a graveyard or church.
- Keep barn frequency low at all three difficulty levels. The higher levels should not simply provide more barns.

### 4.5 Driving speed

Three visible selectable buttons, switchable immediately while driving:

| Speed | Proposed multiplier | Trade-off |
| --- | --- | --- |
| Slow | 0.75× | Longer observation window, fewer encounters reached. |
| Normal | 1.00× | Balanced default. |
| Fast | 1.50× | More distance/encounters, less reaction time. |

- Speed changes scrolling rate, not the rate of the 120-second drive timer.
- The same spatial route is used regardless of how often the player changes speed. Fast driving reaches a longer prefix of that route; slow driving reaches less. Never independently resample encounters when speed changes.
- Start each drive at Normal. Disable speed changes while a question or manual pause is active.
- No speed upgrades, fuel, steering, collision mechanics or acceleration/braking simulation in the MVP.

### Sound

Play only event effects. Leave driving and questions silent between events. Keep the sound toggle and stop audio at Home.

Use the speaker button on the overview, pause or question screen, or press M. The sound setting is independent of official records. If Web Audio is unavailable, keep gameplay usable and hide the speaker control.

| Event | Sound |
| --- | --- |
| Correct count | Friendly cow moo |
| Church | Cheerful peal of wedding bells |
| Barn | Short wooden storage and latch sound |
| Missed graveyard | One low, melancholy bell |

**Offline audio** — Use locally embedded CC0 Freesound previews. Play [Moo 1 - Moo Moo the Cow by manofham](https://freesound.org/people/manofham/sounds/700378/) after a correct answer and a short excerpt of [Many Church Bells Ring by Craig Smith](https://freesound.org/people/craigsmith/sounds/480014/) when marrying. The 3.3-second opening fades in over 160 ms and out over 720 ms. Both recordings are mono PCM at 24 kHz in `assets/effects.js`. Retain the synthesized barn latch and single graveyard toll.

**Pause and Home** — Home preserves an official attempt for Resume without banking or finalizing it. Home ends a practice run. While an official drive is paused, finish it before starting a retry.

### 4.6 Scores

Maintain active and banked cows independently for the current drive:

```text
driveScore = active + banked
liveDailyTotal = sum(completedDriveScores) + currentDriveScore
finalDailyTotal = sum(scores of all three completed drives)
```

On an official run, the live daily total includes the current active and banked cows, so it can decrease when a graveyard is missed. At the end of a drive, store the final drive score once. When on the daily overview, use the sum of finished scores only. All balances are nonnegative integers. Use safe integer arithmetic or BigInt if needed, so church multiplication never silently overflows.

Example: 101 active + 0 banked → barn transfers 50 → 51 active + 50 banked → church doubles active to 102 → 102 active + 50 banked → missed graveyard → 0 active + 50 banked; drive score = 50.

## 5. Screens and interaction design

### 5.1 Mid-game HUD

Match the reference's elegant, minimal **floating HUD** rather than large dedicated control panels. Rounded cream cards/pills, dark pine-green pictograms and numerals, thin dark outlines, minimal shadow, compact spacing, touch-friendly controls and vintage travel-poster typography.

- Top left: cow icon + current active count; barn icon + current banked count; thin divider; trophy icon + live combined daily total.
- Top centre: countdown timer (M:SS).
- Top right: pause icon button.
- Bottom centre: one compact segmented speed control: a matching family of car icons for Slow (cruising), Normal (motion lines) and Fast (tilted car skidding out of control), with selected segment in dark green and cream text.
- Show a short “Uiuiui!” on switching to Fast and “Golly gee!” with the loss when missing a graveyard. Show “Oh boy!” with the correct count on a wrong answer. Keep these small, non-blocking and clear of playable herds. Respect reduced motion.
- Show a small Practice label and separate run score only during a retry. Keep official drives free of extra badges and prompts.
- Keep the entire daily total legible even as it grows. Use tabs or compact sizing rather than overlapping the timer.
- Provide accessible text labels/tooltips for icon-only elements. Keep these out of the normal scene when not needed.
- Keep controls above the world. The bottom corners remain playable for herds even while the centre of the speed control covers part of a group.

### 5.2 Daily overview

- Attractive retro Alpine title art, date (UTC challenge date), total cows and three drive cards.
- Keep all level names on one line, including on 320px screens. Use smaller type and compact Retry pills while retaining finger-sized targets.
- Initially, only Meadow Meander has a Start button. The other cards are visibly locked.
- After the first drive, its result and a Retry button replace Start and Alpine Adventure unlocks. Likewise for Mountain Madness.
- Show a Resume button for the next unfinished, interrupted drive.
- On the completed daily overview, show the individual scores, total and Share button. A helpful rule/help entry can reopen the short tutorial.
- Daily total remains visible in every overview and in all gameplay states, including hidden-world overlays.

### 5.3 Cow-count screen

A dedicated full-screen overlay using a charming **shared illustration**, e.g. a friendly vintage cartoon cow peering towards the player in front of Alpine meadows. This is a separate image unrelated to the active herd.

- Prompt: "How many cows did you spot?"
- Four extra-large 2×2 numeric tiles. Make the whole tile clickable, with keyboard focus visible, contrast and enough spacing.
- Numbers only on the tiles; no hint about which is correct, no countdown; display the daily total unobtrusively.
- No close/back button and no view of the paused landscape. Full screen opaque overlay, optionally with a blurred aesthetic transition, but actual cow sprites must never be readable.
- On selecting an answer, disable all tiles immediately. Apply score exactly once, show concise feedback, and resume automatically after a short animation.
- Reuse the same illustration on the manual pause screen. The count shown in this background must not be confused with the herd being tested; ideally depict a single friendly cow mascot.

### 5.4 Pause screen

- Clicking Pause freezes the scroll and timer (also pause on browser visibility loss, proposed MVP default).
- Cover the entire game world with the same opaque illustrated background as the cow-count screen. A blurred decorative transition is acceptable, but no real game scene may remain discernible.
- Display "Paused", daily total and a large Resume button and a secondary Home button.
- Resuming preserves all encounter states, distance, remaining drive time and speed. No countdown time is consumed in the overlay.
- An active cow question cannot be dismissed via Pause, Escape or app navigation; tab switching/reloading must restore that exact pending question without revealing the herd.

### 5.5 Results and sharing

- Return to the daily overview after each official drive with the result highlighted briefly. A practice result offers Retry and Back to drives.
- At the end of all three, display total, three individual scores and optionally counting accuracy and graveyards spotted (track these locally for feedback, without a separate points system).
- Share the date, three level scores and combined daily total via the Web Share API where available; otherwise offer copy-to-clipboard. No sign-in or live multiplayer.

Example:

```text
🐄 My Cows! — 2026-12-25 UTC
🌿 Meadow Meander: 120
🏔️ Alpine Adventure: 218
⛰️ Mountain Madness: 88
🏆 Total: 426 cows
Can you beat me?
```

## 6. Deterministic daily route generation

- Use the **UTC calendar date** for the daily challenge, not the device's timezone or time of day. Midnight UTC starts a new challenge.
- All devices must generate exactly the same playable route, encounter IDs, positions, types, herd compositions and number-choice options for the same date, level and game-content version.
- Seed format: `my-cows:v2:2026-12-25:level-1` (change the date/level accordingly).
- Convert the seed string into an integer via a specified stable algorithm, then use a deterministic PRNG (e.g. hash + Mulberry32). Do not use unseeded `Math.random()` for scoring-affecting data.
- Prefer pre-generating a complete finite route covering the maximum distance reachable in 120 seconds at Fast speed. Alternatively, generate deterministic indexed chunks independent of the order in which the player reveals them.
- Use separate seeded streams for gameplay encounters, question choices and decorative scenery; visual asset variations must never alter encounter distribution or scores.
- Encounter positions are world coordinates along the route, not wall-clock timestamps. A world-space interaction window defines eligibility and expiry.
- Store each encounter's stable ID, type, world position, bounds and relevant data such as herd membership/size and answer options.
- Validate the generated route for fair spacing, mobile hit sizes, group visibility, encounter window duration, rarity of barns, and collision-free placement. Generate the same route even when devices differ in aspect ratio, pixel density, render frame rate or choice history.
- Keep the content/generator version stable for the whole daily challenge. Do not let an app update silently change the route mid-day; retain compatibility for persisted attempts or clearly handle old versions.
- If a drive is ongoing during midnight UTC, finish and save it under its original challenge date. The new date gets its own fresh daily progression.

### Two-minute difficulty and density settings

| Parameter | Level 1 | Level 2 | Level 3 |
| --- | --- | --- | --- |
| Cow herd size | 6–10 | 6–15 | 6–20 |
| Partially obscured cows | Rare | Occasional | Frequent |
| Sheep/goat distractors | Mixed among cows | More frequent | Densest mix |
| Approximate visible encounter centres | 2 | 2–3 | 3–4 |
| Graveyard visibility | Partly screened | Small, tucked into shrubs | Smallest, screened by stones and firs |
| Average new groups and landmarks per minute at Normal | 13 | 16 | 19 |
| Banking opportunities | Rare | Rare | Rare |

Across 366 seeded dates at Normal, the two-minute routes averaged approximately 16, 20 and 24 herds. Each level also averaged about 4–6 churches and 4–6 graveyards. These are averages, not quotas. Randomize gaps, landmark order and roadside placement. Keep close encounters on opposite verges or leave enough room for separate hit areas. The guaranteed barn is centred 49–74 normal-speed seconds into the drive. A second barn appears on 28% of routes at 135–165 normal-speed seconds and requires faster driving.

## 7. Recommended technical approach

Use a client-only, static web application. Recommended stack (not mandatory):
- Vue 3 + TypeScript + Vite for menus, overlays, state and UI.
- Phaser.js or a lightweight Canvas 2D renderer for the vertically scrolling world.
- Transparent PNG sprite assets or packed spritesheets, tiled 2D terrain textures, and a consistent font family.
- Local storage for daily results, tutorial completion and resumable attempts; a simple versioned schema. Static hosting.
- Native pointer events for touch/mouse; keyboard controls for desktop; Web Share API + clipboard fallback.

Suggested project structure:

```text
README.md
docs/reference/gameplay-reference.png
src/
  game/
    types.ts
    config.ts
    seededRandom.ts
    routeGenerator.ts
    encounterRules.ts
    gameState.ts
    scrollingRenderer.ts
  components/
    DailyOverview.vue
    GameHud.vue
    CountQuestion.vue
    PauseOverlay.vue
    Tutorial.vue
  services/
    storage.ts
    dailyChallenge.ts
    share.ts
  assets/
    sprites/
    terrain/
    ui/
tests/
```

Separate pure gameplay logic from rendering and menu UI. A renderer should consume world data and dispatch events; never make game rules depend on animations, frame counts or asset positions estimated from a raster image.

### World scrolling

- Use a canonical portrait logical viewport, initially 360×640 units. Scale uniformly; on wider laptop screens, centre the game viewport and use decorative noninteractive side margins. Never give wider screens a larger playable vertical or lateral region.
- Keep the car fixed at approximately 75% of viewport height. Use world coordinates with distance increasing as the player travels.
- Repeat the central road texture and lane markings with the same scroll offset as the surrounding world.
- Generate terrain chunks and sprites ahead; cull/recycle those far behind. Implement painter ordering/layers so trees and bushes can partially occlude cows.
- The renderer runs continuously, but world updates occur only during active driving. Accumulate elapsed active time and distance from a monotonic timer/fixed-timestep simulation; do not make route progress frame-rate dependent.
- Scroll at 48, 64 or 96 logical units per active second for Slow, Normal and Fast respectively.
- When processing a frame with multiple expired graveyards or an encounter click near expiry, use explicit deterministic event ordering. Count clicks only inside their eligible window. At the 120-second boundary, resolve events up to that boundary, then stop and freeze the final score.

### Game state machine

```mermaid
stateDiagram-v2
    [*] --> DailyOverview
    DailyOverview --> Tutorial: first visit
    Tutorial --> DailyOverview: dismiss
    DailyOverview --> Driving: start or resume unlocked drive
    Driving --> CountQuestion: click eligible herd
    CountQuestion --> Driving: submit one answer + feedback
    Driving --> Paused: pause or hide tab
    Paused --> Driving: resume
    Paused --> DailyOverview: Home (save official drive or end practice)
    Driving --> DriveComplete: active time reaches 120 seconds
    DriveComplete --> DailyOverview: store official score and unlock next drive
    DriveComplete --> PracticeResult: retry only
    PracticeResult --> Driving: retry again
    PracticeResult --> DailyOverview: return without saving a score
```

The daily overview also serves as the final daily results screen after level 3. Restore a pending cow question directly on reload, never by briefly showing the underlying game.

### State persistence

Practice progress is kept separately for the current tab. Clear it on exit or completion. Restore a pending question on reload. Version 2 saves in `my-cows:daily:v2`. The old `my-cows:daily` record remains untouched. Only the tutorial preference carries over. Prior three-minute attempts and results cannot be resumed or mixed into this two-minute competition.

Suggested fields:
- `challengeDateUTC`, `generatorVersion`, `tutorialSeen`.
- Three level records: locked, unlocked, in progress or completed; final active/banked cows; final score; optional accuracy/spotting stats.
- Current attempt: elapsed active time, distance travelled, speed, active/banked balances, consumed encounter IDs, neutralized graveyard IDs, processed expired graveyard IDs, and pending herd question/answer options (if any).
- Persist encounter actions and state transitions immediately; periodically checkpoint the driving position. Resume an interrupted drive in a covered paused state with the same generated route and state, or restore its active question.
- Do not let storage manipulation or clearing storage become a supported game feature. Local-only scores are socially comparable, not formally cheat-proof; device clock tampering and client edits cannot be fully prevented without a backend.

## 8. Input, responsiveness and accessibility

- Touch and mouse: click/tap an encounter, speed segment, pause/resume control or count tile. Use appropriately sized hit regions; ensure HUD pointer events never trigger the world beneath.
- Desktop keyboard: proposed shortcuts 1/2/3 for Slow/Normal/Fast during driving; Space or Escape for pause/resume; 1–4 for selecting the four answer tiles only while a question is active.
- Do not allow unintended double-taps, multi-touch actions or key repeats to process an encounter twice.
- Prevent accidental scroll or zoom gestures in the active game canvas while retaining normal browser accessibility outside it.
- Use legible numerals, high contrast, visible focus states, and avoid relying solely on color for a correct/incorrect result or speed.
- Test on narrow portrait phones, larger phones/tablets and laptop screens. Maintain the same logical gameplay viewport and encounter visibility across all devices.

## 9. Asset production checklist

Create reusable assets in a consistent perspective, scale, palette and texture, not a series of full-screen illustrations.

- [ ] Straight road tile and dashed markings; grass and meadow texture variants; stream sections; overhead hill/rock/snow terrain pieces.
- [ ] Small vintage overhead red car.
- [ ] Cow sprites: brown/cream and black/cream, multiple overhead poses/orientations; separate sheep and goat sprites.
- [ ] Identical, single designated bank barn sprite with red roof and white X emblem.
- [ ] Recognizable church sprite, graveyard headstones/wall cluster, visually distinct ordinary cottages and farmhouses.
- [ ] Bushes, trees (including blossoms), flowers, snow patches, rocks, fences, non-graveyard low stone walls.
- [ ] Cream floating HUD, cow/barn/trophy pictograms, pause, timer and three speed-control icons.
- [ ] Shared cow-mascot illustration for question and pause screens; Alpine title art for daily overview.

Use the reference image to guide individual sprites, not to crop a static screenshot into gameplay or to bake interactive elements into terrain. The generator should be able to place assets independently and consistently.

## 10. MVP acceptance criteria

- [ ] Completed levels can be retried without altering official results, pending attempts, daily totals or unlocks.
- [ ] Partially departed herds accept taps on visible cows beside the speed control. Speed changes never open a question.
- [ ] The upper levels show distinct alpine terrain, sheep and goats are cow-sized and mixed into herds, and smaller graveyards remain tappable.

- [ ] A user can complete the three drives in order; earlier drive results remain visible, the next drive unlocks only after completion, and the total matches the sum of all three.
- [ ] Every drive starts at zero and ends at precisely 120 active seconds regardless of speed, answer time or pause duration.
- [ ] Clicking an eligible herd opens four unique nearby answer choices and hides the entire game scene. A correct answer adds exactly the correct count; a wrong answer adds zero; the herd cannot be reopened.
- [ ] Question time is unlimited, gameplay/timer freeze, and no interaction returns to the herd without submitting a choice.
- [ ] Clicking a church doubles active cows only; a second click on the same church has no effect.
- [ ] Clicking a graveyard prevents its penalty; a missed graveyard resets active but not banked cows exactly once; false alarms have no effect.
- [ ] Clicking a barn moves floor(active/2) to banked cows once. Barn rarity and spacing are enforced; all bank barns use the identical sprite.
- [ ] Speed changes distance per second, not remaining time or generated world layout.
- [ ] The same date, level and version generate identical route data and questions on repeat tests, incl. after different click sequences, device sizes and frame rates.
- [ ] The safe interaction region leaves all relevant encounters identifiable and tappable; partially occluded cows remain countable and different herds distinct.
- [ ] Manual pause and tab hiding freeze the simulation and completely conceal the world; reload restores a pending question or paused attempt without revealing hidden information.
- [ ] Desktop and mobile show equivalent playable world regions with consistent ordering, usable controls and no clipping or obstructed encounter hit areas.
- [ ] Refreshing does not duplicate scores, erase today's finished levels, allow repeated encounter use, or create a rerolled daily attempt.
- [ ] Sharing produces readable date, level scores and daily total; no accounts or server required.
- [ ] Visual appearance is recognizably the reference's retro Alpine holiday style, with straight road, overhead sprites and floating cream HUD.

## 11. Implementation order and boundaries

1. Implement pure state transitions, seeded route generation, scoring and unit tests.
2. Build a single playable vertical-scrolling drive with temporary sprites, constant-width road, selectable speed, encounter hit testing and timer.
3. Add the count-question and pause overlays, church/graveyard/barn mechanics, and verify all one-use and expiration rules.
4. Replace placeholder sprites with a coherent retro Alpine asset set; refine HUD, mobile/desktop inputs and scene generation.
5. Add the three-stage daily progression, persistence, tutorial and score sharing.
6. Playtest all difficulty levels and tune density, reaction windows, barn rarity, obscuration and speed multipliers. Provide repeatable seeds for automated tests.

Do not add real-time multiplayer, ghost opponents, extra power-ups, player-controlled steering, additional encounter types, purchases, login, online leaderboards or unrelated menus for the MVP.

### Explicit requirements vs. implementation defaults

Core game rules, rarity of barns, three sequential daily drives, 120-second active driving time, hidden unlimited-time four-choice counting questions, 2D straight road, retro Alpine style and floating HUD are requirements. The 6–10, 6–15 and 6–20 cow ranges are required for this playtest. Other balancing values (density, barn spacing, speed multipliers), recommended stack, viewport dimensions, keyboard shortcuts, one official attempt with resume and optional retries, automatic tab pause, and optional statistics are proposed defaults to validate during implementation and playtesting.
