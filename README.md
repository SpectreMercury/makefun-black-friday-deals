# Receipts: Black Friday deals with the proof attached

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/SpectreMercury/makefun-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/SpectreMercury/makefun-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday and Cyber Monday deal finder that shows its work. Every deal lists the product, the
store, the sale price, the usual price, the discount, when the price was read and where, a link to
the product at its store, and a verdict on whether it is really a deal.

![The deal finder](screenshots/1-deal-finder.jpg)

## What it does

- **87 real deals at 11 stores** (Amazon, Walmart, Best Buy, eBay, Lowe's, Lenovo, lululemon, Home
  Depot, Kohl's, Dick's, B&H Photo), all read on 28 November 2026; 16 of them on the store's own pages.
- **Search and filters that work together**: free-text search, category, store, minimum discount and
  verdict, each option showing how many deals it would leave. The filters live in the address
  (`#q=lego&store=eBay&min=40`), so a view can be bookmarked and the back button undoes a filter.
- **An honest "is it really a deal?" verdict** on every card, from the evidence the source gives:
  - *New record low* / *Matches record low*: the source calls the price an all-time low.
  - *Strong price*: at least 20% under its 90-day Amazon average.
  - *Beats other stores*: cheaper than other stores charge today.
  - *List-price sale*: a discount against the list price only, with no price history behind it.
  - *Big claim, no proof*: 60% or more off a list price nobody verified.
  - *Routine sale*: within 20% of what it usually sells for, or a cut under 15%.
  - When a list price sits far above the 90-day average, the card says so and shows the honest saving.
- **Sorting** by deal score, biggest percentage, most money saved, lowest price or name.
- **A price check for each deal**: its prices drawn to scale, how the usual price was worked out,
  the source and the time of the reading, and the same product at other stores.
- Coupon codes, end dates and conditions (pickup only, limited quantities, open box) on the card.

## Where the deals come from

An AI agent found and checked every deal in the session that built this site:

- 83 prices were read in the deal's own listing in [DealNews](https://www.dealnews.com/)'s live
  feed at 14:29 UTC on 28 November 2026. Each listing names the store and the price, and often the
  price history. The card links that listing and the product page at the store; the store link is
  the address the listing itself sends shoppers to, with the affiliate tags removed.
- 12 of those were then read again on the product's own page at the store (eBay, lululemon, Lenovo,
  Walmart) between 14:44 and 14:45 UTC; those cards carry the store's own price and list price and a
  green "at the store" mark. Three listings that had ended by then were dropped.
- 4 prices were read on Best Buy's own Black Friday page at 14:27 UTC the same day.
- Amazon, most Walmart pages, B&H, Kohl's and Home Depot turn automated readers away, so their
  deals rest on the DealNews listing alone, and the card says so.

The usual price is never invented: `app/deals-data.js` records, for each deal, whether it is the
list price the source states, the sale price plus the stated saving, worked back from a stated
percentage, the 90-day average, or what other stores charge. The discount on a card is always
computed from the two prices shown.

## Layout

```
main.ts                 hands the site in: copies app/ and screenshots/, writes dossier.json
app/index.html          the page
app/style.css           the look: paper, ink and four verdict colours
app/main.js             boots the finder and redraws on every change
app/deals-data.js       the deals, one per line (loaded after the first paint)
app/verdict.js          the "is it really a deal?" rules and the deal score
app/filters.js          search, filters, sorting and the address-bar state
app/filter-panel.js     the filter controls with live counts
app/deal-card.js        one deal as a card
app/deal-page.js        one deal's price check (loaded when a deal is opened)
app/sources.js          where and when each price was read
app/format.js           money, dates and safe HTML
tools/take-screenshots.mjs   renders the screenshots in headless Chrome (views in shots.json)
vendor/makefun-frontend.ts   the kit's dossier library, unchanged
```

No framework, no build step, no network request: the first load is nine small files.

## Run it

```sh
node serve.ts --port 8123          # then open http://localhost:8123
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Needs Node.js 22.18 or later. MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
