# AI-Driven Software Engineering - Assignment #06

**Name:** Tukubayev Kudaibergen  
**ID:** 24B031114  
**Practice lessons:** Tuesdays, 16:00-19:00 (Lesson 11 - 17 November 2026, Lesson 12 - 24 November 2026)  
**Assignment:** #06 - code-based vs low-code, agentic code review and security  
**Chosen application:** Smart Campus Room Availability Checker (one study room, fictional data)  
**AI tool:** Claude (claude.ai), **Model:** Claude Opus 5.5 (claude-opus-5-5)

**Links**

- Source code (public repository): https://github.com/tulki/smart-campus-a6
- Code-based live demo (after review fixes): https://claude.ai/artifact/3384TJFusFVRG4de5GroJE
- Low-code live demo (Appsmith, public): https://app.appsmith.com/app/smart-campus-checker-p13-low-code/page1-6b05a3dd177cd4bd6b01e9ba

# Task #01 - Baseline and requirements

**User, problem, feature and scope.** The user is a student on a university campus who wants to book a quiet study room for a group project or exam preparation. The problem is that today the student has to walk to the room or ask the administrator to know if it is free, and the rules (no past times, at most two hours, blocked rooms) are not written anywhere, so requests are often rejected later. The feature is a room availability checker for one fictional room, Study Room A. The student enters a start time (HH:MM), a duration in minutes and the room status (Open or Blocked). The app compares the request with the existing bookings and the rules and shows one clear decision: Available, Unavailable with the reason (which booking overlaps, or the room is blocked), or an error message that explains what to fix. The check is read-only: it never creates, changes or deletes bookings. Scope: one room, one day, three fictional bookings and a fixed reference clock of 08:30, so every test is repeatable. Out of scope: login, real booking, payments, real student data, several rooms, dates and notifications. The same feature, with identical inputs, outputs and rules, is built twice, as HTML/JavaScript code and in Appsmith (low-code), and the two versions are then tested, reviewed and compared.

**Acceptance criteria**

| ID | Acceptance criterion (observable) |
|----|-----------------------------------|
| AC1 | Start time must be in the future (strictly after the reference current time), otherwise "Validation error" (PAST_START). |
| AC2 | Duration must be a whole number greater than 0 and at most 120 minutes, otherwise "Validation error" (INVALID_DURATION). |
| AC3 | An interval that overlaps an existing booking is "Unavailable" and names the booking; touching endpoints do not overlap. |
| AC4 | A blocked room is "Unavailable" (ROOM_BLOCKED). |
| AC5 | The page shows exactly one clear decision and never changes the existing bookings. |
| AC6 | Invalid input (empty, wrong format, ending after 24:00) gets an understandable "Validation error"; a failure (missing or broken booking data) gets a "System error" message, never a crash or a wrong decision. |

**Inputs, outputs and example data**

| Input | Type | Notes |
|-------|------|-------|
| startTime | text "HH:MM" | 00:00-23:59 |
| duration | whole number of minutes | 1-120 |
| blocked | boolean | Room status Open / Blocked |
| now | text "HH:MM" | reference clock, default 08:30 |
| bookings | fixed fictional list | B1 09:00-10:00 Algorithms lecture, B2 12:00-13:00 Study group, B3 14:00-15:00 Lab session |

| Output | Values |
|--------|--------|
| available | true / false |
| reasonCode | AVAILABLE, OVERLAP, ROOM_BLOCKED, INVALID_DURATION, PAST_START, INVALID_START, INVALID_NOW, ENDS_NEXT_DAY, SYSTEM_ERROR |
| message | text that starts with "Available:", "Unavailable:", "Validation error:" or "System error:" |

Examples (now = 08:30): 10:30 + 60 min, Open - Available; 09:30 + 60 min - Unavailable, overlaps 09:00-10:00; 10:30 + 0 min - Validation error. The full set of expected results is the test table in Task #04.

**Starting version, tools and environment.** The starting version is my Smart Campus checker from Practice #13 (code-based HTML/JS and the Appsmith app). I preserved it unchanged as the first commit of the repository (`c4d0db5`, "Baseline ... (unchanged)"), so every later change is a visible Git diff. Screenshot of the starting version:

![Starting version (Practice #13 code-based app, T1 result)](code_T1.png){width=60%}

| Item | Value |
|------|-------|
| Code-based | HTML/CSS/JavaScript, no frameworks, no npm dependencies; Node.js 22.23 for tests (`node:test`) |
| Low-code | Appsmith Cloud, free plan, one JS object + 7 widgets, no datasource |
| Hosting | claude.ai artifact (code-based), Appsmith Cloud (low-code), GitHub (source) |
| Checks | Node test runner, ESLint 10.1 (SAST rules), Playwright 1.63 + Chrome headless (runtime probes, screenshots) |
| AI | Claude Opus 5.5 in claude.ai, Linux workspace |

# Task #02 - Code-based implementation

Plain HTML/JavaScript in `code-based/`. The three parts are separate files and `build.js` inlines them into one `index.html` for the demo:

- `src/rules.js` - **input validation** (`validateRequest`) and **core logic** (`calculateAvailability`, `checkRoom`), no DOM code. Bookings are `Object.freeze`d.
- `src/ui.js` - **user-facing output** only: reads the form, calls `Rules.checkRoom`, shows the result with `textContent`.
- `src/cases.js` - the shared test inputs T1-T8, used by the Node tests and by the "Run tests" panel on the page.

```js
function checkRoom(req, bookings = BOOKINGS) {
  try {
    const v = validateRequest(req || {});          // AC1, AC2, AC6
    if (!v.ok) return v.result;
    const problem = bookingsProblem(bookings);      // AC6 failure handling (fix F1)
    if (problem) return systemError(problem);
    return calculateAvailability(v.value, bookings); // AC4, AC3, AC5
  } catch {
    return systemError("the check could not be completed."); // fix F2
  }
}
```

**Build and run**

```
git clone https://github.com/tulki/smart-campus-a6 && cd smart-campus-a6/code-based
node --test tests/*.test.js     # 12 tests: T1-T8, AC6 check, F1-F3 regression tests
node build.js                   # makes index.html, open it in any browser
```

Working demonstration: the live demo link above, and the screenshot in Task #04 (the page runs T1-T8 itself with the "Run tests" button).

**AI prompts, edits and my own decisions**

| Step | AI prompt (summary) | What I decided / changed myself |
|------|---------------------|---------------------------------|
| Contract | "Write the shared contract for a one-room checker: inputs, outputs, AC1-AC6, 8 test inputs prepared before coding" | Kept one room with a blocked flag and a fixed clock 08:30 so the tests are repeatable in both tools |
| Code | "Implement it in plain JS, validation and rules separate from the UI, no innerHTML, no dependencies" | Rejected a framework (React) - not needed for one form; asked for frozen booking data for AC5 |
| Tests | "Node tests for T1-T8 plus malformed input" | Same `cases.js` file feeds both the Node tests and the page panel, so the cases cannot drift |
| Review fixes | "Fix only the confirmed findings F1-F3 and add a regression test for each" | Fixed F1-F3, did not change the clock (F4) because it is a planned demo feature |

# Task #03 - Low-code implementation (Appsmith)

Platform: Appsmith Cloud, free plan - no subscription bought. App "Smart Campus Checker P13 (low-code)", deployed and public (link above).

- **Inputs:** `inpNow` (default 08:30), `inpStart`, `inpDuration` (Max characters 5 / 4), `swBlocked` (Switch "Room blocked").
- **Sample data:** `tblBookings` Table with data `{{Rules.bookings}}` - the same three fictional bookings as a constant, no datasource.
- **Rules and expressions:** JS object `Rules` with `check()` (same contract and same order of checks) and `run()`; `btnCheck` onClick `{{Rules.run()}}`.
- **Output:** `txtResult` Text bound to `{{appsmith.store.result.message}}`.
- Export of the whole app: `low-code/appsmith-export.json`; the JS object as text: `low-code/Rules.jsobject.js`.

**Platform restrictions and workarounds**

| Restriction | Workaround |
|-------------|------------|
| The overlap search and six rules in widget expressions alone would be one long unreadable binding | One small JS object with the rules |
| No automated test runner for widgets on the free plan | T1-T8 run by hand in the deployed app, one screenshot per case |
| App-level access control (roles for viewers) needs a paid plan | App is public view-only, data is fictional |
| No diff by default, changes are auto-saved | JSON export committed to Git |

**Incomplete / mocked functionality:** the bookings are a constant (no real booking service), and that is the same in both versions. Nothing is simulated in the test results. The review fixes F1-F3 were made only in the code-based version; the low-code app still has the Practice #13 logic (see F6 in Task #05).

![Low-code - deployed Appsmith app after T1-T7 (T7 result, bookings table unchanged = T8)](low_T8.png){width=80%}

# Task #04 - Common test suite

The eight cases were written in `cases.js` before both implementations (Practice #13) and are identical for both. Reference time 08:30, bookings 09:00-10:00, 12:00-13:00, 14:00-15:00. Code-based observed = deployed page panel and Node run after the review fixes (30 Nov); low-code observed = deployed Appsmith app, one screenshot per case (Practice #13 repository https://github.com/tulki/smart-campus-p13, folder `report/`).

| ID | Case (type) | Input | Expected | Code-based observed | Low-code observed | Pass/Fail |
|------|--------------|----------|---------------|-----------------|-----------------|-------|
| T1 | Normal | 10:30, 60, Open | Available | Available (AVAILABLE) | Available (AVAILABLE) | Pass / Pass |
| T2 | Normal - conflict | 09:30, 60, Open | Unavailable, overlaps 09:00-10:00 | Unavailable (OVERLAP 09:00-10:00) | Unavailable (OVERLAP 09:00-10:00) | Pass / Pass |
| T3 | Normal - blocked | 10:30, 60, Blocked | Unavailable, blocked | Unavailable (ROOM_BLOCKED) | Unavailable (ROOM_BLOCKED) | Pass / Pass |
| T4 | Invalid input, error feedback | 10:30, 0, Open | Validation error | Validation error (INVALID_DURATION) | Validation error (INVALID_DURATION) | Pass / Pass |
| T5 | Boundary (max + 1) | 10:30, 121, Open | Validation error | Validation error (INVALID_DURATION) | Validation error (INVALID_DURATION) | Pass / Pass |
| T6 | Invalid input, error feedback | 08:00, 30, Open | Validation error, start in the past | Validation error (PAST_START) | Validation error (PAST_START) | Pass / Pass |
| T7 | Boundary (touching endpoints, max 120) | 10:00, 120, Open | Available, 10:00-12:00 | Available (AVAILABLE) | Available (AVAILABLE) | Pass / Pass |
| T8 | Repeated operations | T1-T7 run again | Bookings identical before and after | Bookings identical (frozen, JSON equal) | Table shows the same 3 rows | Pass / Pass |
| | **Total** | | | **8 / 8** | **8 / 8** | |

No simulated response is counted as a pass: every result comes from a real run of the deployed app.

![Code-based - "Run tests" panel on the deployed page after the review fixes, 8 / 8](code_tests.png){width=80%}

![Low-code T2 (overlap)](low_T2.png){width=49%} ![Low-code T6 (past start)](low_T6.png){width=49%}

# Task #05 - Agentic code review

**Prompt to the AI reviewer (Claude Opus 5.5, read-only, no automatic changes):**

```
Review the code-based Smart Campus checker (code-based/src/rules.js, ui.js,
build.js, tests/) and the Appsmith JS object (low-code/Rules.jsobject.js).
Do NOT change any file. Look at correctness, security, maintainability,
testing and failure handling. For each finding give the file and line,
the risk, and how to reproduce it. List at least five candidate findings.
```

The AI returned six candidate findings. I checked each one myself with `review/probe_findings.js` (output before the fixes: `evidence/probe_before.txt`, after: `evidence/probe_after.txt`) and with the code.

| ID | Area | Candidate finding (AI) | Classification | Verification evidence | Action |
|------|-----------|----------------------|-----------|----------------------|-------------|
| F1 | Correctness | A booking with a broken time is skipped silently, `rules.js:56` (`parseTime` returns null and the comparison is false) | **Confirmed** | Booking end "10:0", request 09:30-10:00 returned **Available** - wrong decision | **Fixed:** `bookingsProblem()` checks the data, returns SYSTEM_ERROR |
| F2 | Failure handling | `checkRoom` throws if booking data is missing or not a list, `rules.js:67-69`; the form then shows nothing | **Confirmed** | bookings = null - `TypeError: Cannot read properties of null (reading 'find')` | **Fixed:** try/catch in `checkRoom`, UI shows "Could not check" |
| F3 | Validation | Duration accepts non-decimal formats, `rules.js:39` (`Number("1e2")` = 100, `Number("0x3C")` = 60) | **Confirmed** | "0x3C" minutes returned Available 10:30-11:30 | **Fixed:** only plain digits allowed |
| F4 | Security / logic | The reference clock is an input, so a user can move "now" to 00:00 and pass the past-start rule | **Plausible** (by design) | Reproduced (now 00:00, start 08:00 - Available), but the editable clock is a planned demo feature from the contract | Not fixed - residual risk, release condition |
| F5 | Security (XSS) | The booking title is put into the message string, `rules.js:60`, so an HTML title could run script | **Unsupported** | Message string does contain the raw title, but `ui.js` shows it only with `textContent`; runtime probe with `<img onerror>` - no alert, 0 `img` elements in the result | No change |
| F6 | Maintainability | The rules exist twice (rules.js and the Appsmith JS object), so a fix in one does not reach the other; the same `Number(raw)` pattern is at `Rules.jsobject.js:29` | **Plausible / unverified** | Found by reading; I did not re-run the probes inside Appsmith | Not fixed - remaining limitation |

**Fixes and regression tests.** Three meaningful issues were fixed (F1, F2, F3), each with a regression test in `code-based/tests/review_fixes.test.js`. The fix is one commit after the baseline commit, so the diff shows exactly what changed (5 files, +103 / -12 lines, with the new test file). Test run after the fixes: **12 / 12 passed** (`evidence/test_code_after.txt`).

```
F1 booking end '10:0'  before -> available: true,  AVAILABLE
                       after  -> available: false, SYSTEM_ERROR "booking data is invalid (B1)"
F2 bookings = null     before -> THROWS TypeError
                       after  -> SYSTEM_ERROR "booking data is not available"
F3 duration '0x3C'     before -> AVAILABLE 10:30-11:30
                       after  -> INVALID_DURATION
```

# Task #06 - Security assessment

**Threat model**

| Part | Content |
|------|---------|
| Assets | Correct availability decisions; integrity of the booking data; source code and the Appsmith editor; my GitHub, Appsmith and claude.ai accounts; the browser session the AI agent used |
| Trust boundaries | Visitor browser - page (all form input is untrusted); booking data source - rules (data can be broken, F1/F2); my accounts - hosting platforms (claude.ai, Appsmith Cloud, GitHub); AI agent - my browser and repository |
| Attack surfaces | 4 form fields; public demo links; Appsmith share settings and editor; the public repository; web pages and files the AI agent reads while it works |
| Likely misuse | HTML/script in inputs (XSS); malformed data that produces a wrong "Available"; moving the reference clock (F4); editing the app if sharing is set wrong; secrets committed to the repo; prompt injection through content the agent reads |

**Security checklist**

| Check | Code-based | Low-code (Appsmith) | Result |
|-------|------------|---------------------|--------|
| Input handling | strict HH:MM regex, digits-only duration (fix F3), range checks, `maxlength` 5/4 | same rules in `Rules.check()`, Max characters 5/4; F3 not fixed there | OK / limitation |
| Output handling, XSS | only `textContent`, no `innerHTML`; probe below | Text widget shows only built strings; probe below | OK |
| Injection | no database, no queries, no `eval` / `new Function` (ESLint) | no datasource, no queries | OK |
| Permissions | demo page is read-only for viewers; editing only through my account | editor private (only me, Administrator), viewers cannot edit | OK |
| Public sharing | artifact private by default, made public only for the demo | app made public view-only on purpose for the demo | Accepted (fictional data) |
| Secrets | none: no API keys, no backend; grep found no password/token/key | none: export has 0 datasources and no password/token fields | OK |
| Failure handling | broken data gives SYSTEM_ERROR (fixes F1, F2) | data is a constant; not tested | OK / limitation |

**SAST, DAST and SCA**

- **SAST (static analysis)** looks at the source without running it. I ran ESLint 10.1 with security rules (`no-eval`, `no-implied-eval`, `no-new-func`, `no-script-url`) and basic rules on all JS files of both versions, and a grep for dangerous sinks (`innerHTML`, `insertAdjacentHTML`, `eval`, `new Function`, `document.write`, `fetch`). Result: 0 problems, no sinks (`evidence/sast.txt`). The agentic review in Task #05 was a manual SAST pass too.
- **DAST (dynamic analysis)** sends safe test input to the running app. I typed `<img src=x onerror=alert(1)>` into Start time and `<b>1` into Duration of my own pages only. Code-based: the field cut it to 5 characters, the result was "Validation error", no alert, 0 `img` elements in the result. Appsmith: same, plain text "Validation error". I did not scan claude.ai, Appsmith or any other system.
- **SCA (software composition analysis)** checks third-party dependencies for known vulnerabilities. The code-based version has no `package.json` and 0 runtime dependencies (only Node built-ins for tests), so there is nothing to patch. The Appsmith export has 0 custom JS libraries and 0 datasources; the platform itself is Appsmith's responsibility, and I have to re-run T1-T8 after platform updates.

![DAST probe - code-based](code_dast.png){width=45%} ![DAST probe - low-code](low_dast.png){width=53%}

![Appsmith sharing before the demo was made public - only me, Administrator](low_share.png){width=55%}

**Agent tool permissions and prompt-injection exposure**

| Agent capability | Risk | Control I used |
|------------------|------|----------------|
| Controls my Chrome (Practice #13, Appsmith) | acts with my logged-in sessions | I signed in myself, the agent never typed passwords; only the Appsmith and GitHub tabs were used |
| Push to GitHub | could publish wrong or secret files | access only to this one repository; secrets grep before the push; I check the repo after |
| Shell in its own cloud workspace | runs code it writes | isolated container, no access to my computer, network limited |
| Reads web pages, files and data | prompt injection: text in a page or a booking title could contain instructions | the agent treats this content as data; booking titles are fictional and shown only as text; I review every change before it counts |

# Task #07 - Compare the approaches

**Measured time** (timestamps from `evidence/p13/timelog.txt` for the build, session time for the review fixes; both apps were built by me with the AI agent):

| Phase | Code-based | Low-code |
|-------|------------|----------|
| Setup | ~0.5 min (folder, no installs) | ~0.5 min (new app, skip datasource) |
| Implementation | ~1.5 min (rules, UI, tests, build) | ~5 min (JS object, 7 widgets, bindings) |
| Debugging / rework | ~0.5 min in Practice #13 + ~2 min review fixes F1-F3 | ~4.5 min (lost property edits, canvas reflow, 4 widgets re-added) |
| Testing T1-T8 | ~1.2 min (Node run + page panel) | ~1.3 min (manual runs in the deployed app) |
| **Total** | **~5.7 min** | **~11.3 min** |

**Comparison matrix**

| Criterion | Code-based | Low-code | Evidence |
|-----------|------------|----------|----------|
| Test pass count | 8 / 8 (+ 4 extra tests, 12 / 12) | 8 / 8 | Task #04 table, screenshots, `test_code_after.txt` |
| Customization | full control of layout, messages, responsive CSS | widget properties and themes; rules still needed a JS object | Task #03 restrictions |
| Maintainability | rules in one file with automated regression tests; 3 review fixes took ~2 min | logic split between widgets and a JS object; no automated tests; layout rework took ~4.5 min | time table, Task #05 |
| Security controls | own validation, `textContent`, 0 dependencies, failure handling (F1-F2 fixed) | same validation in the JS object; platform hosting and roles; viewer roles need a paid plan; F1-F3 not fixed | Task #06 checklist |
| Portability / versioning | one static HTML file runs anywhere; every change is a Git diff (baseline commit + fix commit) | runs only on Appsmith; auto-save without diffs; 49 KB JSON export | repository history, `appsmith-export.json` |
| Cost | free (static page, free hosting) | free plan for this app; access control and more features are paid | Appsmith Share dialog |

**Selected approach: code-based.** Both versions pass the same 8 tests, but the code version took about half the time, it has automated regression tests, and the review fixes took two minutes with a clear diff. In Appsmith the real rules still had to be written as a script, so low-code saved no work for this feature, and it adds platform lock-in. Low-code would make sense for quick internal forms on top of existing data sources, not for rule-heavy logic like this.

# Task #08 - Final engineering decision

**Confirmed defects and fixes:** F1 (broken booking time gave a wrong "Available"), F2 (missing data crashed the check) and F3 ("1e2" / "0x3C" accepted as durations) - all fixed in the code-based version and covered by regression tests (12 / 12 pass).

**Remaining limitations:** the low-code app still has the old logic (F6), so F1-F3 are not fixed there; bookings are a fictional constant, not a real service; one room and one day only; no automated tests for the Appsmith widgets.

**Residual security risks:** the editable reference clock lets a user bypass the past-start rule (F4); both demos are public links (fictional data only); the low-code version depends on Appsmith's platform security and free-plan limits; prompt injection stays possible whenever an AI agent reads outside content.

**Release decision: Ready with conditions** (code-based version, as a demo checker). Conditions: (1) use it only with fictional data; (2) before real use, replace the editable clock with server time and connect a validated booking service; (3) do not release the low-code version until F1-F3 are fixed there too.

**Reflection on AI use.** I used Claude Opus 5.5 for almost every step: it wrote the code, the tests, the Appsmith logic and the first draft of this report, and in Practice #13 it also built the Appsmith app in my browser. The most useful part was speed on the code-based side: rules, tests and the build took minutes, and the review found real problems I had not noticed, for example that a broken booking time made the room look free. But not everything it said was right. Only three of its six findings were confirmed. The XSS claim about the booking title was wrong when I tested it, because the page uses textContent, and the editable clock is a planned demo feature, not a bug. If I had applied every suggestion, I would have changed working code for nothing. The AI also had problems with the visual editor: lost settings and moved widgets. My rule was simple: a finding counts only if a test or a probe reproduces it, and every result in the tables comes from a real run. AI saves a lot of time, but checking it is still my job.

**Next improvement I would prioritize:** replace the editable reference clock with the server time and load bookings from one validated source, then run the same 12 tests in GitHub Actions on every change. This closes F4, the main residual risk.

# AI-use record

**AI assistant used:** Claude (claude.ai), model Claude Opus 5.5.

| Date | Tool | Prompt summary | Output used | Problems found | Changes made | Verification |
|---------|--------|------------------|------------|--------------|--------------|--------------|
| 24 Nov 2026 | Opus 5.5 | Shared contract, 8 test cases, code-based checker, Appsmith JS object, build the Appsmith app in my browser | Contract, rules.js, ui.js, tests, Appsmith app | Appsmith property edits lost, widgets moved by reflow; wrong `node --test` argument | Re-added 4 widgets; fixed the test command | 8 / 8 in both deployed apps, screenshots |
| 30 Nov 2026 | Opus 5.5 | Read-only agentic code review (prompt in Task #05) | 6 candidate findings | F5 (XSS) was wrong, F4 is by design | Fixed F1-F3, added 3 regression tests | probe_before / probe_after, 12 / 12 tests, Git diff |
| 30 Nov 2026 | Opus 5.5 | Threat model, SAST/DAST/SCA checks, comparison and report draft | Checklist, ESLint config, probes, report text | none in the checks; report wording edited | Kept only measured numbers in the matrix | `evidence/sast.txt`, DAST screenshots, timelog |
