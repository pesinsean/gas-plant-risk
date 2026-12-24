// What a gas plant earns per MWh: the price of power, minus fuel, minus upkeep.
// Compares what really happened with what a model shows if it treats gas and power prices as unrelated.
(function (root) {
  // [year, PJM average real-time price, $ per MWh, average gas cost for U.S. power plants, $ per million Btu]
  const DATA = [
    [2015, 36.16, 3.23], [2016, 29.23, 2.87], [2017, 30.99, 3.37], [2018, 38.24, 3.55], [2019, 27.32, 2.88], [2020, 21.77, 2.40],
    [2021, 39.78, 5.20], [2022, 80.14, 7.21], [2023, 31.08, 3.36], [2024, 33.74, 2.76], [2025, 50.73, 3.85],
  ];
  const HEAT = 7549, UPKEEP = 3.39; // average U.S. combined-cycle plant, Btu per kWh; upkeep for a new one, $ per MWh
  const margin = (power, gas, heat = HEAT, upkeep = UPKEEP) => power - heat / 1000 * gas - upkeep;
  // Each year's real pair of prices
  const real = (heat, upkeep) => DATA.map(d => margin(d[1], d[2], heat, upkeep));
  // Every gas year with every power year. That's exactly what drawing the two prices separately does, with no sampling error.
  const mixed = (heat, upkeep) => DATA.map(g => DATA.map(p => margin(p[1], g[2], heat, upkeep)));
  function stats(list) {
    const n = list.length, mean = list.reduce((a, b) => a + b, 0) / n;
    return { n, mean, sd: Math.sqrt(list.reduce((s, x) => s + (x - mean) ** 2, 0) / n), low: Math.min(...list), high: Math.max(...list), losses: list.filter(x => x < 0).length };
  }
  function link() { // correlation between gas cost and power price
    const p = stats(DATA.map(d => d[1])), g = stats(DATA.map(d => d[2]));
    return DATA.reduce((s, d) => s + (d[1] - p.mean) * (d[2] - g.mean), 0) / DATA.length / p.sd / g.sd;
  }
  const api = { DATA, HEAT, UPKEEP, margin, real, mixed, stats, link };
  if (typeof module !== 'undefined') module.exports = api; else root.Margin = api;
})(this);
