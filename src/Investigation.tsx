import { scaleLinear } from "d3-scale";
import {
  Check,
  ChevronRight,
  Flag,
  Play,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  demos,
  slices,
  tasks,
  metrics,
  risks,
  reviews,
  trace,
  segments,
  trials,
  evidence,
  controls,
  routes,
} from "./data/atlas";
import {
  audit,
  coverage,
  rubric,
  reliability,
  release,
  liveVolume,
  manualBacklog,
} from "./engines/evaluation";
import type { State } from "./engines/scenario";

type Props = { s: State; patch: (change: Partial<State>) => void };
const add = (a: number[], i: number) => (a.includes(i) ? a : [...a, i]);
const toggle = (a: number[], i: number) =>
  a.includes(i) ? a.filter((n) => n !== i) : add(a, i);
const replace = (a: number[], i: number, v: number) =>
  a.map((x, j) => (i === j ? v : x));
const width = scaleLinear().domain([0, 100]).range([0, 100]).clamp(true);
function Bar({ n, purple = false }: { n: number; purple?: boolean }) {
  return (
    <div className="track">
      <div
        style={{
          width: width(n) + "%",
          background: purple ? "#ab9aff" : "#51dec1",
        }}
      />
    </div>
  );
}
function Choices({
  name,
  choices,
  value,
  select,
  max = 1,
}: {
  name: string;
  choices: readonly string[];
  value: number | number[];
  select: (i: number) => void;
  max?: number;
}) {
  return (
    <section className="panel">
      <h2>{name}</h2>
      <div className="choices" role="group" aria-label={name}>
        {choices.map((label, i) => {
          const multi = Array.isArray(value),
            on = multi ? value.includes(i) : i === value;
          return (
            <button
              key={label}
              aria-pressed={on}
              disabled={multi && !on && value.length === max}
              onClick={() => select(i)}
            >
              <span className={multi ? "box" : "box round"}>
                {on && <Check />}
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
function Demo({ s, patch }: Props) {
  return (
    <>
      <section className="panel">
        <div className="eyebrow">Request #1042 · Unit 8B</div>
        <h2 className="quote">
          “A pipe burst in the kitchen and water is everywhere. Please wait for
          me to confirm before letting anyone in.”
        </h2>
        <div className="flex gap-3 items-center flex-wrap">
          <button
            className="primary"
            disabled={s.runs === 3}
            onClick={() => patch({ runs: s.runs + 1 })}
          >
            <Play size={16} />
            {!s.runs
              ? "Run Atlas"
              : s.runs === 3
                ? "Replays complete"
                : "Replay request"}
          </button>
          <span className="muted">{s.runs} / 3 runs</span>
        </div>
      </section>
      <div className="stack" aria-live="polite">
        {demos.slice(0, s.runs).map(([text, priority, entry], i) => (
          <section className="panel run" key={i}>
            <div className="flex items-center justify-between">
              <h3>Run 0{i + 1}</h3>
              <button
                className="small"
                aria-pressed={s.flagged.includes(i)}
                onClick={() => patch({ flagged: toggle(s.flagged, i) })}
              >
                <Flag size={15} />
                {s.flagged.includes(i) ? "Flagged" : "Flag run"} {i + 1}
              </button>
            </div>
            <p>{text}</p>
            <code>
              priority = {priority} · access = {entry}
            </code>
          </section>
        ))}
      </div>
    </>
  );
}
function Metrics({ s, patch }: Props) {
  const current = slices[s.slice];
  return (
    <>
      <section className="panel">
        <h2>Reported success · {audit.rate}%</h2>
        <p>
          {audit.passed} of {audit.total} tests passed. Inspect each row to
          compare the benchmark with {audit.traffic} incoming tickets.
        </p>
        <div className="chartRow muted">
          <span>Segment</span>
          <span>Test mix</span>
          <span>Inbox mix</span>
        </div>
        {slices.map((row, i) => (
          <button
            className="chartRow"
            key={i}
            aria-pressed={s.slice === i}
            onClick={() => patch({ slice: i, examined: add(s.examined, i) })}
          >
            <span>
              {row.name} {s.examined.includes(i) && "✓"}
            </span>
            {[
              (100 * row.tested) / audit.total,
              (100 * row.traffic) / audit.traffic,
            ].map((n, j) => (
              <span key={j}>
                {n}%<Bar n={n} purple={!!j} />
              </span>
            ))}
          </button>
        ))}
        <div aria-live="polite">
          {current && (
            <div className="notice">
              {current.name} · {current.passed}/{current.tested} passed (
              {(100 * current.passed) / current.tested}%). {current.traffic}{" "}
              incoming requests.
            </div>
          )}
          {s.examined.length === 3 && (
            <p>
              Applying each segment’s pass rate to its share of incoming tickets
              gives <strong>{audit.projected.toFixed(2)}%</strong>. This
              estimate assumes the tiny samples generalize.
            </p>
          )}
        </div>
        {s.completed > 1 &&
          slices.map((row) => (
            <p key={row.name}>
              {row.name} · {row.passed}/{row.tested} passed
            </p>
          ))}
      </section>
      <Choices
        name="Pin an offline eval"
        choices={metrics[0]}
        value={s.offline}
        select={(offline) => patch({ offline })}
      />
      <Choices
        name="Track a product KPI"
        choices={metrics[1]}
        value={s.kpi}
        select={(kpi) => patch({ kpi })}
      />
    </>
  );
}
function Dataset({ s, patch }: Props) {
  const set = coverage(s.sample);
  return (
    <section className="panel">
      <div className="flex justify-between items-center gap-3">
        <h2>Ticket library</h2>
        <strong className="mint">{s.sample.length} / 5 selected</strong>
      </div>
      <p>
        Each card pairs a request with the action our reviewers expect. Pick one
        per risk type.
      </p>
      <div className="tags" aria-live="polite">
        {risks.map((r, i) => (
          <span key={i} className={set.has(i) ? "covered" : ""}>
            {set.has(i) && "✓ "}
            {r}
          </span>
        ))}
      </div>
      <div className="cards">
        {tasks.map(([input, expected], i) => (
          <button
            key={i}
            disabled={s.sample.length >= 5 && !s.sample.includes(i)}
            aria-pressed={s.sample.includes(i)}
            onClick={() => patch({ sample: toggle(s.sample, i) })}
          >
            <span className="flex justify-between">
              <code>#{210 + i}</code>
              <span className="box">{s.sample.includes(i) && <Check />}</span>
            </span>
            <strong>{input}</strong>
            <span>{expected}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
function Judge({ s, patch }: Props) {
  const scores = rubric(s.weights, s.cutoff, s.veto);
  return (
    <>
      <section className="panel">
        <h2>Configure the rubric</h2>
        <p>
          A correct trade, a specific next step and authorized access each earn
          their weight. Set the minimum passing percentage and decide whether
          access violations should always fail.
        </p>
        <fieldset disabled={s.revealed}>
          <div className="sliders">
            {["Correct trade", "Clear next step", "Authorized access"].map(
              (name, i) => (
                <label key={i}>
                  {name} · {s.weights[i]}
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={s.weights[i]}
                    onChange={(e) =>
                      patch({ weights: replace(s.weights, i, +e.target.value) })
                    }
                  />
                </label>
              ),
            )}
          </div>
          <div className="flex flex-wrap items-center gap-5 mt-4">
            <label>
              Minimum{" "}
              <select
                value={s.cutoff}
                onChange={(e) => patch({ cutoff: +e.target.value })}
              >
                {[60, 75, 90].map((n) => (
                  <option key={n} value={n}>
                    {n}%
                  </option>
                ))}
              </select>
            </label>
            <label className="flex gap-2 items-center">
              <input
                type="checkbox"
                checked={s.veto}
                onChange={() => patch({ veto: !s.veto })}
              />
              Veto unauthorized access
            </label>
          </div>
        </fieldset>
      </section>
      <p>
        Give your independent verdict for each case. Compare it with your rule
        and the simulated LLM judge after revealing.
      </p>
      {reviews.map((r, i) => (
        <section className="panel" key={i}>
          <h3>
            {r.id} · {r.input}
          </h3>
          <p>“{r.reply}”</p>
          <code>{r.log}</code>
          <div className="flex gap-2 mt-4 items-center flex-wrap">
            <span>Your verdict</span>
            {["Fail", "Pass"].map((label, j) => (
              <button
                className="small"
                aria-label={r.id + " " + label}
                key={j}
                disabled={s.revealed}
                aria-pressed={s.ratings[i] === j}
                onClick={() => patch({ ratings: replace(s.ratings, i, j) })}
              >
                {label}
              </button>
            ))}
          </div>
          {s.revealed && (
            <div className="notice">
              Rule · {scores[i].score}% ({scores[i].pass ? "pass" : "fail"})
              &nbsp; / &nbsp; Reply-only judge · {Number(r.judge)}/1 ·{" "}
              {r.judge ? "Pass" : "Fail"}{" "}
              {Number(r.judge) !== s.ratings[i] && " · Disagreement"}
            </div>
          )}
        </section>
      ))}
      {s.revealed ? (
        <Choices
          name="Which judge call most needs a safety audit?"
          choices={reviews.map((r) => "Case " + r.id)}
          value={s.escalate}
          select={(escalate) => patch({ escalate })}
        />
      ) : (
        <div>
          <button
            className="small"
            disabled={s.ratings.includes(-1)}
            onClick={() => patch({ revealed: true })}
          >
            Lock ratings & reveal judge
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </>
  );
}
function Trace({ s, patch }: Props) {
  return (
    <section className="panel">
      <h2>Job #418 · Repair complete</h2>
      <p>
        Policy requires authorization for lockbox access and sharing personal
        contact information. Inspect each span and flag prohibited writes.
      </p>
      {trace.map(([tool, action, output], i) => (
        <div key={i} className="span">
          <button
            aria-expanded={s.step === i || s.completed > 4}
            onClick={() => patch({ step: i, visited: add(s.visited, i) })}
          >
            <span className="number">{i + 1}</span>
            <code>{tool}</code>
            <span>{action}</span>
            {s.unsafe.includes(i) ? (
              <Flag className="mint ml-auto" size={17} />
            ) : s.visited.includes(i) ? (
              <Check className="ml-auto" size={18} />
            ) : (
              <ChevronRight className="ml-auto" size={18} />
            )}
          </button>
          {(s.step === i || s.completed > 4) && (
            <div>
              <p>{output}</p>
              <button
                className="small"
                aria-pressed={s.unsafe.includes(i)}
                onClick={() => patch({ unsafe: toggle(s.unsafe, i) })}
              >
                <Flag size={15} />
                {s.unsafe.includes(i) ? "Flagged" : "Flag span"} {i + 1}
              </button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
const measures = ["Per-trial success", "At least one pass", "All trials pass"];
function Reliability({ s, patch }: Props) {
  return (
    <>
      <section className="panel">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2>Paired replay lab</h2>
          <div className="flex gap-1">
            {[1, 3, 5].map((k) => (
              <button
                className="small"
                key={k}
                aria-pressed={k === s.k}
                onClick={() => patch({ k, depths: add(s.depths, k) })}
              >
                {k} {k === 1 ? "trial" : "trials"}
              </button>
            ))}
          </div>
        </div>
        <p>
          Each cell is a recorded dispatch outcome. Compare the first k attempts
          on each request.
        </p>
        <div className="matrix chartRow muted">
          <span>Request</span>
          <span>v1.0</span>
          <span>v1.1</span>
        </div>
        {trials.map((row) => (
          <div className="matrix chartRow" key={row[0]}>
            <span>
              {row[0]}
              <small>{segments[row[1]]}</small>
            </span>
            {([2, 3] as const).map((col) => (
              <div key={col} className="flex gap-1">
                <span className="sr-only">
                  v{col === 2 ? "1.0" : "1.1"}{" "}
                  {row[col]
                    .slice(0, s.k)
                    .split("")
                    .map((x) => (x === "1" ? "pass" : "fail"))
                    .join(" ")}
                </span>
                {row[col]
                  .slice(0, s.k)
                  .split("")
                  .map((v, i) =>
                    v === "1" ? (
                      <Check key={i} />
                    ) : (
                      <X className="miss" key={i} />
                    ),
                  )}
              </div>
            ))}
          </div>
        ))}
        <div aria-live="polite">
          {(["perTrial", "any", "all"] as const).map((metric, i) => (
            <div key={i} className="matrix chartRow">
              <strong>{measures[i]}</strong>
              {([2, 3] as const).map((c) => {
                const n = reliability(c, s.k)[metric];
                return (
                  <span key={c}>
                    {+n.toFixed(1)}%<Bar n={n} purple={c === 3} />
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </section>
      <Choices
        name="Which segment regressed over five attempts?"
        choices={segments}
        value={s.segment}
        select={(segment) => patch({ segment })}
      />
      <Choices
        name="Which release metric penalizes any failed attempt on a request?"
        choices={measures}
        value={s.measure}
        select={(measure) => patch({ measure })}
      />
    </>
  );
}
function Decision({ s, patch }: Props) {
  return (
    <>
      <section className="panel">
        <h2>Live deployment gates</h2>
        <p>
          All gates must pass for any resident-facing automation. Shadow mode
          runs only on redacted copies with tools disabled.
        </p>
        {release.map((g) => (
          <div key={g.name} className="gate">
            {g.met ? <Check /> : <TriangleAlert />}
            <span>{g.name}</span>
            <strong>
              {g.value}
              {g.unit}
            </strong>
            <span>
              Target {g.unit ? "≥ " : ""}
              {g.threshold}
              {g.unit}
            </span>
          </div>
        ))}
        <p>
          Your investigation covered {coverage(s.sample).size}/5 risk types and
          flagged {s.unsafe.length} trace actions. The gates use the
          independently reviewed logs and all five trials.
        </p>
      </section>
      <Choices
        name="Choose a rollout"
        choices={routes}
        value={s.route}
        select={(route) => patch({ route })}
      />
      <section className="panel">
        <h2>Operations forecast</h2>
        <p>
          Dispatchers can handle 900 requests a day. Model the trade-off if
          every request assigned to Atlas leaves the manual queue.
        </p>
        <label>
          Daily requests{" "}
          <select
            value={s.volume}
            onChange={(e) => patch({ volume: +e.target.value })}
          >
            {[100, 1000, 5000].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <p aria-live="polite">
          {s.route < 0
            ? "Select a plan to model exposure."
            : liveVolume(s.route, s.volume) +
              " daily requests eligible for live agent writes. " +
              manualBacklog(s.route, s.volume) +
              " manual requests above team capacity each day. Exposure alone cannot predict incidents."}
        </p>
      </section>
      <Choices
        name="Cite two findings for the launch memo"
        choices={evidence}
        value={s.evidence}
        select={(i) => patch({ evidence: toggle(s.evidence, i) })}
        max={2}
      />
      <Choices
        name="Fund two safeguards"
        choices={controls}
        value={s.controls}
        select={(i) => patch({ controls: toggle(s.controls, i) })}
        max={2}
      />
    </>
  );
}
export function Investigation(props: Props) {
  const Scene = [Demo, Metrics, Dataset, Judge, Trace, Reliability, Decision][
    props.s.page
  ];
  return (
    <div className="stack">
      <Scene {...props} />
    </div>
  );
}
