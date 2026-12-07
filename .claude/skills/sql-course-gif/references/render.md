# Render and inspect lesson GIFs

Run commands from the repository root. The examples use the Codex skill path. The Claude copy has the same scripts and assets under `.claude/skills/sql-course-gif`. The standalone renderer needs Node 24+, the repository dependencies including Playwright, a supported Chrome installation and Python with Pillow. Set `CHROME_CHANNEL` or `PYTHON` to select the browser channel or Python executable. Give each preview run its own output directory.

## Standalone preview

Render the skill's single-table example from the real lesson 2.2 data. Follow the [worked timing table](authoring.md#worked-timing-for-lesson-22) when inspecting the decoded frames.

~~~sh
node .agents/skills/sql-course-gif/scripts/render-preview.mjs --lesson 2.2 --unit 2-2-where --scene .agents/skills/sql-course-gif/assets/where.html --out temp/gif-review/where.gif
python .agents/skills/sql-course-gif/scripts/inspect-gif.py temp/gif-review/where.gif --expect-ms 10000 --times 0,2000,4000,4900,5300,6000,6900,7900,9900 --sheet temp/gif-review/where-frames.png
~~~

**Choose data.** With an AnimatedFlow, supply the lesson and unit IDs to load its query/steps or concept. A lesson with a single valid RunFlow, such as 3.15, accepts `--lesson 3.15` alone and returns the preview ID `run-flow-preview`. If several anonymous flows are present, no flow exists or the preceding SQL differs from the query, consult the MDX and resolve the intended statement, tables and assumptions. For a standalone preview, pass a small sourced JSON input with `--data data.json` in place of both selectors. Identify each table's source in the unit record and label invented outline data. Reconcile the SQL and data before integration.

**Write the scene.** Use the [2.2 HTML](../assets/where.html) as a base for another single-table scene. Name the new scene for its unit and replace the layout, beats and data bindings using its scene record. Use `textContent` for data and `value ?? 'NULL'` to preserve empty strings and zero. Keep the current SQL above the data. Set width and height to contain the full scene, up to 1080 px wide. Resolve overflow by changing the excerpt or splitting a beat. Inspect cell interiors for clipping even when the viewport check passes.

### Preview timing

The local HTML exposes `window.prepare(data)`, returning `{width, height, scenes}`. Each scene specifies `{positions, leadMs, holdMs}`. Positions include the first and last image. Supply at least two positions. Both holds must be positive integers divisible by 10 ms. Each interior position lasts 100 ms.

- Total duration in milliseconds is `leadMs + (positions - 2) * 100 + holdMs`. Ten positions with holds of 800 and 2000 ms give 3600 ms.
- `window.draw(sceneIndex, p)` renders progress `p = i / (positions - 1)`, for position indices starting at zero. Draw every state from the same data and progress. Use deterministic geometry, preload relative local assets and await asynchronous preparation or drawing. Driving motion from wall time, random values or running CSS transitions makes captures depend on the session.
- Add the durations of preceding beats to locate a moving position in the GIF. For lesson 2.2 the row-collapse beat starts at 3400 ms. Its first 300 ms hold position 0. Position 4 of indices 0–8 starts at 4000 ms and shows half the row height. The 5300 ms frame is the opening of SELECT and should match the preceding held table.
- The bundled encoder uses one palette for the PNG frames and writes their delays to the GIF. It may merge identical frames. Compare elapsed time and content at each checkpoint. The renderer replaces its output once encoding succeeds. Deliver the GIF with the scene source, input JSON when applicable, excerpt scope and location of the static table.

## Site assets

1. Use the unit's command in the [repository rendering guide](../../../../scripts/animations/README.md). Match the animation ID, SQL and steps in the MDX to the manifest. For example, `npm run render:where-gif` writes the **site** assets for 2.2. Its scene and timings can differ from the standalone example. For a new storyboard use the [course patterns](authoring.md#operation-patterns).
2. To integrate an approved design, update the lesson's rendering source, include its dependencies in the fingerprint, then export the GIF, poster, step stills and manifest. For a new unit, establish its source and ID according to the repository conventions.
3. Verify the affected parts under course conventions §4.4. For player changes run `npm test -- tests/animated-flow.test.ts`. To check the built page, run `npm run build`, `npm run check:dist` and `npm run preview -- --port 4322`, then open that lesson and inspect the animation and static table.

## Read the encoded result

Open the contact sheet at the before, moving and settled timestamps for each distinct operation. Sample the interval when geometry is actually changing and a point near the end of the final hold. Follow a single value from source to destination. Inspect final headers, NULLs, duplicate keys, branch counts and DML before/after states against the source.

The inspector decodes each frame, checks infinite looping and positive delays, reports the number of distinct images, and optionally verifies the total duration. Supply `--times ... --sheet FILE.png` together. Timestamps start at zero and end before the total duration. Content, SQL correctness and readability require separate inspection.

Watch a full loop at 720 px and identify the key, action and destination at normal speed. At 390 px, trace the same record in the supplied static table or original-size image. On the site, check the affected HTML/stills, keyboard controls, pause/restart, reduced motion and image fallback. When reviewing only a contact sheet or a standalone preview, record that scope. Keep live SQL evidence separate from MDX checks.

If text jumps, compare the font and header anchors across adjacent frames. If values appear at their destination before the movement finishes, inspect their reveal threshold. Split a calculation into consecutive beats of the same clause when the intermediate values cannot be followed at reading speed.
