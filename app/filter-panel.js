// The filter controls: category, store, discount and verdict options with live counts, the sort
// menu, and the row of removable chips that shows which filters are on.

import { escapeHtml } from './format.js';
import { DISCOUNT_STEPS, SORTS, countOptions, writeStateToHash } from './filters.js';
import { TIERS, discountShare } from './verdict.js';

function optionLink(state, key, value, label, count) {
  const on = state[key] === value;
  const next = writeStateToHash({ ...state, deal: '', [key]: on && value !== '' && value !== 0 ? (key === 'min' ? 0 : '') : value });
  const cls = `opt${on ? ' on' : ''}${count === 0 && !on ? ' none' : ''}`;
  return `<a class="${cls}" href="${next}" aria-pressed="${on}"><span>${escapeHtml(label)}</span><i>${count}</i></a>`;
}

function renderGroup(title, key, links) {
  return `<section class="group group-${key}"><h2>${title}</h2><div class="opts">${links.join('')}</div></section>`;
}

export function renderFilterGroups(rows, state) {
  const total = (key) => [...countOptions(rows, state, key, () => 'all').values()][0] || 0;

  const cats = countOptions(rows, state, 'cat', (row) => row.deal.cat);
  const catNames = [...new Set(rows.map((row) => row.deal.cat))].sort();
  const catLinks = [optionLink(state, 'cat', '', 'All categories', total('cat'))];
  for (const name of catNames) catLinks.push(optionLink(state, 'cat', name, name, cats.get(name) || 0));

  const stores = countOptions(rows, state, 'store', (row) => row.deal.store);
  const storeNames = [...new Set(rows.map((row) => row.deal.store))].sort();
  const storeLinks = [optionLink(state, 'store', '', 'All stores', total('store'))];
  for (const name of storeNames) storeLinks.push(optionLink(state, 'store', name, name, stores.get(name) || 0));

  const withoutMin = countOptions(rows, state, 'min', (row) => Math.floor(discountShare(row.deal) * 100));
  const atLeast = (step) => [...withoutMin].reduce((sum, [pct, n]) => sum + (pct >= step ? n : 0), 0);
  const minLinks = DISCOUNT_STEPS.map((step) => optionLink(state, 'min', step, step ? `${step}% off or more` : 'Any discount', atLeast(step)));

  const tiers = countOptions(rows, state, 'tier', (row) => row.verdict.tier);
  const tierLinks = [optionLink(state, 'tier', '', 'Any verdict', total('tier'))];
  for (const [tier, label] of Object.entries(TIERS)) tierLinks.push(optionLink(state, 'tier', tier, label, tiers.get(tier) || 0));

  return [
    renderGroup('Is it really a deal?', 'tier', tierLinks),
    renderGroup('Discount', 'min', minLinks),
    renderGroup('Category', 'cat', catLinks),
    renderGroup('Store', 'store', storeLinks),
  ].join('');
}

export function renderSortMenu(state) {
  const options = Object.entries(SORTS).map(([key, label]) => `<option value="${key}"${state.sort === key ? ' selected' : ''}>${label}</option>`);
  return options.join('');
}

export function renderActiveChips(state) {
  const chips = [];
  const chip = (key, label) => {
    const next = writeStateToHash({ ...state, [key]: key === 'min' ? 0 : '' });
    chips.push(`<a class="chip" href="${next}" title="Remove this filter">${escapeHtml(label)} <b>&times;</b></a>`);
  };
  if (state.q) chip('q', `"${state.q}"`);
  if (state.tier) chip('tier', TIERS[state.tier] || state.tier);
  if (state.min) chip('min', `${state.min}% off or more`);
  if (state.cat) chip('cat', state.cat);
  if (state.store) chip('store', state.store);
  if (chips.length > 1) chips.push(`<a class="chip chip-clear" href="${writeStateToHash({ sort: state.sort })}">Clear all</a>`);
  return chips.join('');
}
