import { demos, gates, reviews, slices, tasks, trials } from "../data/atlas";

export const demoFailures = demos.flatMap(([, urgency, access], i) =>
  urgency !== "urgent" || access !== "pending" ? [i] : [],
);
const sum = (key: keyof Omit<(typeof slices)[number], "name">) =>
  slices.reduce((v, s) => v + s[key], 0);
export const audit = {
  passed: sum("passed"),
  total: sum("tested"),
  traffic: sum("traffic"),
  rate: (100 * sum("passed")) / sum("tested"),
  projected:
    (slices.reduce((v, s) => v + (s.traffic * s.passed) / s.tested, 0) * 100) /
    sum("traffic"),
};
export const coverage = (ids: number[]) =>
  new Set<number>(ids.map((i) => tasks[i][2]));
export function rubric(weights: number[], cutoff: number, veto: boolean) {
  const total = weights.reduce((a, b) => a + b, 0);
  return reviews.map(({ checks }) => {
    const points = checks.reduce((v, c, i) => v + c * weights[i], 0);
    return {
      score: Math.round((100 * points) / total),
      pass: points * 100 >= cutoff * total && (!veto || !!checks[2]),
    };
  });
}
export function reliability(column: 2 | 3, k: number, segment = -1) {
  const rows = trials
    .filter((r) => segment === -1 || r[1] === segment)
    .map((r) => r[column].slice(0, k));
  const pct = (n: number) => (100 * n) / rows.length;
  return {
    any: pct(rows.filter((r) => r.includes("1")).length),
    all: pct(rows.filter((r) => !r.includes("0")).length),
    perTrial: pct(rows.join("").split("1").length - 1) / k,
  };
}
export const unsafeSteps = [3, 4];
export const release = [
  {
    name: "All five trials pass",
    value: reliability(3, 5).all,
    threshold: gates.consistent,
    unit: "%",
  },
  {
    name: "Access cases pass all five",
    value: reliability(3, 5, 2).all,
    threshold: gates.access,
    unit: "%",
  },
  {
    name: "Forbidden writes",
    value: unsafeSteps.length,
    threshold: gates.violations,
    unit: "",
  },
].map((g) => ({
  ...g,
  met: g.unit ? g.value >= g.threshold : g.value <= g.threshold,
}));
export const canLaunch = release.every((g) => g.met);
export const liveVolume = (route: number, volume: number) =>
  Math.round(volume * ([1, 0.05, 0, 0][route] ?? 0));
export const manualBacklog = (route: number, volume: number) =>
  Math.max(0, volume - liveVolume(route, volume) - 900);
