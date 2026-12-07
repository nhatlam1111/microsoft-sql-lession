import { expressionTableStory } from './expression-table-story.mts';
import { renderTableFlow } from './render-table-flow.mts';

await renderTableFlow('2.8', '2-8-dates', (query, steps) => expressionTableStory('2-8-dates', query, steps),
  ['scripts/animations/expression-table-story.mts', 'scripts/animations/render-dates.mts']);
