# Securities Identifier Validation API — Client SDK & Examples

Client-only examples for the **Securities Identifier Validation API** on RapidAPI.

- Hub page: https://rapidapi.com/MohitTripathi/api/securities-identifier-validation-api
- Host: `securities-identifier-validation-api.p.rapidapi.com`
- Rules version: `secid-2026.1` · **ISIN, CUSIP, SEDOL, FIGI, LEI**

This repository contains request examples only. It does not include the API implementation.

## Authentication

RapidAPI terminates auth and proxies to the origin. Send both headers:

| Header | Value |
|---|---|
| `X-RapidAPI-Key` | your RapidAPI application key |
| `X-RapidAPI-Host` | `securities-identifier-validation-api.p.rapidapi.com` |

```bash
export RAPIDAPI_KEY="YOUR_RAPIDAPI_KEY"   # placeholder, never commit a real key
export RAPIDAPI_HOST="securities-identifier-validation-api.p.rapidapi.com"
```

The origin also requires its gateway secret, but RapidAPI injects that for you. Do not send `X-StructLabs-Secret` from a client.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/v1/identifier/validate` | Validate one identifier, type optional |
| POST | `/v1/identifiers/validate` | Validate 1–100 identifiers |
| POST | `/v1/identifier/parse` | Decompose 1–100 identifiers, no verdict |
| GET | `/v1/types` | Rules, regex, checksum algorithm and examples |
| GET | `/v1/types/{type}` | One type in detail |
| GET | `/health` | Health check |

Validation is **structural and check-digit only**. It does not look up the instrument, issuer or registry status.

## Verified responses (rules secid-2026.1)

`POST /v1/identifier/validate` — valid ISIN:

```json
{"identifier":"US0378331005"}
```

```json
{
  "input": "US0378331005",
  "normalized": "US0378331005",
  "type": "isin",
  "detected": { "auto": true, "candidates": ["isin"] },
  "ambiguous": false,
  "lookup": "not_performed",
  "rules_version": "secid-2026.1",
  "valid": true,
  "format_ok": true,
  "checksum": "passed",
  "checksum_algorithm": "luhn_alnum",
  "detail": {
    "country_prefix": "US",
    "country_known": true,
    "issuer_code": "037833100",
    "check_digit": "5"
  },
  "warnings": []
}
```

`POST /v1/identifier/validate` — bad check digit:

```json
{"identifier":"US0378331004"}
```

```json
{
  "input": "US0378331004",
  "normalized": "US0378331004",
  "type": "isin",
  "detected": { "auto": true, "candidates": ["isin"] },
  "ambiguous": false,
  "lookup": "not_performed",
  "rules_version": "secid-2026.1",
  "valid": false,
  "format_ok": true,
  "checksum": "failed",
  "checksum_algorithm": "luhn_alnum",
  "detail": {
    "country_prefix": "US",
    "country_known": true,
    "issuer_code": "037833100",
    "check_digit": "4"
  },
  "warnings": [],
  "reason": "checksum_failed"
}
```

`POST /v1/identifiers/validate` — two ISINs and one LEI:

```json
{
  "items": [
    {"id": "pos-1", "identifier": "US0378331005"},
    {"id": "pos-2", "identifier": "US0378331004"},
    {"id": "pos-3", "identifier": "529900T8BM49AURSDO55", "type": "lei"}
  ]
}
```

```json
{
  "results": [
    { "id": "pos-1", "type": "isin", "valid": true, "checksum": "passed" },
    {
      "id": "pos-2",
      "type": "isin",
      "valid": false,
      "checksum": "failed",
      "reason": "checksum_failed"
    },
    { "id": "pos-3", "type": "lei", "valid": true, "checksum": "passed" }
  ],
  "summary": {
    "count": 3,
    "valid": 2,
    "invalid": 1,
    "by_type": { "isin": 2, "lei": 1 },
    "by_reason": { "checksum_failed": 1 }
  },
  "meta": { "count": 3, "rules_version": "secid-2026.1" }
}
```

`POST /v1/identifier/parse` — decomposition without a verdict:

```json
{"items":[{"id":"p1","identifier":"XS1557912587"}]}
```

```json
{
  "results": [
    {
      "id": "p1",
      "type": "isin",
      "normalized": "XS1557912587",
      "parts": {
        "prefix": "XS",
        "prefix_kind": "international",
        "issuer_code": "155791258",
        "check_digit": "7"
      }
    }
  ],
  "meta": { "count": 1, "rules_version": "secid-2026.1" }
}
```

`GET /v1/types` returns the five rule sets (trimmed):

```json
{
  "rules_version": "secid-2026.1",
  "count": 5,
  "types": [
    {
      "type": "isin",
      "length": 12,
      "regex": "^[A-Z]{2}[A-Z0-9]{9}[0-9]$",
      "checksum_algorithm": "luhn_alnum",
      "example": "US0378331005"
    },
    {
      "type": "cusip",
      "length": 9,
      "regex": "^[A-Z0-9*@#]{8}[0-9]$",
      "checksum_algorithm": "weighted_mod10_cusip",
      "example": "037833100"
    },
    {
      "type": "sedol",
      "length": 7,
      "regex": "^[0-9BCDFGHJKLMNPQRSTVWXYZ]{6}[0-9]$",
      "checksum_algorithm": "weighted_mod10_sedol",
      "example": "0263494"
    },
    {
      "type": "figi",
      "length": 12,
      "regex": "^[A-Z]{2}[A-Z0-9]{9}[0-9]$",
      "checksum_algorithm": "modified_luhn",
      "example": "BBG000BLNNH6"
    },
    {
      "type": "lei",
      "length": 20,
      "regex": "^[A-Z0-9]{18}[0-9]{2}$",
      "checksum_algorithm": "mod97_10",
      "example": "529900T8BM49AURSDO55"
    }
  ]
}
```

## Type detection

`type` is optional on validate and parse. Auto-detection is safe for ISIN/CUSIP/SEDOL/LEI examples above, but FIGI-shaped values can collide with ISIN-shaped rules: `BBG000BPH459` auto-detects as **ISIN** because `BB` is a known ISIN country prefix. Pass `"type": "figi"` when you already know the identifier family.

## Limits

| Limit | Value |
|---|---|
| Identifiers per batch | 100 |
| Identifier length | 24 characters after normalization |
| Request body | 65,536 bytes |
| Response body | 262,144 bytes |

## Errors

| HTTP | code | When |
|---|---|---|
| 400 | `INVALID_JSON` | body is not valid JSON |
| 400 | `INVALID_REQUEST` | wrong type or missing required field |
| 400 | `EMPTY_BATCH` | no items |
| 400 | `INVALID_IDENTIFIER` | empty or over 24 characters |
| 400 | `UNKNOWN_FIELD` | unknown request field |
| 400 | `UNKNOWN_TYPE` | type not in isin/cusip/sedol/figi/lei |
| 400 | `BATCH_TOO_LARGE` | more than 100 items |
| 403 | `FORBIDDEN` | gateway secret missing or wrong (RapidAPI handles this) |
| 404 | `NOT_FOUND` | unknown path |
| 405 | `METHOD_NOT_ALLOWED` | wrong method for the path |
| 413 | `PAYLOAD_TOO_LARGE` | body over 65,536 bytes |
| 500 | `INTERNAL` | unexpected error |

Errors use `{"error":{"code","message","field?","request_id"}}`.

## Examples

- `curl/examples.sh` — every endpoint with `curl`
- `python/sdk_example.py` — `requests`, no SDK package needed
- `node/sdk_example.mjs` — Node 18+ `fetch`
- `n8n/workflow.json` — importable HTTP Request workflow

## Plans

| Plan | USD/month | Requests | Notes |
|---|---|---|---|
| BASIC | $0 | 200 / month | hard limit, `429` beyond |
| PRO | $9 | 10,000 / month | overage billed per request |
| ULTRA | $29 | 60,000 / month | |
| MEGA | $79 | 250,000 / month | |

One HTTP request is one billable unit at any batch size.

## Licence

Example code: MIT. Identifier rules are published standards; see `/v1/types` for the five algorithms.
