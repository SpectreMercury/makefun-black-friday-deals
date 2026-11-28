// Where and when each price was read. A deal's `ref` is either 'store' (read on the store's own
// sale page) or 'dn:<id>' (read in that deal's listing in DealNews's live feed, which names the store).

const BASIS_WORDS = {
  list: 'the list price the source states',
  saving: 'the sale price plus the saving the source states',
  percent: 'worked back from the percentage the source states',
  average: 'its 90-day Amazon average (no list price given)',
  elsewhere: 'what other stores charge today, per the source',
};

const STORE_PAGES = {
  'Best Buy': { label: 'bestbuy.com sale page', url: 'https://www.bestbuy.com/black-friday' },
};

export function describeSource(deal, readTimes) {
  if (deal.ref === 'store') {
    const page = STORE_PAGES[deal.store];
    return { kind: 'store', label: page.label, url: page.url, at: readTimes.store, where: `Read at the store: ${page.label}` };
  }
  const id = deal.ref.replace('dn:', '');
  return {
    kind: 'listing',
    label: 'DealNews listing',
    url: `https://www.dealnews.com/${id}.html`,
    at: readTimes.feed,
    where: `Read in DealNews listing ${id}, which names ${deal.store}`,
  };
}

export function describeBasis(deal) {
  return BASIS_WORDS[deal.basis];
}
