// The one thing the agent can do on this page.
import { inputSchema, searchFellowships } from './fellowships.js';

export function registerActions(actions) {
  actions.register({
    name: 'search_fellowships',
    description: 'List open fellowships and compare their recorded rules with a level and field. Never answers "eligible".',
    effect: 'read',
    inputSchema,
    execute: searchFellowships,
  });
}
