// Run with npm run test:stock on Node 22.6 or newer. No credentials needed.
import test from "node:test";
import assert from "node:assert/strict";
import { engineLabel } from "../lib/engine-label.ts";
import { stockIdentity } from "../lib/stock-title.ts";
import { exampleSummary } from "../lib/finance-example.ts";
import { liveAdvertPath } from "../lib/live-stock.ts";

test("capacity and cylinder count do not imply a layout", () => {
  assert.equal(engineLabel(2981, 6), "3.0L · 6 cylinders");
  assert.equal(engineLabel(1988, 4), "2.0L · 4 cylinders");
  assert.equal(engineLabel(1950, 4), "2.0L · 4 cylinders");
  assert.equal(engineLabel(5204, null), "5.2L");
  assert.equal(engineLabel(undefined, 8), "8 cylinders");
  assert.equal(engineLabel(0, 0), "");
});

test("preserve explicit names, numeric badges and genuine V badges", () => {
  const model = (manufacturer, model, derivative) =>
    stockIdentity({ manufacturer, model, derivative }).modelName;
  assert.equal(model("Aston Martin", "DB11", "AMR V12"), "DB11 AMR V12");
  assert.equal(
    model("BMW", "2 Series", "220i M Sport"),
    "2 Series 220i M Sport",
  );
  assert.equal(model("BMW", "1 Series", "128ti"), "1 Series 128ti");
  assert.equal(
    model("Mercedes-Benz", "CLA", "220 AMG Line Night Edition D A"),
    "CLA 220 AMG Line Night Edition",
  );
  assert.equal(model("Jaguar", "F-PACE", "HSE D MHEV AWD"), "F-PACE HSE");
  assert.equal(model("Other", "Sport", "SE AWD"), "Sport SE AWD");
});

test("Porsche generations need consistent source data", () => {
  const car = {
    manufacturer: "Porsche",
    year: 2017,
    model: "911",
    trim: "991 4S",
    derivative: "Targa 4s",
  };
  assert.equal(stockIdentity(car).name, "2017 Porsche 911 (991) Targa 4S");
  assert.equal(stockIdentity({ ...car, trim: "" }).generation, undefined);
  assert.equal(
    stockIdentity({ ...car, trim: "992", derivative: "991 Targa 4S" })
      .generation,
    undefined,
  );
  assert.equal(
    stockIdentity({ ...car, model: "Cayman GT4" }).modelName,
    "Cayman GT4",
  );
});

test("eligibility rejects sold, withdrawn, unknown and malformed adverts", () => {
  for (const status of [
    "sold",
    "withdrawn",
    "unpublished",
    "unknown",
    "",
    undefined,
  ]) {
    assert.equal(liveAdvertPath("abc", status), undefined);
  }
  assert.equal(liveAdvertPath("abc", "In_Stock"), "/inventory/abc");
  assert.equal(liveAdvertPath("../abc", "active"), undefined);
});

test("APR is labelled once and lender precision is retained", () => {
  const detail = {
    key: "Apr",
    label: "Representative APR",
    value: "8.80% APR",
  };
  assert.equal(
    exampleSummary({ apr: 8.8, details: [detail] }),
    "Representative APR 8.80%",
  );
  assert.equal(detail.value, "8.80% APR");
  assert.equal(exampleSummary({ apr: 8.8, details: [] }), "APR 8.8%");
  assert.equal(
    exampleSummary({ apr: 0, details: [{ ...detail, value: "" }] }),
    "Representative APR 0%",
  );
  assert.equal(exampleSummary({ apr: null, details: [] }), "");
});
