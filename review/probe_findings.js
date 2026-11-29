// Reproduces the candidate findings from the agentic review. Run: node review/probe_findings.js
const R = require("../code-based/src/rules.js");
const base = { now: "08:30", startTime: "09:30", duration: 30, blocked: false };
const show = (label, fn) => { try { console.log(label, "->", JSON.stringify(fn())); } catch (e) { console.log(label, "-> THROWS", e.constructor.name + ":", e.message); } };

// F1: a booking with a malformed time is silently ignored
show("F1 booking end '10:0' (should not be Available)", () => R.checkRoom(base, [{ id: "B1", start: "09:00", end: "10:0", title: "Lecture" }]));
// F2: unexpected failure in the data source crashes the check
show("F2 bookings = null", () => R.checkRoom(base, null));
show("F2 bookings = {}", () => R.checkRoom(base, {}));
// F3: duration accepts non-decimal number formats
show("F3 duration '1e2'", () => R.checkRoom({ ...base, startTime: "10:30", duration: "1e2" }));
show("F3 duration '0x3C'", () => R.checkRoom({ ...base, startTime: "10:30", duration: "0x3C" }));
// F4: the reference clock is editable, so the past-start rule can be moved
show("F4 now '00:00', start 08:00", () => R.checkRoom({ ...base, now: "00:00", startTime: "08:00" }));
// F5: booking title with HTML goes into the message string
show("F5 title with <img onerror>", () => R.checkRoom(base, [{ id: "X", start: "09:00", end: "10:00", title: "<img src=x onerror=alert(1)>" }]).message);
