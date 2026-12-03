// node dump_visual.js -> visual_results.json: the visual's own figures at the plan defaults (exits, IPO, unit economics,
// use of funds, payroll, cash warnings) for the deck and script. check_numbers.py confirms the core figures match plan.json.
const fs = require("fs");
const E = require("./engine.js");
const I = require("./model_inputs.json");
const d = E.defaults(I);
const r = E.run(I, d);
const pr = E.payroll(I, d);
const scen = (o) => { const x = E.run(I, { ...d, ...o }); const l = x.rounds[x.rounds.length - 1];
  return { arr5: x.years[5].arr, raised: x.totalRaised, founder: l.founder, breakeven: x.breakeven, minCash: x.minCash, minCashMonth: x.minCashMonth }; };
const out = {
  rounds: r.rounds.map((x) => ({ name: x.name, month: x.month, amount: x.amount, arr: x.arr, pre: x.pre, effectivePre: x.effectivePre,
    post: x.post, price: x.price, investorsPct: x.investorsPct, founder: x.founder, cap: x.cap })),
  exits: r.exits, ipo: { a6: r.ipo.a6, a7: r.ipo.a7, g6: r.ipo.g6, mcapLo: r.ipo.mcapLo, mcapHi: r.ipo.mcapHi, postLo: r.ipo.postLo,
    postHi: r.ipo.postHi, founderPostIpo: r.ipo.founderPostIpo, founderValueLo: r.ipo.founderValueLo, founderValueHi: r.ipo.founderValueHi,
    listing: r.ipo.listing.map((l) => ({ venue: l.venue, ok: l.ok, okHi: l.okHi, detail: l.detail })) },
  unit: Object.fromEntries([1, 2, 3, 4, 5].map((y) => [y, r.years[y].unit])),
  useOfFunds: r.useOfFunds, totalRaised: r.totalRaised, minCash: r.minCash, minCashMonth: r.minCashMonth, minCashMonths: r.minCashMonths,
  runOutWithoutSeed: r.runOutWithoutSeed, breakeven: r.breakeven, arr5: r.years[5].arr,
  founderPay: { monthlySgd: pr[0].monthlySgd, years: pr[0].years }, payrollTotal: Object.fromEntries([1, 2, 3, 4, 5].map((y) => [y, pr.reduce((a, x) => a + x.years[y], 0)])),
  scenarios: { half: scen({ coreMult: 0.75 }), noRom: scen({ romOn: false }), noOrg: scen({ orgOn: false }), seedLate: scen({ seedMonth: 18 }),
    base: scen({ coreMult: 1, sectorOn: false, romOn: false, orgOn: false, apiOn: false, hiring: "base", marketingMult: 1, salesScale: false }),
    down: scen({ acqLo: 3.6, acqHi: 6, ipoLo: 3.6, ipoHi: 6, aArrMult: 18, bArrMult: 12 }), slow: scen({ hiringDelay: 6 }) },
};
fs.writeFileSync(__dirname + "/visual_results.json", JSON.stringify(out, null, 1));
console.log("wrote visual_results.json");
