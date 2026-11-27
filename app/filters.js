// DealSleuth — deal maths, filtering and sorting. Pure functions, no DOM.

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.usual) * 100);
}

export function dollarsSaved(deal) {
  return deal.usual - deal.price;
}

export function formatPrice(value) {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatWhole(value) {
  return '$' + Math.round(value).toLocaleString('en-US');
}

const VERDICT_RANK = { 'new-low': 0, strong: 1, solid: 2 };

export function verdictLabel(verdict) {
  if (verdict === 'new-low') return '★ New low';
  if (verdict === 'strong') return 'Strong deal';
  return 'Solid';
}

export function filterDeals(deals, { query, category, store, minDiscount }) {
  const q = query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (category && deal.category !== category) return false;
    if (store && deal.store !== store) return false;
    if (minDiscount > 0 && discountPct(deal) < minDiscount) return false;
    if (q) {
      const haystack = [deal.name, deal.store, deal.category, deal.verdict, deal.source, deal.why]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sortBy) {
  const list = [...deals];
  if (sortBy === 'discount') {
    list.sort((a, b) => discountPct(b) - discountPct(a) || dollarsSaved(b) - dollarsSaved(a));
  } else if (sortBy === 'saved') {
    list.sort((a, b) => dollarsSaved(b) - dollarsSaved(a));
  } else if (sortBy === 'price-asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    list.sort((a, b) => b.price - a.price);
  } else {
    // verdict: new lows first, then by biggest discount inside each tier
    list.sort(
      (a, b) =>
        VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPct(b) - discountPct(a),
    );
  }
  return list;
}

export function summaryStats(deals) {
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  const avgOff = deals.length
    ? Math.round(deals.reduce((sum, d) => sum + discountPct(d), 0) / deals.length)
    : 0;
  const totalSaved = deals.reduce((sum, d) => sum + dollarsSaved(d), 0);
  return { count: deals.length, newLows, avgOff, totalSaved };
}
