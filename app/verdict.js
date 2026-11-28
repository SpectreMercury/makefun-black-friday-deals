// The "is it really a deal?" signal. judgeDeal() reads only what the source said about a price
// (a record low, a 90-day average, what other stores charge, or nothing but a list price) and
// returns a verdict, the evidence for it in plain words, the honest saving and a 0-100 score.

import { money } from './format.js';

export const VERDICTS = {
  record: { label: 'New record low', tier: 'proven', base: 90 },
  matches: { label: 'Matches record low', tier: 'proven', base: 82 },
  strong: { label: 'Strong price', tier: 'strong', base: 70 },
  beats: { label: 'Beats other stores', tier: 'strong', base: 66 },
  list: { label: 'List-price sale', tier: 'unproven', base: 45 },
  unproven: { label: 'Big claim, no proof', tier: 'unproven', base: 36 },
  routine: { label: 'Routine sale', tier: 'routine', base: 20 },
};

export const TIERS = {
  proven: 'Proven low',
  strong: 'Strong price',
  unproven: 'Unproven',
  routine: 'Routine',
};

const STRONG_UNDER_AVERAGE = 0.2; // a price this far under its 90-day average is more than a routine sale
const SMALL_CUT = 0.15; // a list-price cut smaller than this is routine
const BIG_CLAIM = 0.6; // a list-price cut this large with no history behind it is flagged
const PADDED_LIST = 1.25; // a list price this far above the 90-day average is padded

export function discountShare(deal) {
  return 1 - deal.price / deal.was;
}

function underAverage(deal) {
  return deal.avg ? 1 - deal.price / deal.avg : null;
}

function pickVerdict(deal) {
  const cut = discountShare(deal);
  const under = underAverage(deal);
  if (deal.low === 'new') return 'record';
  if (deal.low === 'match') return 'matches';
  if (under !== null) return under >= STRONG_UNDER_AVERAGE ? 'strong' : 'routine';
  if (deal.basis === 'elsewhere') return cut >= SMALL_CUT ? 'beats' : 'routine';
  if (cut < SMALL_CUT) return 'routine';
  return cut >= BIG_CLAIM ? 'unproven' : 'list';
}

function explain(deal, key) {
  const pct = (share) => `${Math.round(share * 100)}%`;
  const under = underAverage(deal);
  const average = deal.avg && under > 0 ? `${pct(under)} under its 90-day Amazon average of ${money(deal.avg)}` : '';
  switch (key) {
    case 'record':
      return average ? `Lowest price on record, ${average}.` : 'Lowest price the source has on record.';
    case 'matches':
      return average ? `Ties its all-time low, ${average}.` : 'Ties the lowest price on record.';
    case 'strong':
      return `${average[0].toUpperCase()}${average.slice(1)}.`;
    case 'beats':
      return `Other stores charge ${money(deal.was)} today.`;
    case 'routine':
      if (under !== null) return `Only ${pct(Math.max(under, 0))} under its 90-day average of ${money(deal.avg)}: it often sells near this.`;
      return `A small cut: ${pct(discountShare(deal))} off, with no price history given.`;
    case 'unproven':
      return `${pct(discountShare(deal))} off a list price with no price history behind it.`;
    default:
      return 'Measured against the list price only: the source gives no price history.';
  }
}

// The saving a shopper can count on: against the 90-day average where one is known, else the usual price.
export function honestSaving(deal) {
  const anchor = deal.avg && deal.avg < deal.was ? deal.avg : deal.was;
  return { anchor, amount: Math.max(anchor - deal.price, 0), share: Math.max(1 - deal.price / anchor, 0) };
}

export function isListPadded(deal) {
  return Boolean(deal.avg) && deal.basis !== 'average' && deal.was >= deal.avg * PADDED_LIST;
}

export function judgeDeal(deal) {
  const key = pickVerdict(deal);
  const verdict = VERDICTS[key];
  const honest = honestSaving(deal);
  const proven = verdict.tier === 'proven' || verdict.tier === 'strong';
  const score = Math.round(Math.min(verdict.base + honest.share * (proven ? 12 : 6) * 1.6, 100));
  return {
    key,
    label: verdict.label,
    tier: verdict.tier,
    evidence: explain(deal, key),
    padded: isListPadded(deal),
    honest,
    score,
  };
}
