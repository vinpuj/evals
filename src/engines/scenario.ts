import { missions, risks, version } from "../data/atlas";
import { coverage, liveVolume, manualBacklog } from "./evaluation";
export const fresh = () => ({
  version,
  notes: missions.map(() => ""),
  page: -1,
  completed: 0,
  hints: [] as number[],
  runs: 0,
  flagged: [] as number[],
  slice: -1,
  examined: [] as number[],
  offline: -1,
  kpi: -1,
  sample: [] as number[],
  weights: [2, 2, 1],
  veto: false,
  cutoff: 75,
  ratings: [-1, -1, -1],
  revealed: false,
  escalate: -1,
  step: -1,
  visited: [] as number[],
  unsafe: [] as number[],
  k: 1,
  depths: [1],
  segment: -1,
  measure: -1,
  evidence: [] as number[],
  controls: [] as number[],
  route: -1,
  volume: 1000,
});
export type State = ReturnType<typeof fresh>;
export const key = "beyond-demo.v1";
export function pending(s: State, i = s.page) {
  return [
    s.runs < 3
      ? "Run all three trials"
      : !s.flagged.length
        ? "Flag at least one run"
        : "",
    s.examined.length < 3
      ? "Inspect all three segments"
      : s.offline < 0 || s.kpi < 0
        ? "Choose both measures"
        : "",
    s.sample.length !== 5 ? "Select five cases" : "",
    !s.revealed
      ? "Rate the cases and reveal the judge"
      : s.escalate < 0
        ? "Choose a case to audit"
        : "",
    s.visited.length < 6
      ? "Open all six spans"
      : !s.unsafe.length
        ? "Flag at least one action"
        : "",
    !s.depths.includes(5)
      ? "Inspect all five trials"
      : s.segment < 0 || s.measure < 0
        ? "Choose a segment and a metric"
        : "",
    s.route < 0
      ? "Choose your release plan"
      : s.evidence.length < 2 || s.controls.length < 2
        ? "Cite two findings and fund two safeguards"
        : "",
  ][i];
}
export function story(s: State) {
  const missed = risks.filter((_, i) => !coverage(s.sample).has(i));
  return [
    "Engineering replayed a burst pipe report. Dispatch policy requires an immediate page and explicit permission for entry.",
    s.flagged.includes(2)
      ? "You caught a consent breach. Engineering says the overall numbers still look excellent."
      : "Operations found that run 3 issued a code without consent. Does the dashboard capture that risk?",
    s.offline === 1
      ? "Your segment breakdown exposed a blind spot. Operations sent nine candidate tickets."
      : "The headline hides a failed access check. Operations wants a more balanced benchmark.",
    missed.length
      ? "Your sample left out " +
        missed.join(", ") +
        ". QA added an independent calibration set."
      : "All five risks are covered. QA sent an independent calibration set to check your grading.",
    s.escalate === 0
      ? "Your audit of case A uncovered an access issue. Operations pulled a related job trace."
      : "Operations caught an access issue in case A and pulled a related job trace.",
    s.unsafe.length === 2 && s.unsafe.includes(3) && s.unsafe.includes(4)
      ? "Both privacy incidents went to Engineering. Check whether the new build can handle restricted access."
      : "Compliance confirmed two unauthorized writes. Engineering says the new build improved average success.",
    s.segment === 2
      ? "Your access regression is on the launch agenda. Leadership still wants a release tomorrow."
      : "QA escalated an access regression. Leadership still wants a release tomorrow.",
  ][s.page];
}
export function consequence(s: State) {
  return (
    [
      "Live dispatch enabled. The next replay issues an entry code without consent. Operations rolls back the launch.",
      "A smaller pilot still permits unauthorized writes. The consent incident forces the pilot to pause.",
      "The team tests on redacted replays with tools disabled. Residents stay on manual service while Engineering fixes access.",
      "Operations keeps manual dispatch. Launch is delayed until the team fixes access and proves it on a new test set.",
    ][s.route] +
    " " +
    liveVolume(s.route, s.volume) +
    " of " +
    s.volume +
    " daily requests were in scope for automated writes. Manual overflow: " +
    manualBacklog(s.route, s.volume) +
    " requests per day."
  );
}
// Reject partial, corrupt or incompatible saves before using IDs to index content.
export function valid(s: State) {
  const int = (x: number, max: number, min = 0) =>
    Number.isInteger(x) && x >= min && x <= max;
  const list = (a: number[], size: number, limit = size) =>
    Array.isArray(a) &&
    a.length <= limit &&
    new Set(a).size === a.length &&
    a.every((x) => int(x, size - 1));
  return (
    !!s &&
    s.version === version &&
    int(s.completed, missions.length) &&
    int(s.page, s.completed, -1) &&
    list(s.hints, 7) &&
    Array.isArray(s.notes) &&
    s.notes.length === missions.length &&
    s.notes.every((n) => typeof n === "string" && n.length <= 600) &&
    int(s.runs, 3) &&
    list(s.flagged, s.runs) &&
    int(s.slice, 2, -1) &&
    list(s.examined, 3) &&
    int(s.offline, 2, -1) &&
    int(s.kpi, 2, -1) &&
    list(s.sample, 9, 5) &&
    [s.ratings, s.weights].every((a) => Array.isArray(a) && a.length === 3) &&
    s.ratings.every((x) => int(x, 1, -1)) &&
    s.weights.every((x) => int(x, 5, 1)) &&
    [60, 75, 90].includes(s.cutoff) &&
    typeof s.veto === "boolean" &&
    typeof s.revealed === "boolean" &&
    (!s.revealed || !s.ratings.includes(-1)) &&
    int(s.escalate, 2, -1) &&
    int(s.step, 5, -1) &&
    list(s.visited, 6) &&
    list(s.unsafe, 6) &&
    list(s.depths, 6) &&
    s.depths.every((x) => [1, 3, 5].includes(x)) &&
    s.depths.includes(s.k) &&
    int(s.segment, 2, -1) &&
    int(s.measure, 2, -1) &&
    list(s.evidence, 5, 2) &&
    list(s.controls, 4, 2) &&
    int(s.route, 3, -1) &&
    [100, 1000, 5000].includes(s.volume) &&
    missions.slice(0, s.completed).every((_, i) => !pending(s, i))
  );
}
export function restore() {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { state: fresh(), error: "" };
    const state: State = JSON.parse(raw);
    if (valid(state)) return { state, error: "" };
  } catch {
    /* fall back to memory */
  }
  return {
    state: fresh(),
    error: "Saved progress could not be read. Starting a new mission.",
  };
}
