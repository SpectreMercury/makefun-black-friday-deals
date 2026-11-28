// Boots the deal finder: loads the deal ledger, judges every deal once, then redraws the list
// (or one deal's price check) whenever the address, the search box or the sort menu changes.

import { checkedLabel } from './format.js';
import { judgeDeal } from './verdict.js';
import { countReadAtStore, describeSource } from './sources.js';
import { countActiveFilters, filterDeals, readStateFromHash, sameProductElsewhere, sortDeals, writeStateToHash } from './filters.js';
import { renderDealGrid } from './deal-card.js';
import { renderActiveChips, renderFilterGroups, renderSortMenu } from './filter-panel.js';

const $ = (id) => document.getElementById(id);

let rows = [];
let state = readStateFromHash(location.hash);

function buildRows({ deals, FEED_READ_AT, STORE_READ_AT }) {
  const readTimes = { feed: FEED_READ_AT, store: STORE_READ_AT };
  return deals.map((deal) => ({ deal, verdict: judgeDeal(deal), source: describeSource(deal, readTimes) }));
}

function renderLedgerLine() {
  const stores = new Set(rows.map((row) => row.deal.store)).size;
  const proven = rows.filter((row) => row.verdict.tier === 'proven').length;
  const latest = rows.map((row) => row.source.at).sort().pop();
  $('ledger').textContent = `${rows.length} deals · ${stores} stores · ${proven} proven lows · ${countReadAtStore(rows)} read at the store · last check ${checkedLabel(latest)}`;
}

function renderList() {
  const shown = sortDeals(filterDeals(rows, state), state.sort);
  const active = countActiveFilters(state);
  $('filter-groups').innerHTML = renderFilterGroups(rows, state);
  $('sort').innerHTML = renderSortMenu(state);
  $('chips').innerHTML = renderActiveChips(state);
  $('count').textContent = active ? `Showing ${shown.length} of ${rows.length} deals` : `All ${rows.length} deals`;
  $('filters-toggle').textContent = active ? `Filters (${active})` : 'Filters';
  $('results').innerHTML = shown.length
    ? renderDealGrid(shown, (deal) => sameProductElsewhere(rows, deal))
    : `<p class="empty">No deal matches those filters. <a href="${writeStateToHash({ sort: state.sort })}">Clear the filters</a> to see all ${rows.length}.</p>`;
  if ($('search').value !== state.q) $('search').value = state.q;
}

async function renderDeal() {
  const row = rows.find((item) => item.deal.id === state.deal);
  if (!row) return false;
  const { renderDealPage } = await import('./deal-page.js');
  const related = sortDeals(rows.filter((item) => item.deal.cat === row.deal.cat && item !== row), 'best').slice(0, 3);
  $('deal-view').innerHTML = renderDealPage(row, sameProductElsewhere(rows, row.deal), related, writeStateToHash({ ...state, deal: '' }));
  return true;
}

async function render() {
  const showingDeal = Boolean(state.deal) && (await renderDeal());
  document.body.classList.toggle('viewing-deal', showingDeal);
  if (showingDeal) window.scrollTo(0, 0);
  else renderList();
}

function onSearchInput(event) {
  state = { ...state, q: event.target.value.trim(), deal: '' };
  history.replaceState(null, '', writeStateToHash(state));
  renderList();
}

function onSortChange(event) {
  location.hash = writeStateToHash({ ...state, sort: event.target.value });
}

function onHashChange() {
  state = readStateFromHash(location.hash);
  render();
}

async function start() {
  rows = buildRows(await import('./deals-data.js'));
  renderLedgerLine();
  $('search').addEventListener('input', onSearchInput);
  $('sort').addEventListener('change', onSortChange);
  $('filters-toggle').addEventListener('click', () => document.body.classList.toggle('filters-open'));
  window.addEventListener('hashchange', onHashChange);
  await render();
}

start();
