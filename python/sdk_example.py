"""Client example: Securities Identifier Validation API (RapidAPI).

Dependency: requests (pip install requests)
Set RAPIDAPI_KEY in the environment. Never commit a real key.
"""

import os
import sys

import requests

HOST = os.environ.get(
    "RAPIDAPI_HOST", "securities-identifier-validation-api.p.rapidapi.com"
)
BASE = f"https://{HOST}"
KEY = os.environ.get("RAPIDAPI_KEY")

if not KEY:
    sys.exit("set RAPIDAPI_KEY to your RapidAPI application key")

session = requests.Session()
session.headers.update({"X-RapidAPI-Key": KEY, "X-RapidAPI-Host": HOST})


def get(path):
    r = session.get(f"{BASE}{path}", timeout=20)
    r.raise_for_status()
    return r.json()


def post(path, payload):
    r = session.post(f"{BASE}{path}", json=payload, timeout=20)
    r.raise_for_status()
    return r.json()


def main():
    rules = get("/v1/types")
    print("rules:", rules["rules_version"], "types:", rules["count"])

    isin = get("/v1/types/isin")
    print("isin length:", isin["length"], "| checksum:", isin["checksum_algorithm"])

    good = post("/v1/identifier/validate", {"identifier": "US0378331005"})
    print("US0378331005 valid:", good["valid"], "| checksum:", good["checksum"])

    bad = post("/v1/identifier/validate", {"identifier": "US0378331004"})
    print("US0378331004 valid:", bad["valid"], "| reason:", bad.get("reason"))

    batch = post(
        "/v1/identifiers/validate",
        {
            "items": [
                {"id": "pos-1", "identifier": "US0378331005"},
                {"id": "pos-2", "identifier": "US0378331004"},
                {"id": "pos-3", "identifier": "529900T8BM49AURSDO55", "type": "lei"},
            ]
        },
    )
    for row in batch["results"]:
        print(row["id"], row["type"], "valid:", row["valid"])
    print("summary:", batch["summary"])

    parsed = post(
        "/v1/identifier/parse",
        {"items": [{"id": "p1", "identifier": "XS1557912587"}]},
    )
    print("parsed prefix:", parsed["results"][0]["parts"]["prefix_kind"])


if __name__ == "__main__":
    main()
