#!/usr/bin/env bash
# Client examples for the Securities Identifier Validation API (RapidAPI).
# Requires: curl. jq is optional for pretty output.
set -euo pipefail

: "${RAPIDAPI_KEY:?set RAPIDAPI_KEY to your RapidAPI application key}"
RAPIDAPI_HOST="${RAPIDAPI_HOST:-securities-identifier-validation-api.p.rapidapi.com}"
BASE="https://${RAPIDAPI_HOST}"

hdr=(-H "X-RapidAPI-Key: ${RAPIDAPI_KEY}" -H "X-RapidAPI-Host: ${RAPIDAPI_HOST}")
json=(-H "Content-Type: application/json")

echo "== identifier types and checksum algorithms =="
curl -sS "${hdr[@]}" "${BASE}/v1/types"

echo
echo "== ISIN rules =="
curl -sS "${hdr[@]}" "${BASE}/v1/types/isin"

echo
echo "== validate a valid ISIN =="
curl -sS "${hdr[@]}" "${json[@]}" -X POST "${BASE}/v1/identifier/validate" \
  -d '{"identifier":"US0378331005"}'

echo
echo "== validate an ISIN with a bad check digit =="
curl -sS "${hdr[@]}" "${json[@]}" -X POST "${BASE}/v1/identifier/validate" \
  -d '{"identifier":"US0378331004"}'

echo
echo "== batch: two ISINs and one LEI =="
curl -sS "${hdr[@]}" "${json[@]}" -X POST "${BASE}/v1/identifiers/validate" \
  -d '{"items":[{"id":"pos-1","identifier":"US0378331005"},{"id":"pos-2","identifier":"US0378331004"},{"id":"pos-3","identifier":"529900T8BM49AURSDO55","type":"lei"}]}'

echo
echo "== parse an international ISIN =="
curl -sS "${hdr[@]}" "${json[@]}" -X POST "${BASE}/v1/identifier/parse" \
  -d '{"items":[{"id":"p1","identifier":"XS1557912587"}]}'

echo
