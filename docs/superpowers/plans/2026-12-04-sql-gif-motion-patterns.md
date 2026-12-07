# Shared SQL GIF patterns implementation plan

> Follow the approved [design](../specs/2026-12-04-sql-gif-motion-patterns-design.md). Implement and verify the documentation together in this checkout.

**Goal.** Give Codex and Claude the same English instructions for reproducing the choreography of each SQL operation.

**Architecture.** In each repository copy of `sql-course-gif`, use `SKILL.md` to route authors to `references/authoring.md` for choreography, `course-map.md` for the lesson-specific case, `video-motion.md` for observations and `render.md` for timing and verification. Translate `agents/openai.yaml` for discovery.

**Tools.** Markdown, YAML, the repository's Node/Playwright preview renderer and Python/Pillow GIF inspector.

## Constraints and review focus

Preserve the existing working-copy changes, Vietnamese learner content, lesson and appendix links, example SQL and visual references. Check the course/video layout distinction, the timing of actual intermediate frames, one-to-many and unmatched joins, English heading links and parity between the two skills.

## Tasks

- [x] Implement the shared scene record and operation patterns in the authoring reference. Trace lesson 2.2 through WHERE and SELECT and lesson 3.5 through LEFT JOIN and WHERE against their MDX.
- [x] Translate the entry point, discovery text and other references. Keep all 52 lesson entries, six appendices and ten video frame studies. Preserve incoming fragment links.
- [x] Mirror the documents. Verify file contents, links and map coverage. Render the standalone lesson 2.2 example to a temporary location, decode it and inspect marking, mid-collapse, clause handoff and final hold.

## Verification

All 21 files in each skill tree matched byte for byte. All 249 checked relative links and fragments resolved across the two skill trees and the incoming workflow link. Both skill entry-point and discovery YAML files parsed. The map retained 52 lesson IDs and six appendices. All ten video frame studies linked to their images.

Separate standalone renders of lesson 2.2 from the two skill directories on the same machine produced SHA-256 `36B7130980E434E642E2D6B8B39A8E5405DDA052601AAF21C98C4B51A92DE0FD`. The GIF inspector decoded a 720 × 430 infinite loop with 28 distinct frames over 10,000 ms. The contact sheet showed all four marked records at 2000 ms, the collapsing NV001 row at 4000 ms, the same three surviving records at 4900 and 5300 ms, and the final aliases at 9900 ms. This verifies the saved example. Independent authoring of a new scene and the live site were outside this run.

The [independent source review](../../reviews/2026-12-04-sql-gif-motion-patterns-review.md) compared the choreography and timing against the 2.2 source and the 3.5 JOIN trace against the lesson MDX.
