/* Checks shown on the visual's "Checks" tab and run by test_engine.js.
 * Each check recomputes a published figure with the same engine functions the visual uses.
 */
(function (root) {
  "use strict";
  const near = (a, b, tol) => Math.abs(a - b) <= Math.abs(b) * tol;

  function runChecks(E, INPUTS, REF) {
    const out = [];
    const add = (group, name, actual, expected, tol, source, fmt) =>
      out.push({ group, name, actual, expected, pass: near(actual, expected, tol), source, fmt: fmt || "num" });

    // 1. Ownership mechanics against the research worked example (pool in the pre-money, post-money SAFE)
    const snaps = E.capTable([
      { name: "SAFE", safe: true, amount: 500000, cap: 5000000 },
      { name: "Seed", amount: 3000000, pre: 12000000, pool_post: 0.10 },
      { name: "Series A", amount: 10000000, pre: 30000000, pool_post: 0.12 },
    ], 10000000);
    const src1 = "Worked example, research report section 6 (YC post-money SAFE, Venture Hacks pool shuffle)";
    add("Ownership maths", "Founder after seed", snaps[1].pct.Founder, 0.630, 0.002, src1, "pct");
    add("Ownership maths", "Seed price per share", snaps[1].price, 0.945, 0.002, src1, "usd2");
    add("Ownership maths", "SAFE holder after seed (promised 10%)", snaps[1].pct.SAFE, 0.070, 0.002, src1, "pct");
    add("Ownership maths", "Founder after Series A", snaps[2].pct.Founder, 0.441, 0.002, src1, "pct");
    add("Ownership maths", "Series A price per share", snaps[2].price, 1.764, 0.002, src1, "usd2");
    const vh = E.capTable([{ name: "Series A", amount: 2000000, pre: 8000000, pool_post: 0.20 }], 6000000);
    add("Ownership maths", "Option-pool shuffle: US$8M headline is US$6M effective", vh[0].effective_pre, 6000000, 0.001,
        "Venture Hacks, The Option Pool Shuffle", "usdM");
    add("Ownership maths", "Option-pool shuffle: price per share", vh[0].price, 1.00, 0.001, "Venture Hacks", "usd2");

    // 2. Anthropic, from its round announcements and SEC pricing filing (Nov 18, 2026)
    const ant = [["Series E (Mar 2025)", 61.5, 1, 60], ["Series F (Sep 2025)", 183, 5, 37], ["Series G (Feb 2026)", 380, 14, 27],
                 ["Series H (May 2026)", 965, 47, 20.5], ["IPO (Nov 2026, fully diluted)", 1500, 65, 23]];
    for (const [n, post, arr, declared] of ant)
      add("Anthropic", n + ": valuation / run-rate revenue", post / arr, declared, 0.04,
          "Anthropic and CNBC round announcements; SEC free writing prospectus; research report", "x");
    add("Anthropic", "IPO proceeds: 980M shares x US$83", 980e6 * 83, 81.34e9, 0.001, "SEC free writing prospectus, Nov 18 2026", "usdB");
    add("Anthropic", "IPO step-up over Series H", 1500 / 965, 1.55, 0.01, "Research report (Candour Capital, CNBC)", "x");

    // 3. Security IPOs
    add("Security IPOs", "Rubrik market value: 175,932,212 shares x US$32", 175932212 * 32, 5.63e9, 0.002, "Rubrik 424B4 (SEC)", "usdB");
    add("Security IPOs", "Rubrik value / subscription ARR (US$784M)", 175932212 * 32 / 784e6, 7.2, 0.01, "Rubrik 424B4 (SEC)", "x");
    add("Security IPOs", "Netskope value / ARR (US$7.3B / US$707M)", 7.3e9 / 707e6, 10.3, 0.01, "Renaissance Capital; SecurityWeek", "x");

    // 4. The visual's engine against the Python model behind the deck (default inputs)
    if (REF) {
      const r = E.run(INPUTS, E.defaults(INPUTS));
      for (const y of ["1", "3", "5"]) add("Matches the Excel model", "Year " + y + " ARR", r.years[y].arr, REF.plan.years[y].arr_usd, 0.001, "plan_model.py", "usdM");
      add("Matches the Excel model", "Year 5 headcount", r.years[5].head, REF.plan.years["5"].headcount, 0, "plan_model.py", "num");
      add("Matches the Excel model", "Lowest cash", r.minCash, REF.plan.min_cash_usd, 0.001, "plan_model.py", "usdM");
      add("Matches the Excel model", "Break-even month", r.breakeven, REF.plan.breakeven_month, 0, "plan_model.py", "num");
      REF.plan.rounds.forEach((rr, i) => {
        add("Matches the Excel model", rr.name + " amount", r.rounds[i].amount, rr.amount_usd, 0.001, "plan_model.py", "usdM");
        add("Matches the Excel model", "Founder after " + rr.name, r.rounds[i].founder, rr.founder_after, 0.001, "plan_model.py", "pct");
      });
    }

    // 5. Exit waterfall: 1x non-participating preference
    const w = E.waterfall(5e6, { Founder: 6e6, Inv: 4e6 }, { Inv: 4e6 });
    add("Exit maths", "Low sale (US$5M): investor takes its US$4M back first", w.Inv, 4e6, 0.001, "Standard 1x non-participating preference (Cooley GO)", "usdM");
    const w2 = E.waterfall(50e6, { Founder: 6e6, Inv: 4e6 }, { Inv: 4e6 });
    add("Exit maths", "High sale (US$50M): investor converts and takes its 40%", w2.Inv, 20e6, 0.001, "Standard 1x non-participating preference", "usdM");
    return out;
  }

  const api = { runChecks };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.EraseChecks = api;
})(typeof window !== "undefined" ? window : this);
