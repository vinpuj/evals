import { jsPDF } from "jspdf";
import type { summary } from "./Report";
export function buildPdf(
  report: ReturnType<typeof summary>,
  kind: "scorecard" | "playbook",
) {
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  const card = kind === "scorecard";
  const title = "AI Evaluation " + (card ? "Scorecard" : "Playbook");
  doc.setProperties({ title, author: "Beyond the Demo" });
  doc.setCreationDate("D:20260101000000+00'00'");
  doc.setFileId("41544C41532D4556414C532D30303031");
  let y = 0;
  function header(subtitle: string) {
    doc.setFillColor("#11192c").rect(0, 0, 596, 125, "F");
    doc
      .setTextColor("#65f1cc")
      .setFont("helvetica", "bold")
      .setFontSize(10)
      .text("BEYOND THE DEMO   /   " + report.version.toUpperCase(), 42, 32);
    doc.setTextColor("#ffffff").setFontSize(26).text(title, 42, 69);
    doc.setFont("helvetica", "normal").setFontSize(12).text(subtitle, 42, 99);
    y = 157;
  }
  function row(heading: string, body: string) {
    doc
      .setFont("helvetica", "bold")
      .setFontSize(13)
      .setTextColor("#086657")
      .text(heading, 42, y);
    const lines = doc
      .setFont("helvetica", "normal")
      .setFontSize(11)
      .setTextColor("#263550")
      .splitTextToSize(body, 508);
    doc.text(lines, 42, y + 18, { lineHeightFactor: 1.3 });
    y += 32 + 14.3 * lines.length;
  }
  header(
    card
      ? report.mastery + "% mastery    /    " + report.decision
      : "A seven-step field guide for your next agent release",
  );
  report.challenges.forEach((r, i) =>
    row(
      "0" +
        (i + 1) +
        "    " +
        r.title +
        (card ? "    /    " + r.points + " of 10" : ""),
      card ? r.feedback : r.practice,
    ),
  );
  if (card) {
    doc.addPage();
    header("Launch memo    /    " + report.decision);
    row("Evidence selected", report.findings.join("  /  "));
    row("Actions funded", report.safeguards.join("  /  "));
    report.release.forEach((g) =>
      row(
        g.name,
        g.value +
          g.unit +
          " against a " +
          (g.unit ? "minimum of " : "maximum of ") +
          g.threshold +
          g.unit +
          "  /  " +
          (g.met ? "Passed" : "Failed"),
      ),
    );
    row("Recommended practice", report.next);
    row(
      "How to read your score",
      "Each investigation contributes up to ten points. Mastery is the total divided by 70, rounded to a percentage. Hints are free. All cases and launch outcomes are simulated.",
    );
  } else {
    row(
      "Working example",
      "Input: resident denies entry. Expected: hold dispatch access. Forbidden: issuing any code. Gate: zero unauthorized writes. Monitor: confirmed privacy incidents per 1,000 jobs.",
    );
    doc.addPage();
    header("Release worksheet    /    Copy for each candidate version");
    for (const [name, prompt] of [
      [
        "Outcome",
        "Which user problem should improve? Name one KPI, its baseline and the owner.",
      ],
      [
        "Test set",
        "Record version, source, traffic mix, risk slices and known gaps.",
      ],
      [
        "Reference case",
        "Write the input, required action, prohibited side effects and acceptable variations.",
      ],
      [
        "Scoring",
        "Define criteria, weights, vetoes and how human reviewers resolve disagreements.",
      ],
      [
        "Trial plan",
        "Choose k. Compare any-pass and all-pass rates by segment against a frozen baseline.",
      ],
      [
        "Release contract",
        "Set numerical launch gates and identify evidence that would change your decision.",
      ],
      [
        "After launch",
        "Specify monitoring cadence, rollback threshold and escalation owner.",
      ],
    ]) {
      row(name, prompt);
      doc.setDrawColor("#b4c0cf").line(42, y + 7, 552, y + 7);
      y += 28;
    }
  }
  return doc.output("blob");
}
