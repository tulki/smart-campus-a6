# Smart Campus Room Availability Checker - Assignment #06

AI-Driven Software Engineering (KBTU), Assignment #06: one feature built code-based and low-code, agentic code review, security assessment and comparison.
Tukubayev Kudaibergen, 24B031114. AI assistant: Claude Opus 5.5.

| | Code-based | Low-code |
|-|------------|----------|
| Live demo | https://claude.ai/artifact/3384TJFusFVRG4de5GroJE | https://app.appsmith.com/app/smart-campus-checker-p13-low-code/page1-6b05a3dd177cd4bd6b01e9ba |
| Source | `code-based/` (HTML/JS, no dependencies) | `low-code/` (Appsmith JS object + app export JSON) |
| Tests T1-T8 | 8 / 8 (12 / 12 with regression tests) | 8 / 8 |

- First commit = unchanged starting version from Practice #13; the next commit holds the review fixes F1-F3.
- `code-based/src/rules.js` validation + logic, `ui.js` output, `cases.js` shared T1-T8; `build.js` makes `index.html`.
- `review/probe_findings.js` reproduces the review findings; `review/eslint.config.mjs` is the SAST config.
- `evidence/` - test output before/after, probes, SAST output, Practice #13 time log.
- `report/` - report (PDF and Markdown) and screenshots.

```
cd code-based && node --test tests/*.test.js && node build.js
```

All data is fictional. No login, payment, personal data, database or secrets.
