// Plain rules, with no AI model and no page code, so they can be tested.
// The assistant reports these verdicts; it does not make them up.

const norm = (text) => String(text).trim().toLowerCase();

// Today's date on the visitor's own calendar, as YYYY-MM-DD.
export function todayIso(now = new Date()) {
  const two = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

// A deadline of today still counts as open.
export function isExpired(listing, today) {
  return listing.deadline.status === 'fixed' && listing.deadline.date < today;
}

export function deadlineText(listing, today) {
  const { status, date } = listing.deadline;
  if (status === 'rolling') return 'rolling (no fixed date)';
  if (status !== 'fixed') return 'unclear (not stated)';
  return isExpired(listing, today) ? `EXPIRED (${date})` : date;
}

// Compare one rule with the profile. result is "met", "not met" or "unclear".
function checkRule(name, rule, profile) {
  const make = (result, reason) => ({ rule: name, result, reason, official_text: rule.sourceText });
  if (rule.status === 'unknown') return make('unclear', `The ${name} rule is not stated.`);
  if (rule.status === 'open') return make('met', `Open to any ${name}.`);
  const allowed = rule.values.join(', ');
  if (name === 'skills') {
    const have = new Set(profile.skills.map(norm));
    const missing = rule.values.filter((skill) => !have.has(norm(skill)));
    return missing.length
      ? make('not met', `Requires ${allowed}. Your profile does not list: ${missing.join(', ')}.`)
      : make('met', `You list all required skills: ${allowed}.`);
  }
  const mine = profile[name];
  if (rule.values.some((value) => norm(value) === norm(mine))) {
    return make('met', `Your ${name} "${mine}" is accepted.`);
  }
  // A field is typed freely ("Informatics" may mean "Computer Science"), so do not guess.
  if (name === 'field') {
    return make('unclear', `Your field "${mine}" does not exactly match the listed fields: ${allowed}.`);
  }
  return make('not met', `Your ${name} "${mine}" is not in the accepted list: ${allowed}.`);
}

export function checkEligibility(listing, profile, today) {
  const e = listing.eligibility;
  const checks = [
    checkRule('level', e.levels, profile),
    checkRule('field', e.fields, profile),
    checkRule('country', e.countries, profile),
    checkRule('skills', e.skills, profile),
  ];
  for (const text of e.otherRequirements) {
    checks.push({ rule: 'other', result: 'unclear', reason: `Your profile cannot check this: ${text}`, official_text: text });
  }
  if (!e.allRequirementsRecorded) {
    checks.push({ rule: 'completeness', result: 'unclear', reason: 'Not every official requirement has been recorded.', official_text: null });
  }
  if (isExpired(listing, today)) {
    checks.unshift({ rule: 'deadline', result: 'not met', reason: `Applications closed on ${listing.deadline.date}.`, official_text: null });
  }
  let verdict = 'eligible';
  if (checks.some((c) => c.result === 'unclear')) verdict = 'unclear';
  if (checks.some((c) => c.result === 'not met')) verdict = 'not eligible';
  return { verdict, checks };
}

// Build a calendar file (.ics) with an all-day deadline and an alert 7 days before.
export function buildReminder(listing, today, stamp = new Date()) {
  if (listing.deadline.status !== 'fixed') return { ok: false, reason: 'This listing has no fixed deadline date.' };
  if (isExpired(listing, today)) return { ok: false, reason: `The deadline passed on ${listing.deadline.date}.` };
  const day = listing.deadline.date.replaceAll('-', '');
  const next = new Date(`${listing.deadline.date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const escape = (text) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  // Calendar files limit lines to 75 bytes; long lines continue after a space.
  const fold = (line) => {
    const encoder = new TextEncoder();
    let out = '';
    let size = 0;
    for (const char of line) {
      const bytes = encoder.encode(char).length;
      if (size + bytes > 75) {
        out += '\r\n ';
        size = 1;
      }
      out += char;
      size += bytes;
    }
    return out;
  };
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Opportunity Finder//EN',
    'BEGIN:VEVENT',
    `UID:${listing.id}-${day}@opportunity-finder`,
    `DTSTAMP:${stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART;VALUE=DATE:${day}`,
    `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replaceAll('-', '')}`,
    `SUMMARY:${escape(`Deadline: ${listing.title}`)}`,
    `DESCRIPTION:${escape(`${listing.organisation}. Verify on the official page: ${listing.officialUrl} . Beware of application-fee scams.`)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Application deadline in 7 days',
    'TRIGGER:-P7D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return { ok: true, filename: `${listing.id}.ics`, text: `${lines.map(fold).join('\r\n')}\r\n` };
}
