const test = require("node:test");
const assert = require("node:assert");
const { calculate } = require("../lib/calculator");

const base = {
  nightlyRate: 10000,
  checkIn: "2026-03-01",
  checkOut: "2026-03-03",
  guests: 2,
  extraBed: false,
  season: "mid",
};

test("mid season, 3 nights", () => {
  const result = calculate({
    ...base,
    nightlyRate: 20000,
    checkOut: "2026-03-04",
  });
  assert.deepStrictEqual(result, {
    nights: 3,
    subtotal: 60000,
    discounts: 0,
    fees: 1200,
    total: 61200,
    category: "short_stay",
  });
});

test("high season with extra bed, 2 nights", () => {
  const result = calculate({ ...base, season: "high", extraBed: true });
  assert.strictEqual(result.subtotal, 36000);
  assert.strictEqual(result.total, 36720);
});

test("low season, minimum 1 night", () => {
  const result = calculate({ ...base, season: "low", checkOut: "2026-03-02" });
  assert.strictEqual(result.nights, 1);
  assert.strictEqual(result.total, 8160);
});

test("6 nights: no discount (short_stay)", () => {
  const result = calculate({ ...base, checkOut: "2026-03-07" });
  assert.strictEqual(result.discounts, 0);
  assert.strictEqual(result.total, 61200);
  assert.strictEqual(result.category, "short_stay");
});

test("7 nights: 10% discount (weekly_stay)", () => {
  const result = calculate({ ...base, checkOut: "2026-03-08" });
  assert.strictEqual(result.discounts, 7000);
  assert.strictEqual(result.total, 64400);
  assert.strictEqual(result.category, "weekly_stay");
});

test("nights are counted across a new year", () => {
  const result = calculate({
    ...base,
    checkIn: "2026-12-30",
    checkOut: "2027-01-02",
  });
  assert.strictEqual(result.nights, 3);
});

test("intermediate values are not rounded", () => {
  const result = calculate({
    ...base,
    nightlyRate: 333.33,
    checkOut: "2026-03-02",
  });
  assert.ok(Math.abs(result.fees - 6.6666) < 1e-9);
  assert.ok(Math.abs(result.total - 339.9966) < 1e-9);
});
