import { test } from "node:test";
import assert from "node:assert/strict";
import { formatSigned, isElNino, monthlyAverage } from "./data.js";

test("El Nino years match the ITD112 bands", () => {
  assert.deepEqual([2015, 2016, 2017, 2019, 2020, 2023, 2024].map(isElNino), [true, true, false, true, false, true, true]);
});

test("monthly average groups by calendar month", () => {
  const rows = [
    { month: 1, rain_mm: 100, tmean_c: 25 },
    { month: 1, rain_mm: 200, tmean_c: 27 },
    { month: 2, rain_mm: 50, tmean_c: 26 },
  ];
  const result = monthlyAverage(rows);
  assert.equal(result.length, 12);
  assert.deepEqual(result[0], { month: "Jan", rain_mm: 150, tmean_c: 26 });
  assert.equal(result[2].rain_mm, null);
});

test("signed numbers show the sign and treat rounding to zero as zero", () => {
  assert.equal(formatSigned(0.123), "+0.12");
  assert.equal(formatSigned(-0.5, 1), "−0.5");
  assert.equal(formatSigned(-0.001), "±0.00");
});
