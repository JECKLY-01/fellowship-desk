// What other agent sites may use: one read-only search of public facts.
import { inputSchema, searchFellowships } from '../fellowships.js';

export function registerActions(actions) {
  actions.register({
    name: 'search_fellowships',
    description: 'List open fellowships and compare their recorded rules with a level and field. Never answers "eligible".',
    effect: 'read',
    availability: 'bridge',
    callerOrigins: ['*'],
    inputSchema,
    execute: searchFellowships,
  });
}
