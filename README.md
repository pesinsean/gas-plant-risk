# How risky is a gas plant?

[![Test](https://github.com/pesinsean/gas-plant-risk/actions/workflows/test.yml/badge.svg)](https://github.com/pesinsean/gas-plant-risk/actions/workflows/test.yml)

A gas plant's profit depends on two prices: what it pays for gas and what it gets for power. This compares what really happened from 2015 to 2025 with what a risk model shows if it treats those two prices as unrelated.

**Answer:** leaving out the link makes the plant look 2.5 times as risky. In real life an average plant lost money on fuel and upkeep in 1 of 11 years. With the years mixed up, it loses money in 36 of 121.

**One caution:** 2022 drives a lot of this. Without it, the swing is 1.6 times as big.

**[Open the interactive page](https://pesinsean.github.io/gas-plant-risk/)**

[![The gas plant risk page: a grid pairing each year's gas cost with each year's power price, 2015 to 2025, with the 11 real pairs outlined](docs/screenshot.png)](https://pesinsean.github.io/gas-plant-risk/)

## What's here

| File | What it does |
|---|---|
| `data/prices.csv` | PJM's average power price and the average gas cost for U.S. power plants, by year |
| `margin.js` | The model |
| `index.html` | The interactive page. Open it in a browser |
| `tests/margin.test.js` | Checks the math and every result quoted on the page |

## How it works

What the plant keeps per MWh is the power price, minus fuel use times gas cost, minus upkeep. The model works that out for the 11 real pairs of prices, then for all 121 ways to pair a gas year with a power year. That gives the same answer as drawing the two prices at random, without sampling error. A test checks this with 200,000 random draws.

## Run the tests

```bash
node tests/margin.test.js
```

The tests need Node.js (CI uses version 22) and no packages.

CI also checks the JavaScript with ESLint. To do the same, run `npm ci` and then `npm run lint`.

## Assumptions and limits

- Yearly averages. A real plant shuts off when prices are low, so it keeps more than this shows.
- Building costs, staff, loans and capacity payments aren't included.
- Gas costs are national averages, and nothing is adjusted for inflation.
- The default plant uses 7,549 Btu per kWh (average U.S. combined cycle, 2023) and $3.39 per MWh of upkeep (EIA's figure for a new plant).

## Sources

- Power prices: Monitoring Analytics, LLC, 2025 Annual State of the Market Report for PJM, Table 3-38 (real-time, load-weighted)
- Gas costs: EIA Electric Power Annual, Table 7.1, https://www.eia.gov/electricity/annual/html/epa_07_01.html
- Fuel use: EIA Electric Power Annual, Table 8.2, https://www.eia.gov/electricity/annual/html/epa_08_02.html
- New plant and its upkeep: EIA, Annual Energy Outlook 2025 assumptions, Table 3

The idea comes from a Duke course Sean Pesin took in fall 2025 on energy systems modeling (ENV 716), which covered risk simulation. Sean and Claude built this together from public data afterward. The course assignment isn't included.

## License

The code, tests and web page are under the MIT license. See [LICENSE](LICENSE). The gas costs and plant figures are public domain EIA data. The power prices are facts published by Monitoring Analytics, and the MIT license doesn't cover its report.
