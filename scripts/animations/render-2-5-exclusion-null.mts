import { nullExclusionStory } from './chapter-two-variant-story.mts';
import { renderTableFlow } from './render-table-flow.mts';

await renderTableFlow('2.5', '2-5-exclusion-null', nullExclusionStory, [
  'scripts/animations/chapter-two-variant-story.mts',
  'scripts/animations/render-2-5-exclusion-null.mts',
]);