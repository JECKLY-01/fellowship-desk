// Used by both this page and the bridge that partner sites call.
// It only ever receives a level and a field, so it never answers "eligible".
import { checkEligibility, deadlineText, isExpired, todayIso } from './rules.js';

export const LEVELS = ['high_school', 'diploma', 'bachelor', 'master', 'phd', 'recent_graduate'];

export const inputSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    field: { type: 'string', maxLength: 80, description: 'Field of study. Optional.' },
    level: { type: 'string', enum: LEVELS, description: 'Level of study. Optional.' },
  },
};

export function matchFellowships(listings, { field, level } = {}, today = todayIso()) {
  return listings.filter((l) => !isExpired(l, today)).map((listing) => {
    const profile = { level: level || '', field: field || '', country: '', skills: [] };
    const given = { level, field };
    const checks = checkEligibility(listing, profile, today).checks
      .filter((c) => c.rule !== 'country' && c.rule !== 'skills')
      .map((c) => (c.rule in given && !given[c.rule] && listing.eligibility[`${c.rule}s`].status === 'restricted'
        ? { ...c, result: 'unclear', reason: `No ${c.rule} was given.` }
        : c));
    return {
      title: listing.title,
      organisation: listing.organisation,
      deadline: deadlineText(listing, today),
      official_link: listing.officialUrl,
      application_fee: listing.applicationFee,
      last_verified: listing.lastVerified,
      match: checks.some((c) => c.result === 'not met') ? 'not eligible' : 'unclear',
      reasons: checks.map((c) => c.reason),
    };
  });
}

export async function searchFellowships(args) {
  const response = await fetch(new URL('data/listings.json', import.meta.url));
  if (!response.ok) throw new Error(`Listings could not load (HTTP ${response.status}).`);
  const { listings } = await response.json();
  return { today: todayIso(), results: matchFellowships(listings, args) };
}
