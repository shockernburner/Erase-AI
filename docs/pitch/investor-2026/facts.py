"""Single source of formatted numbers for the deck and the script.

Reads ../model/plan.json (the model) and ../model/sources.json (checked statistics) and writes facts.json.
The deck (build_deck.js) and the script (build_script.py) only print strings from facts.json; check_numbers.py
fails on any number in either file that is not in facts.json.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(HERE, "..", "model")
FX = 1.30


def usd(v, digits=None):
    """US$ with k/M: 20390331 -> 'US$20.4M', 387314 -> 'US$387k', 769231 -> 'US$769k'."""
    a = abs(v)
    if a >= 1e9:
        s = f"{v / 1e9:.{1 if digits is None else digits}f}B"
    elif a >= 1e6:
        s = f"{v / 1e6:.{1 if digits is None else digits}f}M"
    elif a >= 1e3:
        s = f"{v / 1e3:.0f}k"
    else:
        s = f"{v:.0f}"
    return ("−" if v < 0 else "") + "US$" + s.replace("-", "")


def rng(lo, hi):
    """Short range for tables: US$298–496M, US$6.7–11.1M, US$678k–1.1M."""
    if lo >= 1e6 and hi >= 1e6:
        d = 0 if lo >= 10e6 else 1
        return f"US${lo / 1e6:.{d}f}–{hi / 1e6:.{d}f}M"
    if hi <= 0:
        return "US$0"
    return f"{usd(lo)}–{usd(hi).replace('US$', '')}"


def num(v):
    return f"{round(v):,}"


def pct(v, d=1):
    return f"{v * 100:.{d}f}%"


def build():
    plan = json.load(open(os.path.join(MODEL, "plan.json")))
    srcp = os.path.join(MODEL, "sources.json")
    sources = json.load(open(srcp)) if os.path.exists(srcp) else []
    P, B, ipo, A = plan["plan"], plan["base"], plan["ipo"], plan["assumptions"]
    yrs = ["1", "2", "3", "4", "5"]
    f = {"years": {}, "base": {}, "rounds": [], "ipo": {}, "prices": {}, "assumptions": {}, "sources": {}}
    for y in yrs:
        py, by = P["years"][y], B["years"][y]
        L = py["arr_by_line_usd"]
        f["years"][y] = {
            "arr": usd(py["arr_usd"]), "revenue": usd(py["revenue_usd"]), "head": str(py["headcount"]),
            "opex": usd(py["opex_usd"]), "burn": usd(py["burn_usd"]), "funding": usd(py["funding_usd"]) if py["funding_usd"] else "–",
            "cash": usd(py["cash_usd"]),
            "lines": {k: usd(v) for k, v in L.items()},
            "lines_raw": {k: round(v) for k, v in L.items()},
            "arr_raw": round(py["arr_usd"]), "head_raw": py["headcount"],
        }
        f["base"][y] = {"arr": usd(by["arr_usd"]), "revenue": usd(by["revenue_usd"]), "head": str(by["headcount"]),
                        "burn": usd(by["burn_usd"]), "funding": usd(by["funding_usd"]) if by["funding_usd"] else "–",
                        "cash": usd(by["cash_usd"]), "arr_raw": round(by["arr_usd"]), "head_raw": by["headcount"]}
    y5 = P["years"]["5"]
    f["y5_share_core"] = pct(y5["arr_by_line_usd"]["core"] / y5["arr_usd"])
    L5 = y5["arr_by_line_usd"]
    f["y5_share_new"] = pct((L5["sector"] + L5["rom"] + L5["gateway"]) / y5["arr_usd"])
    f["y5_personal_api"] = usd(L5["personal"] + L5["api"])
    f["y5_share_pa"] = pct((L5["personal"] + L5["api"]) / y5["arr_usd"])
    # "If the engines stall" = the visual's base-case scenario (rounds sized to need), so deck and live model agree
    f["base_raised"] = usd(json.load(open(os.path.join(HERE, "..", "visual", "visual_results.json")))["scenarios"]["base"]["raised"])
    f["plan_vs_base_y5"] = f"{P['years']['5']['arr_usd'] / B['years']['5']['arr_usd']:.1f}x"
    f["breakeven_plan"] = str(P["breakeven_month"])
    f["breakeven_base"] = str(B["breakeven_month"])
    f["min_cash_plan"] = usd(P["min_cash_usd"])
    V = json.load(open(os.path.join(HERE, "..", "visual", "visual_results.json")))
    method = {"Pre-seed": "At the ask", "Seed": "Set pre-money (team and market)", "Series A": f"Trailing ARR x {A['a_arr_multiple']}"}
    total = 0
    for r in P["rounds"]:
        total += r["amount_usd"]
        f["rounds"].append({
            "name": r["name"], "month": str(r["month"]),
            "arr_at": "–" if r["name"] == "Pre-seed" else usd(r["arr_at_round_usd"]),
            "amount": ("about " + usd(r["amount_usd"])) if r["name"] == "Pre-seed" else usd(r["amount_usd"]),
            "pre": usd(r["pre_usd"]), "effective_pre": usd(r["effective_pre_usd"]), "post": usd(r["post_usd"]),
            "price": f"US${r['price_per_share_usd']:.3f}", "method": method[r["name"]],
            "investors": pct(r["investors_pct"]), "founder": pct(r["founder_after"]),
            "post_arr": f"{r['post_usd'] / r['arr_at_round_usd']:.0f}x" if r["name"] == "Series A" else "–",
        })
    f["raised_total"] = usd(total)
    holders = []
    for r in P["rounds"]:
        for k in r["cap"]:
            if k not in holders:
                holders.append(k)
    last = P["rounds"][-1]["cap"]
    f["cap"] = [{"holder": h, "after": [pct(r["cap"][h]) if h in r["cap"] else "" for r in P["rounds"]],
                 "ipo": pct(last.get(h, 0) * (1 - 0.15))} for h in holders]
    pi = ipo["pre_ipo"]
    f["ipo"] = {"y6": usd(ipo["years"]["6"]["arr_usd"]), "y7": usd(ipo["years"]["7"]["arr_usd"]),
                "g6": pct(ipo["years"]["6"]["growth"]),
                "value": f"{usd(pi['pre_low_usd'])} to {usd(pi['pre_high_usd'])}",
                "post": f"{usd(pi['post_low_usd'])} to {usd(pi['post_high_usd'])}",
                "post_sgd": f"S${pi['post_low_usd'] * FX / 1e6:.0f}M to S${pi['post_high_usd'] * FX / 1e6:.0f}M",
                "sgx_ok": pi["post_low_usd"] * FX >= 300e6, "sgx_route": "S$300M",
                "founder_after": pct(V["ipo"]["founderPostIpo"]),
                "founder_value": f"{usd(V['ipo']['founderValueLo'])} to {usd(V['ipo']['founderValueHi'])}",
                "post_short": rng(pi["post_low_usd"], pi["post_high_usd"]),
                "founder_value_short": rng(V["ipo"]["founderValueLo"], V["ipo"]["founderValueHi"]),
                "method": pi["method"], "note": ipo["note"], "checklist": ipo["checklist"]}
    f["exits"] = [{"label": e["label"], "month": str(e["month"]), "arr": usd(e["arr"]),
                   "round_price": usd(e["postMoney"]) if e.get("postMoney") else "–",
                   "founder_round": usd(e["founderAtRound"]) if e.get("founderAtRound") is not None else "–",
                   "revenue_sale": f"{usd(e['evLo'])} to {usd(e['evHi'])}" if e["arr"] >= 50e3 else "–",
                   "founder_revenue": f"{usd(e['founderLo'])} to {usd(e['founderHi'])}" if e["arr"] >= 50e3 else "–",
                   "revenue_sale_short": rng(e["evLo"], e["evHi"]) if e["arr"] >= 50e3 else "–",
                   "founder_revenue_short": rng(e["founderLo"], e["founderHi"]) if e["arr"] >= 50e3 else "–",
                   "pref": usd(e["prefTotal"])} for e in V["exits"]]
    u3, u5 = V["unit"]["3"], V["unit"]["5"]
    f["unit"] = {"cac3": usd(u3["cac"]), "payback1": f"{V['unit']['1']['payback']:.0f}", "payback3": f"{u3['payback']:.0f}",
                 "payback5": f"{u5['payback']:.0f}", "gm5": pct(u5["gm"]), "seat_retention": pct(u5["seatRetention"]),
                 "logo_retention": pct(u5["logoRetention"])}
    f["cash"] = {"min": usd(V["minCash"]), "min_month": str(V["minCashMonth"]), "min_months_cost": f"{V['minCashMonths']:.1f}",
                 "runout_without_seed": str(V["runOutWithoutSeed"] - 1), "start_seed_by": str(max(1, V["runOutWithoutSeed"] - 7))}
    sc = V["scenarios"]
    f["scen"] = {k: {"arr5": usd(v["arr5"]), "raised": usd(v["raised"]), "founder": pct(v["founder"]),
                     "breakeven": str(v["breakeven"]) if v["breakeven"] else "after month 60"} for k, v in sc.items()}
    f["founder_pay"] = {"monthly_sgd": f"S${V['founderPay']['monthlySgd']:,.0f}", "y1": usd(V["founderPay"]["years"]["1"]),
                        "share_y1": pct(V["founderPay"]["years"]["1"] / V["payrollTotal"]["1"])}
    f["check"] = {"visual_arr5": V["arr5"], "plan_arr5": P["years"]["5"]["arr_usd"], "visual_raised": V["totalRaised"],
                  "plan_raised": total, "visual_founder": V["rounds"][-1]["founder"], "plan_founder": P["rounds"][-1]["founder_after"]}
    f["prices"] = {"personal": "US$5", "personal_year": "US$54", "pro": "US$19", "teams": "US$9", "teams_annual": "US$8",
                   "realised": f"US${7}"}
    pre_sgd = A["preseed_usd"] * FX
    f["assumptions"] = {
        "sector_price": f"US${A['sector_price']:.0f}", "sector_attach_y2": pct(A["sector_attach"]["2"], 0),
        "sector_attach_y5": pct(A["sector_attach"]["5"], 0), "rom_fee": f"US${A['rom_fee']:.2f}",
        "rom_y3": f"{A['rom_devices']['3'] / 1e6:.1f}M", "rom_y4": f"{A['rom_devices']['4'] / 1e6:.0f}M",
        "rom_y5": f"{A['rom_devices']['5'] / 1e6:.0f}M",
        "gw_y4_n": str(A["gateway"]["4"][0]), "gw_y4_p": usd(A["gateway"]["4"][1]),
        "gw_y5_n": str(A["gateway"]["5"][0]), "gw_y5_p": usd(A["gateway"]["5"][1]),
        "api_subs": str(A["api_subs_m60"]), "fx": f"{A['fx']:.2f}", "core_mult": f"{A['core_multiplier']:.1f}",
        "a_mult": str(A["a_arr_multiple"]), "seed_pre": usd(A["seed_pre_usd"]),
        "pool_seed": pct(A["pool_post"]["Seed"], 0), "pool_a": pct(A["pool_post"]["Series A"], 0),
        "ask": "about " + usd(A["preseed_usd"]), "ask_sgd": f"S${pre_sgd / 1e6:.2f}M",
        "ask_pre": usd(A["preseed_pre_usd"]), "ask_pre_sgd": f"S${A['preseed_pre_usd'] * FX / 1e6:.1f}M",
        "tranche_close": usd(A["preseed_usd"] * 0.6), "tranche_m7": usd(A["preseed_usd"] * 0.4),
        "tranche_close_sgd": f"S${pre_sgd * 0.6 / 1e3:,.0f}k", "tranche_m7_sgd": f"S${pre_sgd * 0.4 / 1e3:,.0f}k",
    }
    import sys
    sys.path.insert(0, MODEL)
    from plan_model import PLAN
    roles = PLAN["extra_roles"]
    f["hire_partner_sales"] = str(min(m for r, m, _ in roles if r.startswith("OEM, carrier")))
    f["hire_integration"] = str(min(m for r, m, _ in roles if r.startswith("OEM / mobile integration")))
    for s in sources:
        f["sources"][s["id"]] = s
    # Plain constants the text may use (months, years, plan sizes, product versions). Anything else must come from above.
    f["constants"] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "20", "24", "25", "30", "48",
                      "60", "100", "1.0", "1.30", "1.6.3", "2024", "2025", "2026", "2027", "2030", "2031", "2032", "2033",
                      "+65", "8243", "0739", "68", "02", "01", "049422", "202606980C", "16:9", "SOC 2", "27001"]
    json.dump(f, open(os.path.join(HERE, "facts.json"), "w"), indent=1, ensure_ascii=False)
    return f


if __name__ == "__main__":
    f = build()
    print("facts.json:", f["years"]["5"]["arr"], "plan y5 ARR;", f["base"]["5"]["arr"], "base;", len(f["sources"]), "sources")
