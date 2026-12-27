import { useState } from "react";
import { Download, ChevronRight, RotateCcw } from "lucide-react";
import { routes, controls, evidence, version } from "./data/atlas";
import type { State } from "./engines/scenario";
import { mastery, results } from "./engines/learning";
import { release } from "./engines/evaluation";

export function summary(s: State) {
  const challenges = results(s);
  const priority = challenges.reduce((a, b) => (a.points <= b.points ? a : b));
  return {
    version,
    mastery: mastery(s),
    decision: routes[s.route],
    findings: s.evidence.map((i) => evidence[i]),
    safeguards: s.controls.map((i) => controls[i]),
    release,
    challenges,
    next:
      priority.points === 10
        ? "Apply the playbook to a new workflow and test whether your eval predicts real customer outcomes."
        : priority.title + " - " + priority.practice,
    responses: s,
  };
}
export function Report({
  s,
  restart,
  review,
}: {
  s: State;
  restart: () => void;
  review: (n: number) => void;
}) {
  const [error, setError] = useState(false);
  const report = summary(s);
  async function download(kind: "json" | "scorecard" | "playbook") {
    try {
      setError(false);
      const blob =
        kind === "json"
          ? new Blob([JSON.stringify(report, null, 2)], {
              type: "application/json",
            })
          : (await import("./pdf")).buildPdf(report, kind);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download =
        kind === "json"
          ? "AI-Evaluation-Scorecard.json"
          : "AI-Evaluation-" +
            (kind === "scorecard" ? "Scorecard" : "Playbook") +
            ".pdf";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch {
      setError(true);
    }
  }
  return (
    <div className="stack">
      <section className="hero report">
        <div className="eyebrow">Mission complete · 7 / 7</div>
        <h1>{report.mastery}% mastery</h1>
        <p>Decision · {report.decision}</p>
      </section>
      <section className="panel">
        <h2>AI Evaluation Scorecard</h2>
        <p>{report.challenges[6].feedback}</p>
        <h3 className="mt-5">Your next step</h3>
        <p>{report.next}</p>
        <div className="flex gap-3 flex-wrap mt-5">
          <button className="primary" onClick={() => download("scorecard")}>
            <Download />
            Scorecard PDF
          </button>
          <button className="small" onClick={() => download("json")}>
            <Download />
            Scorecard JSON
          </button>
          <button className="small" onClick={() => download("playbook")}>
            <Download />
            Playbook PDF
          </button>
        </div>
        {error && (
          <p role="alert">
            Download failed. Reload to restore the app and retry.
          </p>
        )}
      </section>
      <section className="panel">
        <h2>Review your mission</h2>
        {report.challenges.map((c, i) => (
          <button key={i} className="review" onClick={() => review(i)}>
            {c.title}
            <strong className="ml-auto">{c.points}/10</strong>
            <ChevronRight />
          </button>
        ))}
      </section>
      <div>
        <button className="small" onClick={restart}>
          <RotateCcw />
          Restart mission
        </button>
      </div>
    </div>
  );
}
