import { expressionTableStory } from './expression-table-story.mts';
import { renderTableFlow } from './render-table-flow.mts';

await renderTableFlow('2.9', '2-9-case', (query, steps) => expressionTableStory('2-9-case', query, steps),
  ['scripts/animations/expression-table-story.mts', 'scripts/animations/render-case.mts']);
