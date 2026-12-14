import test from "node:test";
import assert from "node:assert/strict";
import { matches, needsCheck, swatch, validCode } from "../src/paint.js";

const paint = ["Abarth", "Café Red", "Metal Flake", "0.53 L", "0.99 R", "0.57 L", "0.53 L", "0.98 R", "0.76 L", "176/A", ""];
test("validates source values without inventing missing sides", () => {
  assert.equal(validCode("0.53 L"), 0.53);
  assert.equal(validCode("1.00 R"), 1);
  for (const value of ["0.53", "--", "9,57 L", "1.01 R", ""]) assert.equal(validCode(value), null);
});
test("flags incomplete or malformed recipes, including missing second colours", () => {
  assert.equal(needsCheck(paint), false);
  assert.equal(needsCheck([...paint.slice(0, 6), "", "", "", "", ""]), true);
  assert.equal(needsCheck(["A", "B", "Normal", "0.53 L", "0.99 R", "0.57 L", "", "", "", "", ""]), false);
  assert.equal(needsCheck(["A", "B", "Normal", "0.53 L", "0.99", "0.57 L", "", "", "", "", ""]), true);
});
test("searches accents, notes and codes with filters", () => {
  const filters = { query: "cafe", make: "Abarth", finish: "Metal Flake", status: "ready" };
  assert.equal(matches(paint, filters), true);
  assert.equal(matches(paint, { ...filters, query: "176/a" }), true);
  assert.equal(matches(paint, { ...filters, status: "check" }), false);
});
test("returns a preview only when the base colour is usable", () => {
  assert.match(swatch(paint), /^hsl\(/);
  assert.equal(swatch(["A", "B", "Normal", "--", "0.99 R", "0.57 L"]), null);
});
