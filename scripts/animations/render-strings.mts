import { expressionTableStory } from './expression-table-story.mts';
import { renderTableFlow } from './render-table-flow.mts';

await renderTableFlow('2.7', '2-7-strings', (query, steps) => expressionTableStory('2-7-strings', query, steps),
  ['scripts/animations/expression-table-story.mts', 'scripts/animations/render-strings.mts']);
