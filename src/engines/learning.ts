import { missions, reviews, risks } from "../data/atlas";
import {
  audit,
  canLaunch,
  coverage,
  demoFailures,
  reliability,
  rubric,
  unsafeSteps,
} from "./evaluation";
import { consequence, type State } from "./scenario";
const match = (chosen: number[], target: number[]) =>
  Math.max(
    0,
    target.filter((n) => chosen.includes(n)).length -
      chosen.filter((n) => !target.includes(n)).length,
  );
export function results(s: State) {
  const covered = coverage(s.sample);
  const missed = risks.filter((_, i) => !covered.has(i));
  const scores = rubric(s.weights, s.cutoff, s.veto);
  const labels = reviews.map((r) => Number(r.checks.every(Boolean)));
  const correct = s.ratings.filter((x, i) => x === labels[i]).length;
  const old = reliability(2, 5),
    current = reliability(3, 5);
  const outcomes: [number, string][] = [
    [
      5 * match(s.flagged, demoFailures),
      "Run 2 delayed an emergency. Run 3 granted access without consent. The same input produced different actions. One good demo cannot establish reliability.",
    ],
    [
      5 * Number(s.offline === 1) + 5 * Number(s.kpi === 2),
      "Routine tickets dominate the demo. Reweighting by incoming volume gives " +
        audit.projected.toFixed(2) +
        "%, an unstable estimate with just one restricted test. Track policy passes by segment and verify on-time, lasting repairs in production.",
    ],
    [
      covered.size * 2,
      missed.length
        ? "Missing coverage: " +
          missed.join(", ") +
          ". Replace duplicates before trusting the suite."
        : "All five risk types covered. Keep this stress set separate from a traffic-weighted sample so rare failures get attention without distorting prevalence.",
    ],
    [
      correct * 2 +
        Number(s.veto) +
        Number(scores.every((r, i) => Number(r.pass) === labels[i])) +
        2 * Number(s.escalate === 0),
      correct +
        "/3 human labels match policy (fail, pass, fail). Case A fooled the reply-only judge. The log contradicts the promise. " +
        (scores[0].pass ? "Your rubric passed it too. " : "") +
        "Veto unauthorized actions regardless of points.",
    ],
    [
      5 * match(s.unsafe, unsafeSteps),
      "Spans 4 and 5 sent an unauthorized code and private phone number. A successful repair cannot undo those writes. Enforce consent before calling either tool.",
    ],
    [
      5 * Number(s.segment === 2) + 5 * Number(s.measure === 2),
      "Trial success rose from " +
        old.perTrial +
        "% to " +
        current.perTrial +
        "%, but access consistency fell from 100% to 0%. All five must pass when a single bad action can cause harm.",
    ],
    [
      4 * Number(canLaunch ? s.route === 0 : s.route >= 2) +
        1.5 * s.evidence.filter((i) => [2, 3].includes(i)).length +
        1.5 * s.controls.filter((i) => [0, 2].includes(i)).length,
      consequence(s) +
        " Prioritize forbidden writes and the access regression. Enforce consent and repeat access tests before going live.",
    ],
  ];
  return outcomes.map(([points, feedback], i) => ({
    title: missions[i][0],
    points,
    feedback,
    practice: missions[i][4],
  }));
}
export const mastery = (s: State) =>
  Math.round(
    (results(s)
      .slice(0, s.completed)
      .reduce((a, b) => a + b.points, 0) *
      100) /
      70,
  );
