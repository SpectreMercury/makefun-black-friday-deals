// The price check for one deal (#deal=<id>): its prices drawn to scale, the verdict and the
// evidence behind it, where and when the price was read, the same product at other stores, and
// what to do to get the price. Loaded only when a deal is opened.

import { checkedLabel, escapeHtml, money, percentOff } from './format.js';
import { describeBasis } from './sources.js';
import { renderDealCard, renderTerms, renderVerdictPill } from './deal-card.js';

function priceBar(label, amount, top, cls) {
  const width = Math.max(Math.round((amount / top) * 100), 4);
  return `<li class="bar ${cls}"><span class="bar-label">${label}</span><span class="bar-track"><i style="width:${width}%"></i></span><b>${money(amount)}</b></li>`;
}

function renderPriceLadder(deal) {
  const bars = [priceBar('Sale price', deal.price, deal.was, 'bar-now')];
  if (deal.avg && deal.basis !== 'average') bars.push(priceBar('90-day average', deal.avg, deal.was, 'bar-avg'));
  bars.push(priceBar(deal.basis === 'average' ? '90-day average' : 'Usual price', deal.was, deal.was, 'bar-was'));
  return `<ul class="ladder">${bars.join('')}</ul>`;
}

function renderStoreTable(row, others) {
  const line = ({ deal, source }, here) => `<tr${here ? ' class="here"' : ''}>
    <td>${escapeHtml(deal.store)}${here ? ' (this deal)' : ''}</td>
    <td class="num">${money(deal.price)}</td>
    <td class="num">-${percentOff(deal.price, deal.was)}%</td>
    <td>${checkedLabel(source.at)}</td>
    <td><a href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">Open &rarr;</a></td>
  </tr>`;
  const all = [row, ...others].sort((a, b) => a.deal.price - b.deal.price);
  return `<section class="compare"><h2>Same product, store by store</h2>
  <table><thead><tr><th>Store</th><th class="num">Price</th><th class="num">Off</th><th>Checked</th><th></th></tr></thead>
  <tbody>${all.map((item) => line(item, item === row)).join('')}</tbody></table></section>`;
}

export function renderDealPage(row, others, related, backHref) {
  const { deal, verdict, source } = row;
  const terms = renderTerms(deal);
  const honest = verdict.honest;
  return `<article class="page tier-${verdict.tier}">
  <a class="back" href="${backHref}">&larr; All deals</a>
  <header class="page-head">
    <p class="page-meta">${escapeHtml(deal.store)} · ${escapeHtml(deal.cat)}</p>
    <h1>${escapeHtml(deal.name)}</h1>
    <p class="prices prices-big">
      <strong class="now">${money(deal.price)}</strong>
      <s class="was">${money(deal.was)}</s>
      <span class="off">-${percentOff(deal.price, deal.was)}%</span>
    </p>
    <a class="go go-big" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">See it at ${escapeHtml(deal.store)} &rarr;</a>
    ${terms ? `<p class="terms">${terms}</p>` : ''}
  </header>
  <section class="check">
    <h2>Is it really a deal?</h2>
    <p class="verdict verdict-big">${renderVerdictPill(verdict)} <span class="score" title="Deal score out of 100">${verdict.score}/100</span></p>
    <p>${escapeHtml(verdict.evidence)}</p>
    ${verdict.padded ? `<p class="padded">It rarely sells at ${money(deal.was)}. Against what it usually sells for, ${money(honest.anchor)}, the honest saving is ${money(honest.amount)} (${Math.round(honest.share * 100)}%).</p>` : ''}
    ${renderPriceLadder(deal)}
  </section>
  <section class="proof">
    <h2>How this price was checked</h2>
    <dl>
      <dt>Price read</dt><dd>${checkedLabel(source.at)}</dd>
      <dt>Where</dt><dd>${escapeHtml(source.where)} · <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener">open the source &rarr;</a></dd>
      ${source.also ? `<dt>Also read</dt><dd>${checkedLabel(source.also.at)} in <a href="${source.also.url}" target="_blank" rel="noopener">${escapeHtml(source.also.label)}</a></dd>` : ''}
      <dt>Usual price</dt><dd>${money(deal.was)}: ${describeBasis(deal)}</dd>
      <dt>Store link</dt><dd><a href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">${escapeHtml(deal.url.replace('https://', '').slice(0, 64))}</a></dd>
    </dl>
  </section>
  ${others.length ? renderStoreTable(row, others) : ''}
  <section class="related"><h2>More in ${escapeHtml(deal.cat)}</h2>
    <div class="grid">${related.map((item) => renderDealCard(item)).join('')}</div>
  </section>
</article>`;
}
