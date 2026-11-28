/* EraseAI investor model engine.
 * A line-for-line port of docs/pitch/model/plan_model.py (monthly S$ engine, round sizing, cap table), plus scenario
 * controls, exit routes and listing checks for the interactive visual. Works in the browser (window.EraseEngine) and
 * in Node (module.exports) so tests can compare it with the Python model.
 */
(function (root) {
  "use strict";

  // ------------------------------------------------------------------ defaults from the exported model inputs
  function defaults(INPUTS) {
    const w = INPUTS.workbook, P = INPUTS.plan;
    return {
      fx: P.fx, coreMult: P.core_multiplier, seatPrice: w.price, personalPrice: w.personal_price,
      logoChurn: w.logo_churn, expansion: w.expansion, personalChurn: w.personal_churn,
      sectorOn: true, sectorPrice: P.sector_price, sectorAttachY5: P.sector_attach["5"], sectorStartYear: 2,
      romOn: true, romFee: P.rom_fee, romDevicesY5: P.rom_devices["5"], romStartYear: 3,
      orgOn: true, orgContractsY5: P.gateway["5"][0], orgPriceY5: P.gateway["5"][1], orgStartYear: 4, orgHosting: P.gateway_hosting,
      apiOn: true, apiSubs: P.api_subs_m60, apiPrice: P.api_price,
      hiring: "plan", hiringDelay: 0, load: w.load, inflation: w.inflation, marketingMult: P.marketing_multiplier["3"],
      cloud: INPUTS.cost_terms.cloud, contingency: INPUTS.cost_terms.contingency,
      preseedAmount: P.preseed_usd, preseedPre: P.preseed_pre_usd, preseedSafe: false,
      seedMonth: P.round_months[1], seedDilution: P.target_dilution.Seed, seedPool: P.pool_post.Seed,
      aMonth: P.round_months[2], aDilution: P.target_dilution["Series A"], aPool: P.pool_post["Series A"],
      laterPricing: "share", aArrMult: 30, bArrMult: 20,
      seriesB: false, bMonth: 48, bDilution: 0.15, bPool: 0.12,
      buffer: P.buffer_months, roundStep: P.round_step, founderShares: P.founder_shares,
      acqLo: 6, acqHi: 10, ipoLo: 6, ipoHi: 10, growthDecay: 0.6, ipoNewShares: 0.15,
    };
  }

  // shift a year-indexed curve {1..5} later (delta > 0) or earlier (delta < 0); scale it by k
  function curve(base, delta, k) {
    const out = {};
    for (let y = 1; y <= 5; y++) {
      const src = y - delta;
      out[y] = (src < 1 ? 0 : base[String(Math.min(src, 5))]) * k;
    }
    return out;
  }

  const ZERO = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  // ------------------------------------------------------------------ monthly engine (S$, like the workbook)
  function months(INPUTS, p, rounds) {
    const w = INPUTS.workbook, P = INPUTS.plan, T = INPUTS.cost_terms, fx = p.fx;
    const attach = p.sectorOn ? curve(P.sector_attach, p.sectorStartYear - 2, p.sectorAttachY5 / P.sector_attach["5"]) : ZERO;
    const devices = p.romOn ? curve(P.rom_devices, p.romStartYear - 3, p.romDevicesY5 / P.rom_devices["5"]) : ZERO;
    const gwBase = {}; for (let y = 1; y <= 5; y++) gwBase[y] = P.gateway[y][0] * P.gateway[y][1];
    const gwK = (p.orgContractsY5 / P.gateway["5"][0]) * (p.orgPriceY5 / P.gateway["5"][1]);
    const gw = p.orgOn ? curve(gwBase, p.orgStartYear - 4, gwK) : ZERO;
    const extra = P.extra_roles.map((r) => [r[0], r[1] + p.hiringDelay, r[2]]);
    const hires = p.hiring === "base" ? w.hires : w.hires.concat(extra);
    const out = [];
    let acc = 0, seats = 0, pers = 0, cash = 0;
    for (let m = 1; m <= 60; m++) {
      const y = Math.floor((m - 1) / 12) + 1, h = Math.floor((m - 1) / 6) + 1, k = ((m - 1) % 12) + 1;
      const ramp = (cur, prev) => prev + (cur - prev) * k / 12;
      const nw = w.new_accounts[h - 1] * p.coreMult;
      acc = acc * (1 - p.logoChurn) + nw;
      seats = seats * (1 - p.logoChurn + p.expansion) + nw * w.seats_per_new[y - 1];
      const b2b = seats * p.seatPrice * fx;
      pers = pers * (1 - p.personalChurn) + w.personal_adds[y - 1];
      const personal = pers * p.personalPrice * fx;
      const ex = {
        sector: seats * attach[y] * p.sectorPrice * fx,
        rom: ramp(devices[y], y > 1 ? devices[y - 1] : 0) * p.romFee / 12 * fx,
        gateway: ramp(gw[y], y > 1 ? gw[y - 1] : 0) / 12 * fx,
        api: p.apiOn ? p.apiSubs * Math.pow(m / 60, 2) * p.apiPrice * fx : 0,
      };
      const revenue = b2b + personal + ex.sector + ex.rom + ex.gateway + ex.api;
      const active = hires.filter((x) => x[1] <= m);
      const head = active.length;
      const people = active.reduce((a, x) => a + x[2], 0) * p.load * Math.pow(1 + p.inflation, y - 1);
      const mm = y >= 3 ? p.marketingMult : 1;
      const c = {
        cloud: revenue * p.cloud, infra: w.infra[y - 1], tools: head * (w.tools + w.desk),
        marketing: w.marketing[y - 1] * mm / 12, legal: T.legal_per_month, audits: w.audits[String(m)] || 0,
        pentest: m >= 12 ? T.pentest_per_month : 0, hosting: ex.gateway * p.orgHosting,
      };
      const other = Object.values(c).reduce((a, b) => a + b, 0);
      const opex = (people + other) * (1 + p.contingency);
      const burn = opex - revenue;
      const funding = rounds[m] || 0;
      cash = cash + funding - burn;
      out.push({ m, y, accounts: acc, seats, b2b, personal, extra: ex, revenue, head, people, costs: c,
                 contingency: (people + other) * p.contingency, opex, burn, funding, cash, arr: revenue * 12 });
    }
    return out;
  }

  // ------------------------------------------------------------------ cap table (same convention as Python)
  function capTable(rounds, founderShares) {
    const shares = { Founder: founderShares };
    let pending = [];
    const snaps = [];
    const pct = (s) => { const t = Object.values(s).reduce((a, b) => a + b, 0); const o = {}; for (const k in s) o[k] = s[k] / t; return o; };
    for (const r of rounds) {
      if (r.safe) {
        pending.push(r);
        snaps.push({ name: r.name, shares: { ...shares }, pct: pct(shares), price: null, pre: null, post: r.cap, effective_pre: null, safe: true });
        continue;
      }
      const base = Object.values(shares).reduce((a, b) => a + b, 0);
      const safePct = pending.reduce((a, x) => a + x.amount / x.cap, 0);
      for (const sf of pending) shares[sf.name] = (sf.amount / sf.cap) / (1 - safePct) * base;
      pending = [];
      const pool0 = shares["Option pool"] || 0;
      const others = Object.entries(shares).filter(([k]) => k !== "Option pool").reduce((a, [, v]) => a + v, 0);
      const post = r.dilution != null ? r.amount / r.dilution : r.pre + r.amount;
      const d = r.amount / post;
      let q = r.pool_post == null ? null : r.pool_post;
      let total = q != null ? others / (1 - d - q) : (others + pool0) / (1 - d);
      if (q != null && q * total < pool0) { total = (others + pool0) / (1 - d); q = null; }
      const newPool = q != null ? q * total - pool0 : 0;
      if (newPool) shares["Option pool"] = pool0 + newPool;
      shares[r.name] = (shares[r.name] || 0) + d * total;
      const price = r.amount / (d * total);
      snaps.push({ name: r.name, shares: { ...shares }, pct: pct(shares), price, pre: post - r.amount, post,
                   effective_pre: post - r.amount - newPool * price, newPool });
    }
    return snaps;
  }

  // ------------------------------------------------------------------ exit waterfall: 1x non-participating, pari passu
  function waterfall(ev, shares, invested) {
    const total = Object.values(shares).reduce((a, b) => a + b, 0);
    const pref = Object.keys(invested);
    let takesPref = new Set();
    for (let it = 0; it < 20; it++) {
      const prefSum = [...takesPref].reduce((a, k) => a + invested[k], 0);
      const rest = Math.max(0, ev - prefSum);
      const convShares = total - [...takesPref].reduce((a, k) => a + shares[k], 0);
      const next = new Set();
      for (const k of pref) {
        const asConv = convShares > 0 ? rest * shares[k] / convShares : 0;
        if (asConv < invested[k]) next.add(k);
      }
      if ([...next].sort().join() === [...takesPref].sort().join()) break;
      takesPref = next;
    }
    const out = {};
    const prefSum = [...takesPref].reduce((a, k) => a + invested[k], 0);
    const prefPaid = Math.min(ev, prefSum);
    for (const k of takesPref) out[k] = prefSum ? prefPaid * invested[k] / prefSum : 0;
    const rest = Math.max(0, ev - prefPaid);
    const convShares = total - [...takesPref].reduce((a, k) => a + shares[k], 0);
    for (const k in shares) if (!takesPref.has(k)) out[k] = convShares ? rest * shares[k] / convShares : 0;
    return out;
  }

  // ------------------------------------------------------------------ full run
  function run(INPUTS, p) {
    const fx = p.fx;
    const rm = [1, p.seedMonth, p.aMonth].concat(p.seriesB ? [p.bMonth] : []);
    const names = ["Pre-seed", "Seed", "Series A"].concat(p.seriesB ? ["Series B"] : []);
    const roundsS = { [rm[0]]: p.preseedAmount * fx };
    for (let i = 1; i < rm.length; i++) {
      const start = rm[i], end = i + 1 < rm.length ? rm[i + 1] - 1 : 60;
      const ms = months(INPUTS, p, roundsS);
      const before = ms[start - 2].cash;
      const needBuffer = p.buffer * ms[start - 1].opex - (before - ms[start - 1].burn);
      let cum = 0, worst = 0;
      for (let k = start - 1; k < end; k++) { cum += ms[k].burn; worst = Math.max(worst, cum); }
      const needWindow = worst - before + 3 * ms[end - 1].opex;
      let usd = Math.max(needBuffer, needWindow, 0) / fx;
      usd = Math.ceil(usd / p.roundStep - 1e-9) * p.roundStep;
      roundsS[start] = usd * fx;
    }
    const ms = months(INPUTS, p, roundsS);
    const years = {};
    for (let y = 1; y <= 5; y++) {
      const ys = ms.filter((x) => x.y === y), last = ys[ys.length - 1];
      const sum = (f) => ys.reduce((a, x) => a + f(x), 0) / fx;
      const costs = {};
      for (const k of Object.keys(last.costs)) costs[k] = sum((x) => x.costs[k]);
      years[y] = {
        revenue: sum((x) => x.revenue), arr: last.arr / fx,
        lines: { core: last.b2b * 12 / fx, personal: last.personal * 12 / fx, sector: last.extra.sector * 12 / fx,
                 rom: last.extra.rom * 12 / fx, gateway: last.extra.gateway * 12 / fx, api: last.extra.api * 12 / fx },
        seats: last.seats, accounts: last.accounts, head: last.head, people: sum((x) => x.people), costs,
        contingency: sum((x) => x.contingency), opex: sum((x) => x.opex), burn: sum((x) => x.burn),
        funding: sum((x) => x.funding), cash: last.cash / fx, monthlyOpex: last.opex / fx,
      };
    }
    // ownership
    const spec = rm.map((m, i) => {
      const amount = roundsS[m] / fx;
      if (i === 0) return p.preseedSafe ? { name: names[0], safe: true, amount, cap: p.preseedPre + amount } : { name: names[0], amount, pre: p.preseedPre };
      const d = [null, p.seedDilution, p.aDilution, p.bDilution][i], q = [null, p.seedPool, p.aPool, p.bPool][i];
      if (i >= 2 && p.laterPricing === "arr") {  // Series A/B priced on trailing ARR x multiple: the share sold now moves with ARR
        const mult = i === 2 ? p.aArrMult : p.bArrMult;
        return { name: names[i], amount, pre: Math.max(ms[m - 1].arr / fx * mult, amount * 0.5), pool_post: q };
      }
      return { name: names[i], amount, dilution: d, pool_post: q };
    });
    const snaps = capTable(spec, p.founderShares);
    // a SAFE has no price until the seed: show its converted stake in the seed snapshot
    const rounds = spec.map((sp, i) => {
      const sn = snaps[i], m = rm[i];
      return { name: sp.name, month: m, amount: sp.amount, arr: ms[m - 1].arr / fx, pre: sn.pre, post: sn.post,
               effectivePre: sn.effective_pre, price: sn.price, safe: !!sp.safe, cap: sn.pct, shares: sn.shares,
               investorsPct: sn.pct[sp.name], founder: sn.pct.Founder, dilution: sp.dilution, pool: sp.pool_post };
    });
    const invested = {}; for (const r of rounds) invested[r.name] = r.amount;
    // exits right after each round, and at the end of year 5
    const exitAt = (label, month, arr, snap, inv) => {
      const shares = snap.shares;
      const evLo = arr * p.acqLo, evHi = arr * p.acqHi;
      const inv2 = {}; for (const k in inv) if (shares[k] != null) inv2[k] = inv[k];
      const wl = waterfall(evLo, shares, inv2), wh = waterfall(evHi, shares, inv2);
      const prefTotal = Object.values(inv2).reduce((a, b) => a + b, 0);
      const atRound = snap.post ? waterfall(snap.post, shares, inv2).Founder : null;
      return { label, month, arr, evLo, evHi, founderLo: wl.Founder, founderHi: wh.Founder, prefTotal, founderAtRound: atRound,
               founderPct: snap.pct.Founder, postMoney: snap.post };
    };
    const exits = [];
    let inv = {};
    rounds.forEach((r, i) => {
      inv = { ...inv, [r.name]: r.amount };
      const snap = r.safe ? { shares: { ...r.shares, [r.name]: 0 }, pct: r.cap, post: r.post } : { shares: r.shares, pct: r.cap, post: r.post };
      exits.push(exitAt("After " + r.name, r.month, r.arr, snap, inv));
    });
    const lastSnap = snaps[snaps.length - 1];
    exits.push(exitAt("End of year 5", 60, years[5].arr, { shares: lastSnap.shares, pct: lastSnap.pct, post: null }, inv));
    // IPO-ready track (extrapolated)
    const g5 = years[5].arr / years[4].arr - 1, g6 = g5 * p.growthDecay, g7 = g6 * p.growthDecay;
    const a6 = years[5].arr * (1 + g6), a7 = a6 * (1 + g7);
    const mcapLo = a6 * p.ipoLo, mcapHi = a6 * p.ipoHi;
    const founderPreIpo = lastSnap.pct.Founder, founderPostIpo = founderPreIpo * (1 - p.ipoNewShares);
    const hkd = 7.8;
    const listing = [
      { venue: "SGX Mainboard, market value test (Rule 210(2)(c))", need: "Market value at least S$300M and some operating revenue",
        ok: mcapLo * fx >= 300e6, okHi: mcapHi * fx >= 300e6, detail: `S$${(mcapLo * fx / 1e6).toFixed(0)}M to S$${(mcapHi * fx / 1e6).toFixed(0)}M` },
      { venue: "SGX Catalist (sponsor-supervised)", need: "No minimum profit or market value; a sponsor must back the listing",
        ok: true, okHi: true, detail: "Open in principle" },
      { venue: "HKEX Chapter 18C, commercial company", need: "Market value at least HK$4bn (HK$6bn from Sep 2027) and revenue at least HK$250M",
        ok: mcapLo * hkd >= 4e9 && a6 * hkd >= 250e6, okHi: mcapHi * hkd >= 4e9 && a6 * hkd >= 250e6,
        detail: `HK$${(mcapLo * hkd / 1e9).toFixed(2)}bn to HK$${(mcapHi * hkd / 1e9).toFixed(2)}bn` },
      { venue: "Nasdaq", need: "At least US$15M unrestricted public float (Dec 2025 rule); recent security IPOs were US$5B to US$7B",
        ok: mcapLo * p.ipoNewShares >= 15e6, okHi: mcapHi * p.ipoNewShares >= 15e6, detail: `Float about US$${(mcapLo * p.ipoNewShares / 1e6).toFixed(0)}M+` },
    ];
    // prospectus-style disclosure of every pre-IPO investment
    const totalShares = Object.values(lastSnap.shares).reduce((a, b) => a + b, 0);
    const ipoPriceLo = mcapLo / totalShares, ipoPriceHi = mcapHi / totalShares;
    const disclosure = rounds.map((r) => {
      const sh = lastSnap.shares[r.name] || 0;
      const cost = r.amount / sh;
      return { name: r.name, month: r.month, shares: sh, cost: r.amount, costPerShare: cost,
               discountLo: 1 - cost / ipoPriceLo, discountHi: 1 - cost / ipoPriceHi, moicLo: sh * ipoPriceLo / r.amount, moicHi: sh * ipoPriceHi / r.amount };
    });
    const minCash = Math.min(...ms.map((x) => x.cash)) / fx;
    const minCashMonth = ms.reduce((a, x) => (x.cash < a.cash ? x : a)).m;
    return {
      p, months: ms, years, rounds, snaps, exits, totalRaised: rounds.reduce((a, r) => a + r.amount, 0),
      minCash, minCashMonth, breakeven: (ms.find((x) => x.m > 24 && x.burn <= 0) || {}).m || null,
      ipo: { g6, g7, a6, a7, mcapLo, mcapHi, founderPreIpo, founderPostIpo, founderValueLo: founderPostIpo * mcapLo * (1 + p.ipoNewShares),
             founderValueHi: founderPostIpo * mcapHi * (1 + p.ipoNewShares), ipoPriceLo, ipoPriceHi, listing, disclosure },
    };
  }

  // solve the core growth multiplier for a target year-5 ARR (bisection)
  function solveGrowth(INPUTS, p, targetArr) {
    let lo = 0.05, hi = 6;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      const r = run(INPUTS, { ...p, coreMult: mid });
      if (r.years[5].arr < targetArr) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  const api = { defaults, months, capTable, waterfall, run, solveGrowth, curve };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.EraseEngine = api;
})(typeof window !== "undefined" ? window : this);
