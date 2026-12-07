# Shared motion patterns for SQL lesson GIFs

Two authors working in separate sessions should be able to storyboard the same SQL operation and agree on what moves, what stays fixed and how the next clause begins. Course conventions in §2.6a determine the choreography. The reference video and existing site renders illustrate particular implementations.

## Approaches

The course owner selected one shared pattern per SQL operation. The alternative was to specify every scene in every lesson, which would require maintaining the same filtering or projection sequence in many places. The lesson map supplies the query, tracked records and teaching point for each use of a pattern.

## Changes

- Write the skill entry point, its four Markdown references and its discovery metadata in English. Preserve SQL literals, identifiers, sample values and learner-facing Vietnamese. Mirror the edited files in the repository's Codex and Claude skill directories and preserve incoming documentation links.
- Put course motion patterns in the authoring reference. For each operation covered, name the input layout, fixed anchors, moving row or cell, direction and order of movement, simultaneous actions, visible midpoint, final hold and state inherited by the next clause. Cite the current course rules and renderer defaults where they apply. Keep observations about the external video in its own reference.
- Use the existing lesson 2.2 skill preview as a worked timing example. Record the number of positions and the initial and final holds for each beat. Sample a frame during the movement itself. These timings describe that example. A new unit records its chosen timings once so a later session can reproduce them.

## Worked example and acceptance

For lesson 2.2, keep the table header fixed. Mark NV002, NV003 and NV020 together and strike through NV001. Hold for comparison. Fade NV001 while reducing its row height. At the midpoint the rejected row is partly visible and the three retained rows have started moving up in their original order. SELECT starts with those rows and all five displayed columns. Collapse GioiTinh, then change the four remaining headings to their aliases.

Verify the English instructions against the lesson data, the preview scene and decoded GIF frames at marking, mid-collapse and the handoff to SELECT. Trace a LEFT JOIN example separately to check that the pattern distinguishes independent input tables from a single table being filtered. Check affected Markdown links and compare the two skill copies byte for byte. The deliverable is the authoring guidance. Existing lessons and published assets are outside the edit scope.
