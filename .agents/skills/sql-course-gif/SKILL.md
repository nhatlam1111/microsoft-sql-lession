---
name: sql-course-gif
description: Create, revise or verify storyboards and animated GIFs for SQL Server lessons for business analysts and project managers. Use when a lesson ID, SQL statement, function or concept needs a visual explanation of how data or state changes.
---

# SQL Server lesson GIFs

An Excel user should be able to point at a record and explain why it survived a filter, where an output cell came from or when a state changed. Give each independently taught statement one complete animation. A clause may need several beats. Put the active SQL above the table or diagram. Keep Vietnamese learner text, SQL literals, aliases and data exactly as the lesson uses them. Put explanations, scope details and evidence in the accompanying material.

## Start with the lesson

1. Read the animation section of the [authoring workflow](../../../docs/bien-soan.md) and [course conventions §2.6a](../../../docs/quy-uoc.md#26a-ảnh-động-và-hình-tĩnh-theo-bước-thí-điểm-bài-21). Find the lesson in the [course map](references/course-map.md). Open its MDX and read the SQL immediately before the flow, the `query`, `steps`, relevant drawer and self-check. Use `course-author` when editing the lesson itself.
2. Match the deliverable to the request. For a storyboard, supply the before, moving and settled frames. For a GIF, render and inspect the encoded file. For site integration, also produce the site's asset set. When given only a lesson ID, identify the independently taught statements and assign a distinct unit ID to each. For outlines, label proposed data and assumptions.
3. Choose a question the picture can answer, a stable key, a representative record and one with a different outcome. Trace them through the actual predicates or state changes. Check multiplicity, composite keys, NULL, intermediate values and totals over the full input. Use the lesson's verified data and follow §§3 and 5 for any additional SQL verification.
4. Look up the operation in the [shared motion patterns](references/authoring.md#operation-patterns). Fill in the [scene record](references/authoring.md#scene-record) with this unit's anchors, keys, movement and timing. Reuse the saved record when continuing an existing unit. The [lesson map](references/course-map.md) supplies teaching cases. The [video studies](references/video-motion.md) show observed gestures. When an existing site render or a video uses a different layout, follow §2.6a for the new storyboard.
5. Render using the [preview or site instructions](references/render.md). At each handoff compare the settled table with the first table of the next clause. Use the [2.2 timing example](references/authoring.md#worked-timing-for-lesson-22) for a single table and the [3.5 example](references/authoring.md#worked-join-for-lesson-35) for two sources.

## Deliver

- Supply the requested GIF or storyboard, reproducible scene source, data scope and verification limits. For an integrated lesson, include the poster, step stills, HTML tables and manifest specified in the [repository rendering guide](../../../scripts/animations/README.md).
- Inspect a moving frame from each operation and the final reading hold in the encoded GIF. At 720 px, follow one key through the action and read Vietnamese marks, SQL quotes and the last digit in each row. At 390 px, check the original-size image or static table as appropriate. Report source, live SQL, decoded image, built HTML and interactive checks separately according to the work performed.

**Example request** — “Use $sql-course-gif for lesson 3.15. Show the departmental total appearing beside each salary row. Deliver the preview and a frame from the calculation.”
