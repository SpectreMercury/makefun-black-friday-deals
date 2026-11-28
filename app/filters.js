// Search, filters and sorting. The whole state lives in the address (#q=lego&store=eBay&min=40),
// so a filtered view can be bookmarked or shared and the back button undoes a filter.

import { discountShare } from './verdict.js';

export const DEFAULT_STATE = { q: '', cat: '', store: '', min: 0, tier: '', sort: 'best', deal: '' };

export const DISCOUNT_STEPS = [0, 20, 40, 60];

export const SORTS = {
  best: 'Best deals first',
  percent: 'Biggest % off',
  dollars: 'Most money saved',
  cheap: 'Lowest price',
  name: 'Product A to Z',
};

export function readStateFromHash(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const state = { ...DEFAULT_STATE };
  for (const key of Object.keys(state)) {
    if (!params.has(key)) continue;
    state[key] = key === 'min' ? Number(params.get(key)) || 0 : params.get(key);
  }
  if (!SORTS[state.sort]) state.sort = DEFAULT_STATE.sort;
  return state;
}

export function writeStateToHash(state) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(state)) {
    if (value !== DEFAULT_STATE[key]) params.set(key, value);
  }
  const text = params.toString();
  return text ? `#${text}` : '#';
}

export function countActiveFilters(state) {
  return ['q', 'cat', 'store', 'min', 'tier'].filter((key) => state[key] !== DEFAULT_STATE[key]).length;
}

function matchesSearch(deal, words) {
  const haystack = `${deal.name} ${deal.store} ${deal.cat} ${deal.note || ''} ${deal.code || ''}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

// `rows` are { deal, verdict } pairs; `skip` leaves one filter out, which is how option counts are made.
export function filterDeals(rows, state, skip = '') {
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter(({ deal, verdict }) => {
    if (words.length && !matchesSearch(deal, words)) return false;
    if (skip !== 'cat' && state.cat && deal.cat !== state.cat) return false;
    if (skip !== 'store' && state.store && deal.store !== state.store) return false;
    if (skip !== 'tier' && state.tier && verdict.tier !== state.tier) return false;
    if (skip !== 'min' && state.min && discountShare(deal) * 100 < state.min) return false;
    return true;
  });
}

const COMPARE = {
  best: (a, b) => b.verdict.score - a.verdict.score || discountShare(b.deal) - discountShare(a.deal),
  percent: (a, b) => discountShare(b.deal) - discountShare(a.deal),
  dollars: (a, b) => b.deal.was - b.deal.price - (a.deal.was - a.deal.price),
  cheap: (a, b) => a.deal.price - b.deal.price,
  name: (a, b) => a.deal.name.localeCompare(b.deal.name),
};

export function sortDeals(rows, sort) {
  return [...rows].sort(COMPARE[sort] || COMPARE.best);
}

// How many deals each option of one filter would show, given every other filter.
export function countOptions(rows, state, key, valueOf) {
  const counts = new Map();
  for (const row of filterDeals(rows, state, key)) {
    const value = valueOf(row);
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  return counts;
}

// The same product at other stores, cheapest first.
export function sameProductElsewhere(rows, deal) {
  if (!deal.group) return [];
  return rows.filter((row) => row.deal.group === deal.group && row.deal.id !== deal.id).sort(COMPARE.cheap);
}
