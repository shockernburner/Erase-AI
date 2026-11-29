/* EraseAI investor model engine.
 * A line-for-line port of docs/pitch/model/plan_model.py (monthly S$ engine, round sizing, cap table), plus scenario
 * controls, unit economics, exit routes and listing checks for the interactive visual. Works in the browser
 * (window.EraseEngine) and in Node (module.exports) so tests can compare it with the Python model.
 */
(function (root) {
  "use strict";

  // ------------------------------------------------------------------ defaults from the exported model inputs
  function defaults(INPUTS) {
    const w = INPUTS.workbook, P = INPUTS.plan;
    return {
      fx: P.fx, coreMult: P.core_multiplier, seatPrice: w.price, personalPrice: w.personal_price,
      logoChurn: w.logo_churn, expansion: w.expansion, personalChurn: w.personal_churn, firstRevenueMonth: 1,
      salesScale: true,
      sectorOn: true, sectorPrice: P.sector_price, sectorAttachY5: P.sector_attach["5"], sectorStartYear: 2,
      romOn: true, romFee: P.rom_fee, romDevicesY5: P.rom_devices["5"], romStartYear: 3,
      orgOn: true, orgContractsY5: P.gateway["5"][0], orgPriceY5: P.gateway["5"][1], orgStartYear: 4, orgHosting: P.gateway_hosting,
      apiOn: true, apiSubs: P.api_subs_m60, apiPrice: P.api_price,
      hiring: "plan", hiringDelay: 0, founderSalary: w.hires[0][2], load: w.load, inflation: w.inflation, marketingMult: P.marketing_multiplier["3"],
      cloud: INPUTS.cost_terms.cloud, contingency: INPUTS.cost_terms.contingency,
      preseedAmount: P.preseed_usd, preseedPre: P.preseed_pre_usd, preseedSafe: false, safeCap: null, tranche2Missed: false,
      seedMonth: P.round_months[1], seedPre: P.seed_pre_usd, seedPool: P.pool_post.Seed,
      aMonth: P.round_months[2], laterPricing: "arr", aArrMult: P.a_arr_multiple, aDilution: 0.20, aPool: P.pool_post["Series A"],
      seriesB: false, bMonth: 48, bArrMult: 20, bDilution: 0.15, bPool: 0.12,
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
  const SM = /sales|marketing|partnership|customer success|solutions/i;
  const ENG = /engineer|detection|researcher|product|design|platform|android|integration|engineering/i;
  const roleClass = (name) => (SM.test(name) ? "sm" : ENG.test(name) ? "eng" : "ga");

  // keep rounds in order: seed after month 1, Series A after the seed, Series B after Series A
  function clampRounds(p) {
    const q = { ...p };
    q.seedMonth = Math.max(2, Math.min(q.seedMonth, 58));
    q.aMonth = Math.max(q.aMonth, q.seedMonth + 1);
    q.bMonth = Math.max(q.bMonth, q.aMonth + 1);
    if (q.aMonth > 60) q.aMonth = 60;
    if (q.bMonth > 60) q.seriesB = false;
    return q;
  }

  // ------------------------------------------------------------------ monthly engine (S$, like the workbook)
  function months(INPUTS, p, rounds) {
    const w = INPUTS.workbook, P = INPUTS.plan, T = INPUTS.cost_terms, fx = p.fx;
    const attach = p.sectorOn ? curve(P.sector_attach, p.sectorStartYear - 2, p.sectorAttachY5 / P.sector_attach["5"]) : ZERO;
    const devices = p.romOn ? curve(P.rom_devices, p.romStartYear - 3, p.romDevicesY5 / P.rom_devices["5"]) : ZERO;
    const gwBase = {}; for (let y = 1; y <= 5; y++) gwBase[y] = P.gateway[y][0] * P.gateway[y][1];
    const gwK = (p.orgContractsY5 / P.gateway["5"][0]) * (p.orgPriceY5 / P.gateway["5"][1]);
    const gw = p.orgOn ? curve(gwBase, p.orgStartYear - 4, gwK) : ZERO;
    const extra = P.extra_roles.map((r) => [r[0], r[1] + p.hiringDelay, r[2]]);
    const baseHires = w.hires.map((h, i) => (i === 0 ? [h[0], h[1], p.founderSalary] : h));
    const hires = p.hiring === "base" ? baseHires : baseHires.concat(extra);
    const salesK = p.salesScale ? p.coreMult / P.core_multiplier : 1;  // marketing follows the growth asked of it
    const out = [];
    let acc = 0, seats = 0, pers = 0, cash = 0;
    for (let m = 1; m <= 60; m++) {
      const y = Math.floor((m - 1) / 12) + 1, h = Math.floor((m - 1) / 6) + 1, k = ((m - 1) % 12) + 1;
      const ramp = (cur, prev) => prev + (cur - prev) * k / 12;
      const nw = m >= p.firstRevenueMonth ? w.new_accounts[h - 1] * p.coreMult : 0;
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
      const sal = p.load * Math.pow(1 + p.inflation, y - 1);
      const people = active.reduce((a, x) => a + x[2], 0) * sal;
      const peopleBy = { eng: 0, sm: 0, ga: 0 };
      for (const x of active) peopleBy[roleClass(x[0])] += x[2] * sal;
      const mm = y >= 3 ? p.marketingMult : 1;
      const c = {
        cloud: revenue * p.cloud, infra: w.infra[y - 1], tools: head * (w.tools + w.desk),
        marketing: w.marketing[y - 1] * mm / 12 * salesK, legal: T.legal_per_month, audits: w.audits[String(m)] || 0,
        pentest: m >= 12 ? T.pentest_per_month : 0, hosting: ex.gateway * p.orgHosting,
      };
      const other = Object.values(c).reduce((a, b) => a + b, 0);
      const opex = (people + other) * (1 + p.contingency);
      const burn = opex - revenue;
      const funding = rounds[m] || 0;
      cash = cash + funding - burn;
      out.push({ m, y, newAccounts: nw, accounts: acc, seats, b2b, personal, extra: ex, revenue, head, people, peopleBy, costs: c,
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
    out._takePref = [...takesPref];
    return out;
  }

  // first month after year 2 from which the company stays cash-generative to month 60
  function lastingBreakeven(ms) {
    for (let i = 0; i < ms.length; i++) if (ms[i].m > 24 && ms.slice(i).every((x) => x.burn <= 0)) return ms[i].m;
    return null;
  }

  // ------------------------------------------------------------------ full run
  function run(INPUTS, p0) {
    const p = clampRounds(p0);
    const fx = p.fx;
    const rm = [1, p.seedMonth, p.aMonth].concat(p.seriesB ? [p.bMonth] : []);
    const names = ["Pre-seed", "Seed", "Series A"].concat(p.seriesB ? ["Series B"] : []);
    const roundsS = { 1: p.preseedAmount * 0.6 * fx };
    if (!p.tranche2Missed) roundsS[7] = (roundsS[7] || 0) + p.preseedAmount * 0.4 * fx;
    const preseedReceived = p.preseedAmount * (p.tranche2Missed ? 0.6 : 1);
    const sized = {};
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
      sized[start] = usd;
      roundsS[start] = (roundsS[start] || 0) + usd * fx;
    }
    const ms = months(INPUTS, p, roundsS);
    // cash path if the seed never comes (pre-seed only): when does the money run out?
    const solo = months(INPUTS, p, Object.fromEntries(Object.entries(roundsS).filter(([m]) => +m < p.seedMonth)));
    const runOut = (solo.find((x) => x.cash < 0) || {}).m || null;

    const years = {};
    for (let y = 1; y <= 5; y++) {
      const ys = ms.filter((x) => x.y === y), last = ys[ys.length - 1];
      const sum = (f) => ys.reduce((a, x) => a + f(x), 0) / fx;
      const costs = {};
      for (const k of Object.keys(last.costs)) costs[k] = sum((x) => x.costs[k]);
      const newAcc = ys.reduce((a, x) => a + x.newAccounts, 0);
      const smCost = sum((x) => (x.peopleBy.sm + x.costs.marketing) * (1 + p.contingency));
      const revenue = sum((x) => x.revenue);
      const cogs = sum((x) => x.costs.cloud + x.costs.hosting + x.costs.infra);
      const gm = revenue > 0 ? 1 - cogs / revenue : null;
      const w = INPUTS.workbook;
      const newArrPer = w.seats_per_new[y - 1] * p.seatPrice * 12;  // first-year ARR of one new business account
      const cac = newAcc > 0 ? smCost / newAcc : null;
      years[y] = {
        revenue, arr: last.arr / fx,
        lines: { core: last.b2b * 12 / fx, personal: last.personal * 12 / fx, sector: last.extra.sector * 12 / fx,
                 rom: last.extra.rom * 12 / fx, gateway: last.extra.gateway * 12 / fx, api: last.extra.api * 12 / fx },
        seats: last.seats, accounts: last.accounts, newAccounts: newAcc, head: last.head, people: sum((x) => x.people),
        peopleBy: { eng: sum((x) => x.peopleBy.eng), sm: sum((x) => x.peopleBy.sm), ga: sum((x) => x.peopleBy.ga) }, costs,
        contingency: sum((x) => x.contingency), opex: sum((x) => x.opex), burn: sum((x) => x.burn),
        funding: sum((x) => x.funding), cash: last.cash / fx, monthlyOpex: last.opex / fx,
        unit: { cac, newArrPer, payback: cac && gm ? cac / (newArrPer / 12 * gm) : null, gm,
                seatRetention: Math.pow(1 - p.logoChurn + p.expansion, 12), logoRetention: Math.pow(1 - p.logoChurn, 12),
                topContract: last.extra.gateway > 0 ? p.orgPriceY5 / (last.arr / fx) : 0 },
      };
    }
    // ownership: pre-seed at the ask (or a SAFE); seed at a set pre-money; Series A/B on trailing ARR or by share sold
    const spec = [];
    rm.forEach((m, i) => {
      if (i === 0) {
        const cap = p.safeCap || p.preseedPre + p.preseedAmount;
        spec.push(p.preseedSafe ? { name: names[0], safe: true, amount: preseedReceived, cap } : { name: names[0], amount: preseedReceived, pre: p.preseedPre });
        return;
      }
      const amount = sized[m];
      if (!(amount > 0)) return;  // nothing to raise: no round
      const pool = [null, p.seedPool, p.aPool, p.bPool][i];
      if (i === 1) { spec.push({ name: names[i], month: m, amount, pre: p.seedPre, pool_post: pool }); return; }
      if (p.laterPricing === "arr") {
        const mult = i === 2 ? p.aArrMult : p.bArrMult;
        spec.push({ name: names[i], month: m, amount, pre: Math.max(ms[m - 1].arr / fx * mult, amount * 0.25), pool_post: pool });
      } else spec.push({ name: names[i], month: m, amount, dilution: i === 2 ? p.aDilution : p.bDilution, pool_post: pool });
    });
    const snaps = capTable(spec, p.founderShares);
    let lastPrice = null;
    const rounds = spec.map((sp, i) => {
      const sn = snaps[i], m = i === 0 ? 1 : sp.month;
      const price = sn.price;
      const down = price != null && lastPrice != null && price < lastPrice;
      if (price != null) lastPrice = price;
      return { name: sp.name, month: m, amount: sp.amount, arr: ms[m - 1].arr / fx, pre: sn.pre, post: sn.post,
               effectivePre: sn.effective_pre, price, down, safe: !!sp.safe, cap: sn.pct, shares: sn.shares,
               investorsPct: sn.pct[sp.name], founder: sn.pct.Founder, dilution: sp.dilution, pool: sp.pool_post,
               priced: sp.safe ? "SAFE" : i === 0 ? "ask" : sp.name === "Seed" ? "set" : sp.dilution != null ? "share" : "arr" };
    });
    // exits right after each round, and at the end of year 5
    const exits = [];
    let inv = {};
    const exitAt = (label, month, arr, snap, invd) => {
      const shares = snap.shares;
      const inv2 = {}; for (const k in invd) if (shares[k] != null) inv2[k] = invd[k];
      const wl = waterfall(arr * p.acqLo, shares, inv2), wh = waterfall(arr * p.acqHi, shares, inv2);
      const wr = snap.post ? waterfall(snap.post, shares, inv2) : null;
      return { label, month, arr, evLo: arr * p.acqLo, evHi: arr * p.acqHi, founderLo: wl.Founder, founderHi: wh.Founder,
               prefTakenLo: wl._takePref.length > 0, prefTotal: Object.values(inv2).reduce((a, b) => a + b, 0),
               founderAtRound: wr ? wr.Founder : null, founderPct: snap.pct.Founder, postMoney: snap.post };
    };
    rounds.forEach((r) => {
      inv = { ...inv, [r.name]: r.amount };
      if (r.safe) return;  // a SAFE has no price until it converts
      exits.push(exitAt("After " + r.name, r.month, r.arr, { shares: r.shares, pct: r.cap, post: r.post }, inv));
    });
    const lastSnap = snaps[snaps.length - 1];
    const breakeven = lastingBreakeven(ms);
    exits.push(exitAt("End of year 5", 60, years[5].arr, { shares: lastSnap.shares, pct: lastSnap.pct, post: null }, inv));
    // IPO-ready track (extrapolated). mcap = value of existing shares at the IPO price (pre-money).
    const g5 = years[4].arr > 0 ? years[5].arr / years[4].arr - 1 : 0, g6 = g5 * p.growthDecay, g7 = g6 * p.growthDecay;
    const a6 = years[5].arr * (1 + g6), a7 = a6 * (1 + g7);
    const mcapLo = a6 * p.ipoLo, mcapHi = a6 * p.ipoHi, n = p.ipoNewShares;
    const founderPreIpo = lastSnap.pct.Founder, founderPostIpo = founderPreIpo * (1 - n);
    const rev6 = (years[5].arr + a6) / 2;  // year-6 revenue, approximated as the average of opening and closing ARR
    const hkd = 7.8;
    const postLo = mcapLo / (1 - n), postHi = mcapHi / (1 - n);
    const listing = [
      { venue: "SGX Mainboard, market value test (Rule 210(2)(c))", need: "Market value at least S$300M and some operating revenue",
        ok: postLo * fx >= 300e6, okHi: postHi * fx >= 300e6, detail: `S$${(postLo * fx / 1e6).toFixed(0)}M to S$${(postHi * fx / 1e6).toFixed(0)}M` },
      { venue: "SGX Catalist (sponsor-supervised)", need: "No minimum profit or market value; a sponsor must back the listing",
        ok: true, okHi: true, detail: "Open in principle" },
      { venue: "HKEX Chapter 18C, commercial company", need: "Market value at least HK$4bn (HK$6bn from Sep 2027) and revenue at least HK$250M",
        ok: postLo * hkd >= 4e9 && rev6 * hkd >= 250e6, okHi: postHi * hkd >= 4e9 && rev6 * hkd >= 250e6,
        detail: `HK$${(postLo * hkd / 1e9).toFixed(2)}bn to HK$${(postHi * hkd / 1e9).toFixed(2)}bn` },
      { venue: "Nasdaq", need: "At least US$15M unrestricted public float (Dec 2025 rule); recent security IPOs were US$5B to US$7B",
        ok: postLo * n >= 15e6, okHi: postHi * n >= 15e6, detail: `New shares about US$${(postLo * n / 1e6).toFixed(0)}M to US$${(postHi * n / 1e6).toFixed(0)}M` },
    ];
    const totalShares = Object.values(lastSnap.shares).reduce((a, b) => a + b, 0);
    const ipoPriceLo = mcapLo / totalShares, ipoPriceHi = mcapHi / totalShares;
    const disclosure = rounds.map((r) => {
      const sh = lastSnap.shares[r.name] || 0, cost = r.amount / sh;
      return { name: r.name, month: r.month, shares: sh, cost: r.amount, costPerShare: cost,
               discountLo: 1 - cost / ipoPriceLo, discountHi: 1 - cost / ipoPriceHi, moicLo: sh * ipoPriceLo / r.amount, moicHi: sh * ipoPriceHi / r.amount };
    });
    // use of funds: spending between one round and the next
    const windows = rm.map((m, i) => [m, i + 1 < rm.length ? rm[i + 1] - 1 : 60, names[i]]);
    const useOfFunds = windows.map(([a, b, name]) => {
      const sl = ms.slice(a - 1, b), k = 1 + p.contingency;
      const s = (f) => sl.reduce((acc, x) => acc + f(x), 0) / fx * k;
      const r = rounds.find((x) => x.name === name);
      return { name, from: a, to: b, raised: r ? r.amount : 0, revenue: sl.reduce((acc, x) => acc + x.revenue, 0) / fx,
               eng: s((x) => x.peopleBy.eng), sm: s((x) => x.peopleBy.sm + x.costs.marketing),
               ga: s((x) => x.peopleBy.ga + x.costs.legal + x.costs.audits + x.costs.pentest + x.costs.tools),
               infra: s((x) => x.costs.cloud + x.costs.infra + x.costs.hosting) };
    });
    const minCash = Math.min(...ms.map((x) => x.cash)) / fx;
    const lowM = ms.reduce((a, x) => (x.cash < a.cash ? x : a));
    return {
      p, months: ms, years, rounds, snaps, exits, useOfFunds, totalRaised: rounds.reduce((a, r) => a + r.amount, 0),
      minCash, minCashMonth: lowM.m, minCashMonths: lowM.cash / lowM.opex, runOutWithoutSeed: runOut,
      downRounds: rounds.filter((r) => r.down).map((r) => r.name), breakeven,
      ipo: { g6, g7, a6, a7, rev6, mcapLo, mcapHi, postLo, postHi, founderPreIpo, founderPostIpo,
             founderValueLo: founderPreIpo * mcapLo, founderValueHi: founderPreIpo * mcapHi, ipoPriceLo, ipoPriceHi, listing, disclosure },
    };
  }
  // solve the core growth multiplier for a target year-5 ARR (bisection inside the slider's range)
  function solveGrowth(INPUTS, p, targetArr) {
    const at = (m) => run(INPUTS, { ...p, coreMult: m }).years[5].arr;
    let lo = 0.25, hi = 3;
    if (at(lo) >= targetArr) return { value: lo, reached: false, arr: at(lo) };
    if (at(hi) <= targetArr) return { value: hi, reached: false, arr: at(hi) };
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (at(mid) < targetArr) lo = mid; else hi = mid; }
    const v = (lo + hi) / 2;
    return { value: v, reached: true, arr: at(v) };
  }

  // which inputs move the result most (one at a time, around the current inputs)
  function sensitivity(INPUTS, p) {
    const base = run(INPUTS, p);
    const tests = [
      ["New business accounts −33% / +33%", { coreMult: p.coreMult * 0.67 }, { coreMult: p.coreMult * 1.33 }],
      ["Price per seat US$5 / US$9", { seatPrice: 5 }, { seatPrice: 9 }],
      ["Accounts lost per month 3% / 0.5%", { logoChurn: 0.03 }, { logoChurn: 0.005 }],
      ["Phone software off / devices doubled", { romOn: false }, { romDevicesY5: p.romDevicesY5 * 2 }],
      ["Organisation-wide off / contracts doubled", { orgOn: false }, { orgContractsY5: p.orgContractsY5 * 2 }],
      ["Sector packs off / 50% of seats", { sectorOn: false }, { sectorAttachY5: 0.5 }],
      ["Engine hires 6 months later / earlier", { hiringDelay: p.hiringDelay + 6 }, { hiringDelay: p.hiringDelay - 6 }],
      ["First customer pays in month 7 / month 1", { firstRevenueMonth: 7 }, { firstRevenueMonth: 1 }],
    ];
    return { base, rows: tests.map(([label, lo, hi]) => ({ label, lo: run(INPUTS, { ...p, ...lo }), hi: run(INPUTS, { ...p, ...hi }) })) };
  }

  // payroll by role and year (US$, including on-cost and yearly rises), founder first
  function payroll(INPUTS, p0) {
    const p = clampRounds(p0), w = INPUTS.workbook;
    const extra = INPUTS.plan.extra_roles.map((r) => [r[0], r[1] + p.hiringDelay, r[2], true]);
    const base = w.hires.map((h, i) => [h[0], h[1], i === 0 ? p.founderSalary : h[2], false]);
    const roles = (p.hiring === "base" ? base : base.concat(extra)).filter((h) => h[1] <= 60);
    return roles.map(([name, start, monthly, engine]) => {
      const years = {};
      for (let y = 1; y <= 5; y++) {
        let t = 0;
        for (let m = (y - 1) * 12 + 1; m <= y * 12; m++) if (m >= start) t += monthly * p.load * Math.pow(1 + p.inflation, y - 1);
        years[y] = t / p.fx;
      }
      return { name, start, monthlySgd: monthly, engine, years };
    });
  }

  const api = { payroll, defaults, months, capTable, waterfall, run, solveGrowth, sensitivity, curve, clampRounds, lastingBreakeven };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.EraseEngine = api;
})(typeof window !== "undefined" ? window : this);
