// One deal as a card: product, store, sale price, usual price, discount, the verdict with its
// evidence, any code or condition, when and where the price was read, and the link to the store.

import { checkedLabel, endsLabel, escapeHtml, money, percentOff, slug } from './format.js';

export function renderTerms(deal) {
  const parts = [];
  if (deal.code) parts.push(`Code <code>${escapeHtml(deal.code)}</code>`);
  if (deal.ends) parts.push(endsLabel(deal.ends));
  if (deal.note) parts.push(escapeHtml(deal.note));
  return parts.join(' · ');
}

export function renderVerdictPill(verdict) {
  return `<span class="pill pill-${verdict.tier}">${escapeHtml(verdict.label)}</span>`;
}

function renderPaddedFlag(deal, verdict) {
  if (!verdict.padded) return '';
  const { anchor, amount, share } = verdict.honest;
  return `<p class="padded">Rarely sells at ${money(deal.was)}: usually near ${money(anchor)}, so the honest saving is ${money(amount)} (${Math.round(share * 100)}%).</p>`;
}

function renderElsewhere(others) {
  if (!others.length) return '';
  const links = others.map(({ deal }) => `<a href="#deal=${deal.id}">${money(deal.price)} at ${escapeHtml(deal.store)}</a>`);
  return `<p class="elsewhere">Same product: ${links.join(', ')}</p>`;
}

export function renderDealCard({ deal, verdict, source }, others = []) {
  const terms = renderTerms(deal);
  return `<article class="deal tier-${verdict.tier}">
  <header class="deal-top">
    <span class="store store-${slug(deal.store)}">${escapeHtml(deal.store)}</span>
    <span class="cat">${escapeHtml(deal.cat)}</span>
    <span class="off">-${percentOff(deal.price, deal.was)}%</span>
  </header>
  <h3 class="deal-name"><a href="#deal=${deal.id}">${escapeHtml(deal.name)}</a></h3>
  <p class="prices">
    <strong class="now">${money(deal.price)}</strong>
    <s class="was" title="Usual price">${money(deal.was)}</s>
    <span class="save">save ${money(Math.round((deal.was - deal.price) * 100) / 100)}</span>
    <span class="score" title="Deal score out of 100">${verdict.score}</span>
  </p>
  <p class="verdict">${renderVerdictPill(verdict)} ${escapeHtml(verdict.evidence)}</p>
  ${renderPaddedFlag(deal, verdict)}
  ${terms ? `<p class="terms">${terms}</p>` : ''}
  ${renderElsewhere(others)}
  <footer class="deal-foot">
    <span class="checked checked-${source.kind}">Checked ${checkedLabel(source.at)} · <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener">${escapeHtml(source.label)}</a></span>
    <a class="go" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">See it at ${escapeHtml(deal.store)} &rarr;</a>
  </footer>
</article>`;
}

export function renderDealGrid(rows, othersOf) {
  return rows.map((row) => renderDealCard(row, othersOf(row.deal))).join('\n');
}
