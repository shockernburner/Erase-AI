"""Inline engine.js, checks.js, model_inputs.json and python_reference.json into the published visual."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "EraseAI_Investor_Model.html")


def main():
    src = open(os.path.join(HERE, "visual.src.html")).read()
    rd = lambda n: open(os.path.join(HERE, n)).read()  # noqa: E731
    inputs = json.dumps(json.load(open(os.path.join(HERE, "model_inputs.json"))), separators=(",", ":"))
    ref = json.load(open(os.path.join(HERE, "python_reference.json")))
    ref["plan"].pop("cash_by_month_usd", None)
    for part, val in (("/*ENGINE*/", rd("engine.js")), ("/*CHECKS*/", rd("checks.js")), ("/*INPUTS*/", inputs),
                      ("/*REF*/", json.dumps(ref, separators=(",", ":")))):
        assert part in src, part
        src = src.replace(part, val.replace("</script", "<\\/script"))
    open(OUT, "w").write(src)
    print("wrote", OUT, len(src) // 1024, "KB")


if __name__ == "__main__":
    main()
