// Regression tests for the confirmed review findings F1-F3. Run: node --test tests/
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Rules = require("../src/rules.js");
const req = { now: "08:30", startTime: "09:30", duration: 30, blocked: false };

test("F1: a booking with a broken time gives SYSTEM_ERROR, not a wrong Available", () => {
  const r = Rules.checkRoom(req, [{ id: "B1", start: "09:00", end: "10:0", title: "Lecture" }]);
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, "SYSTEM_ERROR");
  assert.match(r.message, /^System error: booking data is invalid \(B1\)/);
});

test("F2: missing or wrong booking data never throws", () => {
  for (const data of [null, {}, "x", [null]]) {
    const r = Rules.checkRoom(req, data);
    assert.equal(r.reasonCode, "SYSTEM_ERROR");
  }
  assert.equal(Rules.checkRoom(undefined).reasonCode, "INVALID_START");
});

test("F3: duration accepts only plain whole numbers", () => {
  for (const d of ["1e2", "0x3C", "+60", "60.0", " 6 0 "]) {
    assert.equal(Rules.checkRoom({ ...req, startTime: "10:30", duration: d }).reasonCode, "INVALID_DURATION", d);
  }
  assert.equal(Rules.checkRoom({ ...req, startTime: "10:30", duration: " 60 " }).reasonCode, "AVAILABLE");
});
