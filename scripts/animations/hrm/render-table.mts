import assert from 'node:assert/strict';
import { renderTableFlow } from '../render-table-flow.mts';
import { convertStory } from './2-8-convert.mts';
import { ratioStory } from './2-9-ratio.mts';
import { monthStory } from './2-10-month.mts';

export const tableEntry = 'scripts/animations/hrm/render-table.mts';
export const tableStories = new Map([
  ['2-8-convert', convertStory],
  ['2-9-ratio', ratioStory],
  ['2-10-month', monthStory],
]);

if (import.meta.main) {
  const [, , , num, id] = process.argv;
  const story = tableStories.get(id);
  assert(story, `Thiếu kịch bản cho ${id}.`);
  await renderTableFlow(num, id, story, [
    tableEntry, 'scripts/animations/hrm/table-story.mts', `scripts/animations/hrm/${id}.mts`,
  ]);
}
