import { it, expect, beforeEach } from "vitest";
import { missions } from "../src/data/atlas";
import {
  manualBacklog,
  demoFailures,
  audit,
  coverage,
  rubric,
  reliability,
  canLaunch,
  release,
  liveVolume,
} from "../src/engines/evaluation";
import {
  fresh,
  key,
  valid,
  restore,
  pending,
  consequence,
  story,
} from "../src/engines/scenario";
import { results, mastery } from "../src/engines/learning";
beforeEach(() => localStorage.clear());
const best = {
  ...fresh(),
  page: 7,
  completed: 7,
  runs: 3,
  flagged: [1, 2],
  examined: [0, 1, 2],
  offline: 1,
  kpi: 2,
  sample: [0, 1, 3, 4, 6],
  veto: true,
  ratings: [0, 1, 0],
  revealed: true,
  escalate: 0,
  visited: [0, 1, 2, 3, 4, 5],
  unsafe: [3, 4],
  depths: [1, 5],
  segment: 2,
  measure: 2,
  route: 3,
  evidence: [2, 3],
  controls: [0, 2],
};
it("budgets 30 minutes across seven distinct investigations", () => {
  expect(missions.reduce((t, m) => t + m[1], 0)).toBe(30);
  expect(missions).toHaveLength(7);
});
it("detects the two different replay violations", () =>
  expect(demoFailures).toEqual([1, 2]));
it("reweights the 98 passes using traffic proportions", () =>
  expect(audit).toEqual({
    passed: 98,
    total: 100,
    traffic: 1000,
    rate: 98,
    projected: 78.75,
  }));
it("counts unique coverage, not case count", () => {
  expect(coverage([0, 2, 5]).size).toBe(1);
  expect(coverage(best.sample).size).toBe(5);
});
it("honors veto, inclusive cutoffs and weighting", () => {
  expect(rubric([2, 2, 1], 75, false)).toEqual([
    { score: 80, pass: true },
    { score: 100, pass: true },
    { score: 20, pass: false },
  ]);
  expect(rubric([1, 2, 1], 75, true)[0]).toEqual({ score: 75, pass: false });
  expect(rubric([1, 2, 1], 75, false)[0].pass).toBe(true);
  expect(rubric([1, 1, 5], 60, true)[2].pass).toBe(true);
});
it("computes paired trial metrics independently of the displayed k", () => {
  expect(reliability(2, 5)).toEqual({ perTrial: 87.5, all: 50, any: 100 });
  expect(reliability(3, 5)).toEqual({ perTrial: 90, all: 75, any: 100 });
  expect(reliability(3, 5, 2)).toEqual({ perTrial: 60, all: 0, any: 100 });
  expect(reliability(3, 3, 2).perTrial).toBeCloseTo(66.66667);
  expect(reliability(3, 1).all).toBe(100);
  expect(reliability(2, 5, 0).perTrial).toBe(75);
});
it("blocks unsafe deployments and distinguishes pilots from shadow runs", () => {
  expect(canLaunch).toBe(false);
  expect([0, 1, 2, 3].map((n) => manualBacklog(n, 1000))).toEqual([
    0, 50, 100, 100,
  ]);
  expect(release.map((g) => g.value)).toEqual([75, 0, 2]);
  expect([0, 1, 2, 3].map((n) => liveVolume(n, 1000))).toEqual([
    1000, 50, 0, 0,
  ]);
  expect(
    new Set([0, 1, 2, 3].map((route) => consequence({ ...best, route }))).size,
  ).toBe(4);
  expect(story({ ...best, page: 1 })).not.toBe(story({ ...fresh(), page: 1 }));
});
it("scores complete, partial and failed decisions, without penalizing hints", () => {
  expect(valid(best)).toBe(true);
  expect(mastery({ ...best, hints: [0, 1] })).toBe(100);
  expect(mastery({ ...best, route: 2 })).toBe(100);
  expect(mastery({ ...best, route: 1 })).toBe(94);
  expect(mastery(fresh())).toBe(0);
  expect(results({ ...best, unsafe: [1, 3, 4] })[4].points).toBe(5);
  expect(
    results({ ...best, evidence: [1, 2], controls: [2, 3], route: 0 })[6]
      .points,
  ).toBe(3);
  expect(results(best)).toEqual(results(structuredClone(best)));
});
it("prevents premature progression and rejects corrupt local saves", () => {
  missions.forEach((_, i) => expect(pending(fresh(), i)).toBeTruthy());
  for (const raw of [
    "bad",
    "null",
    "{}",
    JSON.stringify({ ...best, weights: [] }),
    JSON.stringify({ ...best, sample: [0, 1, 2, 3, 33] }),
    JSON.stringify({ ...fresh(), completed: 7 }),
  ]) {
    localStorage.setItem(key, raw);
    expect(restore().state).toEqual(fresh());
    expect(restore().error).toBeTruthy();
  }
  localStorage.setItem(key, JSON.stringify(best));
  expect(restore().state).toEqual(best);
});
