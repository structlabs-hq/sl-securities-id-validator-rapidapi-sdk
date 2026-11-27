// Client example: Securities Identifier Validation API (RapidAPI).
// Node 18+ (global fetch). Run: RAPIDAPI_KEY=... node sdk_example.mjs

const HOST =
  process.env.RAPIDAPI_HOST ?? "securities-identifier-validation-api.p.rapidapi.com";
const BASE = `https://${HOST}`;
const KEY = process.env.RAPIDAPI_KEY;

if (!KEY) {
  console.error("set RAPIDAPI_KEY to your RapidAPI application key");
  process.exit(1);
}

const HEADERS = {
  "X-RapidAPI-Key": KEY,
  "X-RapidAPI-Host": HOST,
  "Content-Type": "application/json",
};

async function request(path, init = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...HEADERS, ...(init.headers ?? {}) },
  });
  const body = await res.json();
  if (!res.ok) {
    throw new Error(
      `${res.status} ${body?.error?.code ?? "ERROR"}: ${body?.error?.message ?? ""}`,
    );
  }
  return body;
}

const get = (path) => request(path);
const post = (path, payload) =>
  request(path, { method: "POST", body: JSON.stringify(payload) });

const rules = await get("/v1/types");
console.log("rules:", rules.rules_version, "types:", rules.count);

const isin = await get("/v1/types/isin");
console.log("isin length:", isin.length, "| checksum:", isin.checksum_algorithm);

const good = await post("/v1/identifier/validate", { identifier: "US0378331005" });
console.log("US0378331005 valid:", good.valid, "| checksum:", good.checksum);

const bad = await post("/v1/identifier/validate", { identifier: "US0378331004" });
console.log("US0378331004 valid:", bad.valid, "| reason:", bad.reason);

const batch = await post("/v1/identifiers/validate", {
  items: [
    { id: "pos-1", identifier: "US0378331005" },
    { id: "pos-2", identifier: "US0378331004" },
    { id: "pos-3", identifier: "529900T8BM49AURSDO55", type: "lei" },
  ],
});
for (const row of batch.results) {
  console.log(row.id, row.type, "valid:", row.valid);
}
console.log("summary:", batch.summary);

const parsed = await post("/v1/identifier/parse", {
  items: [{ id: "p1", identifier: "XS1557912587" }],
});
console.log("parsed prefix:", parsed.results[0].parts.prefix_kind);
