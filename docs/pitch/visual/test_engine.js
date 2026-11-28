// node test_engine.js -> runs every check (engine vs Python model, filings, worked examples); exits 1 on any failure.
const E = require("./engine.js");
const { runChecks } = require("./checks.js");
const INPUTS = require("./model_inputs.json");
const REF = require("./python_reference.json");
const res = runChecks(E, INPUTS, REF);
let bad = 0;
for (const c of res) {
  if (!c.pass) bad++;
  console.log((c.pass ? "PASS " : "FAIL ") + c.group + " | " + c.name + " | " + c.actual + " vs " + c.expected);
}
// scenario sanity: every preset must keep cash finite and ownership summing to 100%
const d = E.defaults(INPUTS);
const scen = { half: { coreMult: 0.75 }, sameMonth: { seedMonth: 24, aMonth: 24 }, bBeforeA: { aMonth: 42, seriesB: true, bMonth: 40 },
  zeroB: { seriesB: true, bMonth: 56, coreMult: 3, expansion: 0.03, logoChurn: 0 }, tranche: { tranche2Missed: true }, share: { laterPricing: "share" },
  lateRevenue: { firstRevenueMonth: 7 }, quarter: { coreMult: 0.25 }, base: { coreMult: 1, sectorOn: false, romOn: false, orgOn: false, apiOn: false, hiring: "base", marketingMult: 1 },
  romLate: { romStartYear: 4 }, safe: { preseedSafe: true }, seriesB: { seriesB: true }, delay: { hiringDelay: 6 } };
for (const [k, s] of Object.entries(scen)) {
  const r = E.run(INPUTS, { ...d, ...s });
  for (const rd of r.rounds) {
    const sum = Object.values(rd.cap).reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 1) > 1e-9 || !isFinite(r.years[5].arr) || !isFinite(rd.founder) || !(rd.amount > 0)) { bad++; console.log("FAIL scenario " + k + " " + rd.name); }
  }
  for (let i = 1; i < r.rounds.length; i++) if (r.rounds[i].month <= r.rounds[i - 1].month) { bad++; console.log("FAIL order " + k); }
  { const raisedCash = r.months.reduce((a, m) => a + m.funding, 0) / r.p.fx;
    if (Math.abs(raisedCash - r.totalRaised) > 1) { bad++; console.log("FAIL raised vs cash " + k, raisedCash, r.totalRaised); }
  }
  console.log("scenario " + k + ": y5 ARR " + (r.years[5].arr / 1e6).toFixed(1) + "M, raised " + (r.totalRaised / 1e6).toFixed(1) + "M, founder " + (r.rounds[r.rounds.length - 1].founder * 100).toFixed(1) + "%, min cash " + (r.minCash / 1e3).toFixed(0) + "k, BE " + r.breakeven);
}
console.log(bad + " failures");
process.exit(bad ? 1 : 0);
