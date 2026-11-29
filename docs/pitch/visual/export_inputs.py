"""Export the workbook inputs, the plan inputs and the Python model's results for the interactive visual.

Writes model_inputs.json (what the visual starts from) and python_reference.json (what its engine must reproduce).
"""
import datetime
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "model"))
import plan_model as pm  # noqa: E402


def jsonable(o):
    if isinstance(o, dict):
        return {str(k): jsonable(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [jsonable(v) for v in o]
    if isinstance(o, (datetime.date, datetime.datetime)):
        return o.isoformat()[:10]
    return o


def main():
    inp = pm.owner_inputs(pm.read_inputs(pm.WORKBOOK))
    terms = pm.cost_terms(inp, fixed=True)
    inputs = {"workbook": jsonable(inp), "cost_terms": terms, "plan": jsonable(pm.PLAN)}
    json.dump(inputs, open(os.path.join(HERE, "model_inputs.json"), "w"), indent=1)
    raw = pm.read_inputs(pm.WORKBOOK)
    plan, base = pm.plan_case(raw, pm.PLAN), pm.base_case(raw)
    ref = {"plan": {"years": jsonable(plan["years"]), "rounds": jsonable(plan["rounds"]),
                    "min_cash_usd": plan["min_cash_usd"], "breakeven_month": plan["breakeven_month"],
                    "cash_by_month_usd": [m["cash"] / 1.3 for m in plan["months"]]},
           "base": {"years": jsonable(base["years"]), "min_cash_usd": base["min_cash_usd"],
                    "breakeven_month": base["breakeven_month"]}}
    json.dump(ref, open(os.path.join(HERE, "python_reference.json"), "w"), indent=1)
    print("wrote model_inputs.json and python_reference.json")


if __name__ == "__main__":
    main()
