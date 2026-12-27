import { createRoot } from "react-dom/client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Flag,
  Layers,
  Lightbulb,
  LockKeyhole,
  Menu,
  RotateCcw,
  Settings,
  ShieldCheck,
  Search,
  ChartNoAxesCombined,
  Trophy,
  X,
  CloudCheck,
  Radio,
  BriefcaseBusiness,
  ChevronRight,
  WifiOff,
} from "lucide-react";
import { missions, prompts } from "./data/atlas";
import {
  fresh,
  key,
  pending,
  restore,
  story,
  type State,
} from "./engines/scenario";
import { results } from "./engines/learning";
import { Investigation } from "./Investigation";
import { Report } from "./Report";
import "./style.css";

function Briefing({
  resume,
  completed,
  started,
}: {
  resume: () => void;
  completed: number;
  started: boolean;
}) {
  return (
    <>
      <section className="hero">
        <div className="eyebrow flex items-center gap-2">
          <Radio size={18} /> Mission briefing
        </div>
        <h1>
          Is Atlas ready
          <br />
          to launch?
        </h1>
        <div className="meta">
          <span>
            <Clock3 />
            30 min
          </span>
          <span>
            <Layers />7 challenges
          </span>
          <span>
            <BriefcaseBusiness />
            Principal PM
          </span>
        </div>
        <button className="primary" onClick={resume}>
          {completed === 7
            ? "View scorecard"
            : started
              ? "Resume mission"
              : "Start mission"}{" "}
          <ArrowRight />
        </button>
      </section>
      <section className="message panel">
        <div className="portrait">
          <img src="./maya.webp" alt="" />
        </div>
        <div className="grow">
          <div className="sender">
            <h2>Maya Chen</h2>
            <span>VP of Product</span>
            <time>9:41 AM</time>
          </div>
          <p>
            Hey, we’re planning to launch <strong>Atlas</strong>, our AI agent
            for property maintenance, tomorrow. Engineering reports a{" "}
            <strong className="mint whitespace-nowrap">98% success rate</strong>
            .
          </p>
          <p>
            As Principal PM, I need you to put it to the test.{" "}
            <strong>Should we ship?</strong>
          </p>
        </div>
      </section>
      <h2 className="objectiveTitle">Your objectives</h2>
      <div className="objectives">
        {(
          [
            [
              Search,
              "Investigate",
              "Uncover hidden failures in Atlas’s behavior.",
            ],
            [
              ChartNoAxesCombined,
              "Evaluate",
              "Build a dataset, score runs, and test reliability.",
            ],
            [ShieldCheck, "Decide", "Make an evidence-based launch decision."],
          ] as const
        ).map(([Icon, title, body]) => (
          <section key={title}>
            <span>
              <Icon />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
const terms = [
  [
    "Eval",
    "A repeatable test with an input, expected behavior and a scoring rule. Example: a flooding report must page the emergency team.",
  ],
  [
    "Nondeterminism",
    "An agent may take different actions for the same request. Replay it under the same conditions and inspect every run.",
  ],
  [
    "Product KPI",
    "A measurable real-world result for users or the business. Validate whether offline scores predict this outcome.",
  ],
  [
    "Golden dataset",
    "Reviewed examples with reference outcomes. Cover routine work, ambiguity, important edge cases and known failures.",
  ],
  [
    "Rubric",
    "Explicit criteria for passing. Weight trade-offs and require mandatory safeguards independently.",
  ],
  [
    "LLM as a judge",
    "A model that grades outputs. Calibrate it against human reviewers and inspect what evidence it can see.",
  ],
  [
    "Execution trace",
    "The ordered record of agent actions. Each span records one operation. A write changes external state.",
  ],
  [
    "Reliability",
    "Pass@k counts requests with at least one success in k tries. Pass^k requires all k successes. Here both are empirical proportions across requests.",
  ],
  [
    "Shadow mode",
    "Evaluate on redacted inputs with side effects disabled. People still handle real requests.",
  ],
];
function Modal({
  children,
  close,
  title,
}: {
  children: ReactNode;
  close: () => void;
  title: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-labelledby="modal-title"
    >
      <div className="modalBody">
        <div className="flex items-center justify-between mb-5">
          <h2 id="modal-title">{title}</h2>
          <button className="icon" onClick={close} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function App() {
  const [initial] = useState(restore);
  const [s, set] = useState(initial.state);
  const [error, warn] = useState(initial.error);
  const [offline, setOffline] = useState(false);
  const [modal, open] = useState("");
  const heading = useRef<HTMLElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const { page, completed } = s,
    done = page < completed;
  const patch = (part: Partial<State>) => set((prev) => ({ ...prev, ...part }));
  const go = (page: number) => {
    open("");
    patch({ page });
  };
  const resume = () => go(completed);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      warn(
        "Device storage is unavailable. Progress will last until you close or reload this page.",
      );
    }
  }, [s]);
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("./sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => setOffline(true))
        .catch(() =>
          warn("Offline setup failed. Reconnect and reload to retry."),
        );
    }
  }, []);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [page]);
  const list = (
    <nav aria-label="Mission navigation">
      <div className="progressTitle">
        Mission progress <span>{completed} / 7</span>
      </div>
      <div className="flex gap-1 mt-3 mb-7" aria-hidden="true">
        {missions.map((_, i) => (
          <i key={i} className={i < completed ? "filled" : ""} />
        ))}
      </div>
      <button
        className="navItem"
        aria-current={page === -1 ? "page" : undefined}
        onClick={() => go(-1)}
      >
        <Flag />
        Mission briefing
      </button>
      <div className="navLabel">Challenges</div>
      {missions.map(([name], i) => (
        <button
          className="navItem stage"
          key={i}
          aria-current={page === i ? "page" : undefined}
          disabled={i > completed}
          onClick={() => go(i)}
        >
          <span className={i < completed ? "number tick" : "number"}>
            {i < completed ? <Check size={15} /> : i + 1}
          </span>
          {name}
          {i > completed ? (
            <LockKeyhole className="end" />
          ) : (
            i === completed && <ChevronRight className="end" />
          )}
        </button>
      ))}
      <div className="rule" />
      <button
        className="navItem"
        disabled={completed < 7}
        aria-current={page === 7 ? "page" : undefined}
        onClick={() => go(7)}
      >
        <Trophy />
        My scorecard{completed < 7 && <LockKeyhole className="end" />}
      </button>
    </nav>
  );
  const blocker = pending(s);
  const assessment = results(s)[page];
  const hint = s.hints.includes(page);
  return (
    <>
      <a className="skip" href="#content">
        Skip to mission
      </a>
      <header>
        <button
          className="icon menu"
          aria-label="Mission navigation"
          onClick={() => open("Mission map")}
        >
          <Menu />
        </button>
        <button className="brand" onClick={() => go(-1)}>
          <img src="./mark.svg" alt="" />
          Beyond the Demo
        </button>
        <span className="subtitle">AI Evals Challenge</span>
        <div className="grow" />
        <button
          className="guide"
          aria-label="Field guide"
          onClick={() => open("Field guide")}
        >
          <BookOpen />
          <span>Field guide</span>
        </button>
        <button
          className="icon"
          aria-label="Settings"
          onClick={() => open("Settings")}
        >
          <Settings />
        </button>
        <span className="profile" title="Principal Product Manager">
          PM
        </span>
      </header>
      <aside>
        {list}
        <div className="save">
          <CloudCheck />
          {error ? "Check save status" : "Saved on this device"}
        </div>
      </aside>
      <main tabIndex={-1} id="content" ref={heading}>
        <div className="wrap" key={page}>
          {error && (
            <div role="alert" className="notice">
              {error} <button onClick={() => warn("")}>Dismiss</button>
            </div>
          )}
          {page === -1 ? (
            <Briefing
              started={!!completed || s.runs > 0}
              completed={completed}
              resume={resume}
            />
          ) : page === 7 ? (
            <Report
              s={s}
              restart={() => open("Restart mission?")}
              review={go}
            />
          ) : (
            <>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="eyebrow">Challenge 0{page + 1} / 07</div>
                <span className="muted flex items-center gap-1 text-sm">
                  <Clock3 size={15} />
                  {missions[page][1]} min
                </span>
                <button
                  className="small ml-auto"
                  onClick={() => {
                    if (!hint) patch({ hints: [...s.hints, page] });
                    open("Mission hint");
                  }}
                >
                  <Lightbulb size={16} />
                  {hint ? "View hint" : "Get hint"}
                </button>
              </div>
              <h1>{missions[page][0]}</h1>
              <p className="intro">{missions[page][2]}</p>
              <div className="dispatch">
                <img src="./maya.webp" alt="Maya Chen" />
                <p>{story(s)}</p>
              </div>
              <fieldset disabled={done} className={done ? "locked" : ""}>
                <legend className="sr-only">{missions[page][0]}</legend>
                <Investigation s={s} patch={patch} />
              </fieldset>
              {(!done || s.notes[page]) && (
                <details className="notes">
                  <summary>
                    {done ? "Your field notes" : "Add a field note (optional)"}
                  </summary>
                  <label>
                    {prompts[page]}
                    <textarea
                      maxLength={600}
                      readOnly={done}
                      rows={3}
                      value={s.notes[page]}
                      onChange={(e) =>
                        patch({
                          notes: s.notes.map((n, i) =>
                            i === page ? e.target.value : n,
                          ),
                        })
                      }
                    />
                  </label>
                  <small>
                    Included in your scorecard JSON · {s.notes[page].length} /
                    600
                  </small>
                </details>
              )}
              {done ? (
                <div className="panel feedback" ref={feedback} tabIndex={-1}>
                  <div className="flex justify-between gap-2">
                    <h2>Mission debrief</h2>
                    <strong className="mint">{assessment.points} / 10</strong>
                  </div>
                  <p>{assessment.feedback}</p>
                  <p>{assessment.practice}</p>
                  <button className="primary" onClick={() => go(page + 1)}>
                    {page === 6 ? "View scorecard" : "Next challenge"}{" "}
                    <ArrowRight />
                  </button>
                </div>
              ) : (
                <div className="actions">
                  <span aria-live="polite">
                    {blocker || "Ready to submit. Your choices will be locked."}
                  </span>
                  <button
                    className="primary"
                    disabled={!!blocker}
                    onClick={() => {
                      patch({ completed: completed + 1 });
                      requestAnimationFrame(() => feedback.current?.focus());
                    }}
                  >
                    {page === 6 ? "Commit decision" : "Submit findings"}
                    <ArrowRight />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      {modal && (
        <Modal title={modal} close={() => open("")}>
          {modal === "Mission map" ? (
            list
          ) : modal === "Field guide" ? (
            <>
              <p>
                You’re the Principal PM for Atlas. Complete seven investigations
                in order. Take as long as you need. Hints are free, and each
                submission locks in up to 10 points.
              </p>
              <p>
                Finish to download your scorecard and reusable playbook. All
                agent runs and judge labels are simulated locally.
              </p>
              <dl>
                {terms.map(([term, def]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{def}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : modal === "Mission hint" ? (
            <>
              <p>{missions[page][3]}</p>
              <p className="mint">Hints don’t affect your score.</p>
            </>
          ) : modal === "Settings" ? (
            <>
              <h3>Mission data</h3>
              <p>
                Progress is stored in this browser. No account or external AI
                service is used.
              </p>
              <p className="flex gap-2 items-center">
                <WifiOff size={18} />
                {offline
                  ? "Ready for offline use"
                  : "Offline availability unconfirmed"}
              </p>
              <button
                className="small"
                onClick={() => open("Restart mission?")}
              >
                <RotateCcw size={16} />
                Restart mission
              </button>
            </>
          ) : (
            <>
              <p>
                This will erase your answers and score on this device. Any files
                you downloaded will remain.
              </p>
              <div className="flex gap-3 flex-wrap">
                <button className="small" onClick={() => open("")}>
                  Cancel
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    set(fresh());
                    open("");
                  }}
                >
                  Erase and restart
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
