// Where and when each price was read. A deal's `ref` is 'store' (read on the store's own sale
// page) or 'dn:<id>' (read in that deal's listing in DealNews's live feed, which names the store);
// `shop` is the time the price was read again on the product's own page at the store.

const BASIS_WORDS = {
  list: 'the list price the source states',
  saving: 'the sale price plus the saving the source states',
  percent: 'worked back from the percentage the source states',
  average: 'its 90-day Amazon average (no list price given)',
  elsewhere: 'what other stores charge today, per the source',
};

const SALE_PAGES = {
  'Best Buy': { label: 'bestbuy.com sale page', url: 'https://www.bestbuy.com/black-friday' },
};

const CHECK_DAY = '2026-11-28';

function listingOf(deal) {
  const id = deal.ref.replace('dn:', '');
  return { id, url: `https://www.dealnews.com/${id}.html` };
}

// The reading a card shows: the store's own page when the price was read there, else the listing.
export function describeSource(deal, readTimes) {
  if (deal.shop) {
    const listing = listingOf(deal);
    return {
      kind: 'store',
      label: `${deal.store} page`,
      url: deal.url,
      at: `${CHECK_DAY}T${deal.shop}:00Z`,
      where: `Read on the product's own page at ${deal.store}`,
      also: { label: `DealNews listing ${listing.id}`, url: listing.url, at: readTimes.feed },
    };
  }
  if (deal.ref === 'store') {
    const page = SALE_PAGES[deal.store];
    return { kind: 'store', label: page.label, url: page.url, at: readTimes.store, where: `Read at the store, on the ${page.label}` };
  }
  const listing = listingOf(deal);
  return {
    kind: 'listing',
    label: 'DealNews listing',
    url: listing.url,
    at: readTimes.feed,
    where: `Read in DealNews listing ${listing.id}, which names ${deal.store}`,
  };
}

export function describeBasis(deal) {
  if (deal.shop && deal.basis === 'list') return "the list price on the store's own page";
  return BASIS_WORDS[deal.basis];
}

export function countReadAtStore(rows) {
  return rows.filter((row) => row.source.kind === 'store').length;
}
