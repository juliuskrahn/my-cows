# My Cows! development log

The original README is the design brief. The adjacent Alpine PNG is the visual reference.

## Roadmap and acceptance checks

1. **Rules and route** — reproducible layouts, distinct choices, safe spacing, exact active clock, one-use actions and expiry tests.
2. **Playable drive** — one scrolling 360 × 640 world with a fixed car, pointer input, speed selection and a working timer.
3. **Interruptions and feedback** — cover the scene on questions and pauses, validate keyboard input, freeze time, handle misses and answer feedback.
4. **Art and controls** — build reusable Alpine sprites, scrolling terrain, illustrated menus and compact floating controls. Review screenshots at phone and laptop sizes.
5. **Daily challenge** — lock three sequential drives, save interrupted play and final scores, show first-use help and share results. Check reloads and UTC rollover.
6. **Playtest and polish** — test all levels, adjust visibility and pacing, check frame costs, document remaining risks.

## Current iteration — small-screen tutorial

- Completed. First launch and Help use a separate footer with a minimum 44 CSS pixel button height. Only the rules scroll. Short screens use smaller artwork or a compact title. Driving dimensions stay unchanged.
- Passed `npm run test:tutorial` in Chrome with Playwright touch emulation across seven viewport sizes including 280×500 and 568×320, plus a swipe with enlarged text at 320×460. Checked screenshots and verified the player could continue into a drive.
- Passed `npm test` and `npm run test:browser -- compact` with three completed drives and no browser warnings. Physical phone and Safari checks remain open.

## Previous iteration — Home and event sounds

- Completed — removed the waltz and its scheduler. Embedded CC0 Freesound previews 700378 and 480014 in assets/effects.js. The first 3.3 seconds of the church recording have 160 ms and 720 ms fades. Listened to both edited clips.
- Completed — Home ends practice and preserves the paused official run. Resume continues from the overview.
- Verified — npm test and npm run test:browser -- compact passed. All three drives and retries completed, with zero browser warnings or errors. Offline rendering measured zero idle signal and a 0.509 peak with all effects playing together. A separate desktop file:// check verified speed and saved progress across Home and Resume.

## Previous iteration — interface, scenery and sound

- Completed — smaller one-line level names and Retry pills. The button hit areas remain at least 44 CSS pixels on the tested phone sizes.
- Completed — counts from 12 upward on levels 2 and 3 use a span of five or six cows, with a maximum offset of three. Smaller questions and already open questions retain their options.
- Completed — three car icons, including a skidding coupe for Fast. “Uiuiui!”, “Golly gee!” and “Oh boy!” accompany Fast, missed graves and incorrect guesses.
- Completed — occasional duck ponds on level 1 and decorated firs on level 3. Retained the original mountain snow coverage. Scenery does not affect the route.
- Completed — live Web Audio for a quiet 16-bar waltz, a stylized moo, wedding bells, a wooden barn latch and a single low toll. No audio files or network requests. The player chose this approach after DNS failures blocked downloading the initial recordings.
- Validated — engine, UI and Playwright checks passed. Reviewed menu, reaction, question, pond and mountain screenshots. Listened through the synthesized mix and adjusted the moo and bell envelopes.

## Previous iteration — retries and Alpine terrain

Update README and PROGRESS before implementing each change. Record the observed results after validation.

- Completed — shrank graveyards and screened some of the headstones with shrubs, firs and rocks. The tap area is unchanged.
- Completed — redrew sheep and goats at cow scale. Extra animals use a separate seeded stream that favours clear spaces surrounded by cows. Cow positions, counts, questions and encounter spacing stay compatible with v2 saves.
- Completed — kept visible cows tappable down to the canvas edge. Speed controls still take precedence over gameplay.
- Completed — gave level 2 forested ridges and level 3 more exposed rock, cooler grass and wider snowfields.
- Completed — added unlimited practice for each completed drive that day. A separate HUD and result show the retry score. Leaving from pause or completing a retry clears its tab save.
- Validated — both test suites passed. Reviewed all three landscapes, small graveyards, mixed herds and practice screens at phone sizes. See browser checks below.

## Status

The two-minute v2 playtest includes practice, the new visuals, wider choices and offline sound. Playwright Core now runs the game on a local HTTP server in a separate headless Chrome session. Device profiles emulate touch and viewport size. Physical device testing remains open.

## Current balance — 26 December 2026

Each level lasts 120 seconds of active driving. The timer stops for questions, feedback and pauses. The HUD still uses the original phone-friendly control sizes.

| Level | Cows per herd | Herds | Churches | Graveyards |
| --- | ---: | ---: | ---: | ---: |
| Meadow Meander | 6–10 | 15.96 | 4.13 | 4.23 |
| Alpine Adventure | 6–15 | 19.92 | 5.31 | 5.26 |
| Mountain Madness | 6–20 | 24.15 | 6.42 | 6.47 |

The last three columns are mean counts reached at Normal over 366 dates. The previous three-minute routes averaged 11.37, 14.38 and 17.67 herds. Each level now draws every size from a seeded shuffle before refilling, with no immediate repeats. Randomized encounter order and closer spacing on opposite verges create more simultaneous decisions. The first barn is still reachable at Slow and only Fast or mixed driving can reach an occasional second barn.

World sprites are 16% smaller and the road is 28 units wide. The new graveyard sizes target 49%, 44% and 40% of the original drawing while keeping a 62 × 48 hit area. A cow has a 25-unit tap radius. Gaps within the herd also work, except direct hits on sheep or goats. Only cows determine the activation window. Herd eligibility lasts until the trailing cow clears the bottom edge. Engine tests covered every cow centre at herd entry and again at y=636 on 1,098 routes.

## Launch and controls

Open `index.html` in a recent browser with the neighbouring folders intact. No install or build step. For development, run `python -m http.server 8000 --bind 127.0.0.1` from this folder and open http://127.0.0.1:8000. Stick with one browser and origin to retain saves.

Count the cows, then tap a cow or the space between cows. Sheep and goats do not count. Tap churches to double active cows, barns to bank half and graveyards to avoid losing active cows. Select a speed or use 1–3. Press M or use the speaker on menu, pause or question screens to toggle all audio. Press Space or Escape to pause or resume. In questions, keys 1–4 select tiles in reading order. An interrupted drive opens directly on its covered Resume screen or its unanswered question.

## Rules and interface verification

- **Engine** — `node tests/engine.test.js` passed. Checked 366 dates × 3 levels, deterministic data, option quality, spacing, hit tests at animal centres, bank placement, duplicate actions, mixed speeds, pause, exact expiry and final-frame ordering. Sampled maximum upper bound was 296,928 cows in a single drive.
- **Drive and overlays** — `node tests/ui.test.js` passed. A virtual clock and small DOM/Canvas test doubles execute the actual scripts and handlers. Simulated input widths of 320, 430 and 520 pixels, 120-second drives, a long unanswered question, keyboard controls, hidden tabs, reloading and a stale save. This suite does not lay out CSS or measure graphics performance.
- **Daily journey** — the same test completes all levels, checks the live total against independent calculations and verifies completed scores after reloading. The 2026-12-25 fixture scores 0, 1,149 and 3,348 for its particular input sequence. Checked midnight rollover on the finished overview and during a drive. Share, clipboard and manual-copy branches passed with test doubles.
- **Art** — inspected offline rasterizations of the renderer’s vector draw commands for all three levels. Moved foliage closer to isolated cows, moved snow away from water, smoothed creek bends and adjusted wall shadows. These reviews covered the world and sprites only. The original reference remains untouched.
- **Pacing** — the shortest sampled full visibility window was 3.3125 seconds at Fast, excluding truncation by the start or end of a drive.

## Earlier full-profile browser testing

**2026-12-26 verification** — `npm test` and `npm run test:browser` exited successfully. Playwright Core 1.60.0 used installed Chrome 160.0.8195.44. The registry was unreachable here, so installation used a cached npm package. A clean offline install from the lockfile was also checked in a temporary directory. Edge failed during launch and was not tested.

| Chrome profile | Input | Drives completed | Score |
| --- | --- | ---: | ---: |
| 1440 × 900 | Mouse and keyboard | 3 | 4,660 |
| 390 × 844 | Emulated touch | 3 | 4,660 |
| 320 × 568 | Emulated touch | 3 | 4,660 |
| 768 × 1024 | Emulated touch | 1 | 163 |

No page, console or request errors and no console warnings. Captured 103 screenshots. Inspected desktop and mobile examples, including the 20-cow herd on a 320-pixel phone and the smaller graveyards. Emulated phone taps in the spaces between animals and desktop clicks 19 logical units beyond the outer cow’s centre opened all three maximum-size questions. The browser fixture deliberately skips one graveyard after banking and submits one wrong answer. Its drive scores were 163, 1,149 and 3,348.

The same profiles completed 10 practice runs in total. Tests tapped a cow beside the speed selector at y=607 or below it at y=634. They also checked direct taps on distractors, the practice score, a pending question across reload, ending practice from pause, and repeating a retry. The saved official record was byte-for-byte identical before and after each retry. Unlocks and share text matched the original results.

The full run measured 54 fps on desktop and 59.9 fps on emulated mobile. The 95th percentile frame times were 16.9 and 17 ms. The longest desktop frame took 633.6 ms. Two further desktop samples measured 50.9 and 60 fps with worst intervals of 733.3 and 20.3 ms. A second mobile sample measured 60 fps with a 20.2 ms maximum.

The UI suite verifies event-to-sound mapping with a test double. Playwright checks mute persistence, live AudioContext start, suspension, resume and closure. In the previous build Chrome also rendered each voice, the music and a 40-second mix offline. All produced nonzero signals without clipping. Music peaked at 0.056 and effects at 0.18–0.31 on a scale of 0–1. Use `npm run test:browser -- audio` for just the audio checks.

The optional test dependency is pinned in `package-lock.json`. Use a recent Node.js LTS and installed Google Chrome. Run these commands in the project folder.

```powershell
npm ci
npm test
npm run test:browser
```

The game itself still runs without npm. The browser test script starts and stops its own loopback server and uses a fresh browser context for each profile. It does not change player saves. Run `npm run test:browser -- mobile` for one profile. Other choices are `compact`, `tablet` and `desktop`. If Chrome is unavailable, install the Playwright browser with `npx playwright-core install chromium` and set `$env:COWS_BROWSER='chromium'` in PowerShell before running the browser suite.

- `tests/browser.test.js` uses the 2026-12-25 UTC fixture with Playwright's clock. Pointer inputs target animal and landmark coordinates generated by the engine. The test verifies scores through the visible UI. It checks correct and wrong answers, one-use actions, banking, missed and protected graveyards, speed, pausing, reloading, progression and manual copy. Each 120-second clock is advanced in steps.
- Separate real-time checks measure animation frame intervals for eight seconds at Fast on desktop and mobile. These numbers reflect the host browser and its scheduler. They are not measurements of physical phone hardware.
- Screenshots and `report.json` are written under `test-results/`. A failed run also writes a failure screenshot when possible. Reruns replace the corresponding outputs. The directory is ignored by Git.
- The first extended browser run exposed a manual sharing fallback that looked for a literal backslash followed by n. It now detects line breaks, selects the full text and provides a return button. Compact controls were enlarged to meet a 44 CSS pixel target. The tests check clipping, target dimensions, obstruction and HUD boundaries.

## Decisions

Use local scripts with a small shared namespace, Canvas 2D and native HTML controls. No installation, runtime libraries, remote files or backend. Keep rules independent of browser and drawing APIs. Keep date, version and level in each route seed.

- `src/engine.js` controls the v2 UTC routes, FNV-1a and Mulberry32 streams, scoring, hit tests and integer microsecond clock. Speeds are 48, 64 and 96 world units per second. Bounds protect the HUD. Exactly one barn is guaranteed and a second has a 28% chance farther along the route.
- `src/world.js` caches four short landscape strips and preloads the next one. `src/art.js` supplies path-based sprites and icons. The PNGs in `assets` are original decorative illustrations for menus and margins.
- `src/audio.js` plays event sounds. The audio clock runs independently of the gameplay timer. Mute preferences use `my-cows:muted` and never write daily records.
- `src/app.js` handles inputs and screens. `src/daily.js` stores scores by date and one active attempt under `my-cows:daily:v2`. Practice saves use sessionStorage under `my-cows:practice:v2` and bypass the official writer. Actions and transitions save immediately. Position checkpoints run every second. The v1 record at `my-cows:daily` stays untouched. Only the tutorial preference carries over. Three-minute attempts cannot resume in the two-minute edition. The overview flags prior progress when applicable.

## Open issues and next steps

The desktop frame hitch is intermittent. A separate 12-second comparison caught a 1,234 ms frame gap on the idle overview and none above 50 ms during Fast driving. Chrome reported no long tasks in either sample. The cause remains unconfirmed. Compare on physical hardware before changing rendering or clock behaviour.

1. Verify sound balance and touch comfort on physical hardware, iOS Safari, browser back/forward restoration and native sharing. Browser tests deliberately avoid the OS share sheet and system clipboard.
2. Compare full real-time drives with the current automated pacing results. Check whether players can distinguish mixed herds of 20 cows at Normal and spot the new graveyards on Hard.
3. Direct-file storage depends on browser policy. A hard crash can lose up to about one checkpoint of movement. Scores are local and switching browsers or origins starts a separate record. No known failing automated tests.
