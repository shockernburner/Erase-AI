import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(__file__))
import plan_model as pm  # noqa: E402

FX = 1.30


class TestModel(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.inp = pm.read_inputs(pm.WORKBOOK)

    def test_replica_matches_workbook(self):
        # With the workbook's own (shifted) references, the replica reproduces the saved results.
        # The workbook as originally saved: founder S$7,000/month and a S$1.0M pre-seed.
        inp0 = dict(self.inp)
        inp0["hires"] = [(n, m, 7000 if i == 0 else s) for i, (n, m, s) in enumerate(self.inp["hires"])]
        inp0["rounds"] = [(self.inp["rounds"][0][0], 1, 1_000_000)] + list(self.inp["rounds"][1:])
        months = pm.replicate(inp0, fixed=False)
        self.assertAlmostEqual(months[59]["arr"], 9_473_123, delta=9_473_123 * 0.001)
        low = min(m["cash"] for m in months)
        self.assertAlmostEqual(low, 278_328, delta=278_328 * 0.005)

    def test_fixed_references(self):
        f = pm.cost_terms(self.inp, fixed=True)
        self.assertEqual(f["contingency"], 0.08)
        self.assertEqual(f["legal_per_month"], 2500)
        self.assertAlmostEqual(f["pentest_per_month"], 20000 / 12)

    def test_plan_engines(self):
        plan = pm.plan_case(self.inp, pm.PLAN)
        y5 = plan["years"][5]["arr_by_line_usd"]
        seats = plan["years"][5]["seats"]
        self.assertAlmostEqual(y5["sector"], seats * 0.35 * 3 * 12, delta=seats * 0.35 * 3 * 12 * 0.01)
        self.assertAlmostEqual(y5["rom"], 8_000_000 * 0.60)
        self.assertAlmostEqual(y5["gateway"], 6 * 500_000)
        self.assertAlmostEqual(y5["api"], 400 * 19 * 12)

    def test_rounds_keep_cash_positive(self):
        plan = pm.plan_case(self.inp, pm.PLAN)
        months = plan["months"]
        self.assertGreaterEqual(min(m["cash"] for m in months), 0)
        for r in plan["rounds"]:
            if r.get("modelled"):
                m = months[r["month"] - 1]
                self.assertGreaterEqual(m["cash"], 9 * m["opex"] * 0.999, r["name"])

    def test_base_and_plan_like_for_like(self):
        base = pm.base_case(self.inp)
        fixed = pm.replicate(pm.owner_inputs(self.inp), fixed=True)
        arr5 = fixed[59]["arr"] / FX
        self.assertAlmostEqual(base["years"][5]["arr_usd"], arr5, delta=1)
        plan = pm.plan_case(self.inp, pm.PLAN)
        lines = plan["years"][5]["arr_by_line_usd"]
        self.assertAlmostEqual(sum(lines.values()), plan["years"][5]["arr_usd"], delta=1)
        self.assertIn("personal", lines)

class TestCapTable(unittest.TestCase):
    def test_research_worked_example(self):
        # research_notes/IPO disclosure and round valuation/dilution_mechanics.md section 6
        snaps = pm.cap_table([
            {"name": "SAFE", "safe": True, "amount": 500_000, "cap": 5_000_000},
            {"name": "Seed", "amount": 3_000_000, "pre": 12_000_000, "pool_post": 0.10},
            {"name": "Series A", "amount": 10_000_000, "pre": 30_000_000, "pool_post": 0.12},
        ])
        seed, a = snaps[1], snaps[2]
        self.assertAlmostEqual(seed["pct"]["Founder"], 0.630, delta=0.0005)
        self.assertAlmostEqual(seed["price"], 0.945, delta=0.0005)
        self.assertAlmostEqual(seed["effective_pre"], 10_500_000, delta=1_000)
        self.assertAlmostEqual(a["pct"]["Founder"], 0.441, delta=0.0005)
        self.assertAlmostEqual(a["price"], 1.764, delta=0.0005)
        for s in snaps:
            self.assertAlmostEqual(sum(s["pct"].values()), 1.0, places=9)

    def test_plan_rounds_priced(self):
        plan = pm.plan_case(self.__class__.inp, pm.PLAN)
        r = {x["name"]: x for x in plan["rounds"]}
        self.assertEqual(list(r), ["Pre-seed", "Seed", "Series A"])
        a = pm.PLAN["preseed_usd"]
        self.assertAlmostEqual(r["Pre-seed"]["investors_pct"], a / (a + pm.PLAN["preseed_pre_usd"]), places=6)
        self.assertAlmostEqual(r["Seed"]["pre_usd"], 14_000_000, delta=1)
        self.assertAlmostEqual(r["Seed"]["cap"]["Option pool"], 0.10, places=6)
        self.assertAlmostEqual(r["Series A"]["pre_usd"], r["Series A"]["arr_at_round_usd"] * 30, delta=1)
        self.assertAlmostEqual(r["Series A"]["cap"]["Option pool"], 0.12, places=6)
        d = r["Series A"]["amount_usd"] / (r["Series A"]["pre_usd"] + r["Series A"]["amount_usd"])
        f = r["Seed"]["founder_after"] / 0.90 * (1 - d - 0.12)
        self.assertAlmostEqual(r["Series A"]["founder_after"], f, places=6)
        months = plan["months"]
        self.assertAlmostEqual(months[0]["funding"] / 1.3, 0.6 * pm.PLAN["preseed_usd"], delta=1)
        self.assertAlmostEqual(months[6]["funding"] / 1.3, 0.4 * pm.PLAN["preseed_usd"], delta=1)
        self.assertEqual(pm.owner_inputs(self.__class__.inp)["hires"][0][2], 11_500)
        be = plan["breakeven_month"]
        self.assertTrue(all(m["burn"] <= 0 for m in months[be - 1:]))

    @classmethod
    def setUpClass(cls):
        cls.inp = pm.read_inputs(pm.WORKBOOK)


if __name__ == "__main__":
    unittest.main()
