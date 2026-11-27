// DealSleuth — wires the controls to the deal list. Runs in the browser only.

import { CATEGORIES, DEALS, STORES, CHECKED_DATE } from './deals.js';
import { filterDeals, sortDeals, summaryStats } from './filters.js';
import { renderDeals, renderStats } from './render.js';

const categoryLabel = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
const deals = DEALS.map((deal) => ({ ...deal, categoryLabel: categoryLabel[deal.category] }));

const grid = document.getElementById('dealGrid');
const emptyState = document.getElementById('emptyState');
const resultCount = document.getElementById('resultCount');
const searchInput = document.getElementById('search');
const storeFilter = document.getElementById('storeFilter');
const discountFilter = document.getElementById('discountFilter');
const sortBy = document.getElementById('sortBy');
const chipsWrap = document.getElementById('categoryChips');

document.getElementById('checkedLine').textContent =
  'All ' + deals.length + ' deals checked ' + CHECKED_DATE + ' (27 Nov 2026). Prices change fast — verify at the store before you buy.';

for (const store of STORES) {
  const option = document.createElement('option');
  option.value = store;
  option.textContent = store;
  storeFilter.appendChild(option);
}

let activeCategory = '';

function chip(label, value) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip';
  button.textContent = label;
  button.setAttribute('aria-pressed', value === activeCategory ? 'true' : 'false');
  button.addEventListener('click', () => {
    activeCategory = activeCategory === value ? '' : value;
    refreshChips();
    applyFilters();
  });
  return button;
}

function refreshChips() {
  chipsWrap.replaceChildren(
    chip('All categories', ''),
    ...CATEGORIES.map((c) => chip(c.label, c.id)),
  );
}

function applyFilters() {
  const filtered = filterDeals(deals, {
    query: searchInput.value,
    category: activeCategory,
    store: storeFilter.value,
    minDiscount: Number(discountFilter.value),
  });
  const sorted = sortDeals(filtered, sortBy.value);
  renderDeals(grid, sorted);
  emptyState.hidden = sorted.length > 0;
  resultCount.textContent =
    sorted.length === deals.length
      ? 'Showing all ' + deals.length + ' deals.'
      : 'Showing ' + sorted.length + ' of ' + deals.length + ' deals.';
}

for (const input of [searchInput, storeFilter, discountFilter, sortBy]) {
  input.addEventListener('input', applyFilters);
}

renderStats(summaryStats(deals));
refreshChips();
applyFilters();
