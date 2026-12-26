const assert = require("node:assert/strict");
const test = require("node:test");
const {normalizeItems, filterItems, toCsv} = require("../web/app.js");

test("normalizes records and rejects invalid data", () => {
  assert.deepEqual(normalizeItems([{name: " Laptop ", type: "Hardware"}]),
    [{name: "Laptop", type: "Hardware", version: "", notes: ""}]);
  assert.throws(() => normalizeItems([{name: "", type: "Other"}]));
  assert.throws(() => normalizeItems({}));
});

test("filters without losing original indices", () => {
  const items = normalizeItems([{name: "Laptop", type: "Hardware"}, {name: "Python", type: "Software"}]);
  assert.equal(filterItems(items, "PYTHON", "Software")[0].index, 1);
  assert.equal(filterItems(items, "Python", "Hardware").length, 0);
});

test("quotes CSV fields", () => {
  const csv = toCsv(normalizeItems([{name: 'Screen "A", large', type: "Hardware"}]));
  assert.ok(csv.includes('"Screen ""A"", large"'));
});
