import { topWithTiesStory } from './chapter-two-variant-story.mts';
import { renderTableFlow } from './render-table-flow.mts';

await renderTableFlow('2.4', '2-4-top-with-ties', topWithTiesStory, [
  'scripts/animations/chapter-two-variant-story.mts',
  'scripts/animations/render-2-4-top-with-ties.mts',
]);