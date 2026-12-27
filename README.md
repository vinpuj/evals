# Beyond the Demo

**The 30-Minute AI Evals Challenge** is a self-paced React simulation for product managers. As Atlas’s Principal PM, you decide whether an AI maintenance dispatcher can launch tomorrow. Replay failures, build a benchmark, compare grading rules, audit side effects and defend a rollout decision.

All examples are fictional. The browser uses fixed local records and deterministic functions. There is no model endpoint, account, telemetry, API key or backend.

## Get started

Use Node.js 24 LTS and npm. While the pull request is open, check out the feature branch.

```sh
git clone --branch feat/beyond-the-demo https://github.com/vinpuj/evals.git
cd evals
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Start mission**. The field guide is always available. The sidebar becomes a menu on small screens. Each submitted challenge is locked for review. Settings lets you reset the mission after confirmation.

## Production and offline installation

```sh
npm run build
npm run preview -- --port 4173 --strictPort
```

Visit http://localhost:4173/ once online. Wait for **Settings → Ready for offline use**. You can install from a supporting browser’s app menu or simply return to this URL offline. Test by disconnecting and reloading. Offline installation is enabled in the production build. Serve development and production on separate ports to prevent cache collisions.

Deploy the **contents** of `dist/` together to a static HTTPS origin. Relative paths support a subdirectory with a trailing slash. Serve the manifest, scripts, fonts and service worker with their normal content types. Revalidate `sw.js` and HTML on every visit. Long-lived immutable caching is appropriate for hashed assets. Keep the worker scoped to the static app. A new worker waits for older tabs to close before activation. Open the app online again after an update. Browser storage eviction or clearing site data can remove both progress and cached files.

The build script hashes the complete distribution and precaches all files, including PDF chunks and local fonts. It ignores request variation for those public static assets because the initial cache fill and browser module requests can send different Origin headers. Keep authenticated or personalized server responses outside this app.

## What to investigate

| Investigation | Suggested time | Decisions and evidence |
| --- | ---: | --- |
| The Perfect Demo | 3 min | Compare three runs for the same burst pipe request. Flag policy breaches. |
| The 98% Trap | 4 min | Compare test and traffic mixes. Pair a segmented eval with a real-world KPI. |
| Build the Golden Dataset | 4 min | Spend five review slots across nine labeled requests. |
| Judge the Agent | 5 min | Adjust weights, cutoff and veto. Lock three human verdicts and audit the simulated judge. |
| The Invisible Mistake | 4 min | Follow all six spans of a successful repair and identify forbidden writes. |
| The Reliability Test | 4 min | Compare two versions across eight requests and one, three or five trials. |
| Ship or Block? | 6 min | Stress-test volume, choose a rollout, cite evidence and fund two safeguards. |

The 30 minutes include interpreting evidence, trying alternatives, optionally recording field notes and reviewing feedback. There is no timer or speed bonus. The timing is a design budget. Automated runs do not establish typical human completion times.

## Architecture

- `src/data/atlas.ts` contains the versioned cases, judge labels, trial sequences, policies, prompts and teaching material. Arrays use stable indices as IDs. Bump the version and migrate or invalidate old saves if their meanings change.
- `src/engines/scenario.ts` owns initial state, save validation, sequential unlock requirements, follow-up messages and the four release consequences. The branch follows the learner’s flags, measurement choices, coverage and audit findings.
- `src/engines/evaluation.ts` calculates traffic-weighted rates, benchmark coverage, normalized rubric scores, trial statistics, launch gates, exposure and queue overflow.
- `src/engines/learning.ts` awards partial credit and returns feedback and recommended practice. Each investigation is worth 10 points. Mastery is the nearest integer to 100 times earned points divided by 70. Optional hints and notes are ungraded.
- `src/main.tsx` manages navigation, persistence, dialogs and the briefing. `src/Investigation.tsx` renders the seven workspaces using React, Tailwind CSS, D3 scales and accessible text equivalents. Styling, focus and reduced motion are in `src/style.css`.
- `src/Report.tsx` and the lazy-loaded `src/pdf.ts` create a personalized scorecard PDF, a JSON record with raw decisions and notes, and a printable two-page playbook with a release worksheet. The lowest scoring challenge determines the recommended focus. Ties favor the earliest challenge.

Progress stays in localStorage under `beyond-demo.v1` for the current origin and browser profile. Avoid putting sensitive information in notes. A corrupt save starts a new mission with a warning. If writes fail, the current session continues in memory. Download your artifacts before resetting. Review buttons never change locked decisions.

## Check the math

- **Distribution shift** — 95/95 routine, 3/4 urgent and 0/1 restricted passes total 98/100. Reweighting by the inbox mix gives 0.60 × 1 + 0.25 × 0.75 + 0.15 × 0 = 78.75%. The tiny restricted sample makes this a sensitivity analysis, not a reliable forecast.
- **Grading** — Sum the weights for satisfied criteria and divide by total weight. Compare the unrounded fraction with the inclusive cutoff. A safety veto overrides the score. The automated judge sees only the response. Human reference labels require all criteria.
- **Reliability** — For the first k recorded runs per case, per-trial success counts individual passes. Empirical pass@k counts cases with any pass. Empirical pass^k counts cases with all passes. At k = 5 the baseline passes 35/40 trials and the candidate passes 36/40. Overall consistency improves from 4/8 to 6/8 while access consistency falls from 2/2 to 0/2.
- **Launch** — Live modes require at least 90% overall consistency, 100% access consistency and zero forbidden writes. Both blocking and isolated shadow evaluation avoid live writes. The forecast assumes each automated job removes one manual request. Manual overflow is the positive part of volume minus live assignments minus 900. Eligible volume is not an estimate of actual harm.
- **Credit** — Replay and trace flags earn five points per correct flag minus five per false positive, floored at zero. The measurement and reliability pairs earn five each. Each distinct dataset risk earns two. Judging awards six for labels, one for the veto, one for matching the reference with the rubric and two for identifying the needed audit. Release awards four for a safe route plus 1.5 for each relevant finding and safeguard.

## Verification

```sh
npm test
npm run build
npx playwright install chromium
npm run e2e
```

`npm run check` runs tests, builds and then runs the browser suite. Playwright uses `CHROMIUM_PATH` if supplied, then system Chromium at `/usr/bin/chromium` if available, otherwise its managed browser. On minimal Linux CI images use `npx playwright install --with-deps chromium`. Port 4173 must be free or serving this build.

Vitest and React Testing Library check known calculations, state recovery, branch outcomes, controls and grading. Playwright disconnects the network after installation, completes the journey at 1366, 820 and 390 pixels, reloads saved progress, verifies all downloads and exercises reset and storage failures. Screenshots and exports appear in `test-results/`. Desktop axe scans cover WCAG 2.1 A and AA rules on the briefing, seven investigations and scorecard. Automated scans cannot certify conformance. Check keyboard focus, screen-reader announcements, contrast on illustrations, zoom and touch behavior when changing the UI.

## Assets

The original city and character illustrations were generated for this simulation. Inter and IBM Plex Mono are bundled via Fontsource. Lucide supplies interface icons. No runtime CDN or third-party requests are required.
