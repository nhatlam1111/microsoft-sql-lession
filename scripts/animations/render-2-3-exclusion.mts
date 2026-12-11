import { exclusionStory } from './chapter-two-variant-story.mts';
import { renderTableFlow } from './render-table-flow.mts';

await renderTableFlow('2.3', '2-3-exclusion', exclusionStory, [
  'scripts/animations/chapter-two-variant-story.mts',
  'scripts/animations/render-2-3-exclusion.mts',
]);