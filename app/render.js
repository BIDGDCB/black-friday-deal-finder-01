// DealSleuth — turns deals into cards and fills the summary stats.

import { discountPct, dollarsSaved, formatPrice, formatWhole, verdictLabel } from './filters.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function dealCard(deal) {
  const card = el('article', 'deal-card');

  const top = el('div', 'deal-top');
  top.appendChild(el('span', 'deal-cat', deal.categoryLabel));
  const badge = el('span', 'badge badge-' + deal.verdict, verdictLabel(deal.verdict));
  top.appendChild(badge);
  card.appendChild(top);

  card.appendChild(el('h3', 'deal-name', deal.name));

  const storeLine = el('p', 'deal-store');
  storeLine.appendChild(document.createTextNode('at '));
  storeLine.appendChild(el('strong', null, deal.store));
  card.appendChild(storeLine);

  const prices = el('div', 'price-row');
  prices.appendChild(el('span', 'price-now', formatPrice(deal.price)));
  prices.appendChild(el('span', 'price-was', formatPrice(deal.usual)));
  prices.appendChild(el('span', 'price-off', '−' + discountPct(deal) + '%'));
  card.appendChild(prices);
  card.appendChild(el('p', 'price-save', 'You save ' + formatPrice(dollarsSaved(deal))));

  card.appendChild(el('p', 'verdict-why', deal.why));

  const meta = el('p', 'deal-meta');
  meta.textContent = 'Checked ' + deal.checked + ' · Source: ' + deal.source;
  card.appendChild(meta);

  const linkWrap = el('div', 'deal-link');
  const link = el('a', null, 'View at ' + deal.store + ' →');
  link.href = deal.url;
  link.target = '_blank';
  link.rel = 'noopener';
  linkWrap.appendChild(link);
  card.appendChild(linkWrap);

  return card;
}

export function renderDeals(grid, deals) {
  grid.replaceChildren(...deals.map(dealCard));
}

export function renderStats(stats) {
  document.getElementById('statDeals').textContent = stats.count;
  document.getElementById('statNewLows').textContent = stats.newLows;
  document.getElementById('statAvgOff').textContent = stats.avgOff + '%';
  document.getElementById('statSaved').textContent = formatWhole(stats.totalSaved);
}
