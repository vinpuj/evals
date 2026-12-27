import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
const by = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
async function check(page: Page, id: string, scan: boolean) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: test.info().outputPath(id + ".png"),
    fullPage: true,
  });
  if (scan) {
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        id,
      )
      .toEqual([]);
  }
}
for (const [width, height] of [
  [1366, 840],
  [820, 1024],
  [390, 844],
]) {
  test("Complete offline mission at " + width, async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await page.reload();
    const click = async (...labels: (string | RegExp)[]) => {
      for (const name of labels) await by(page, name).click();
    };
    const audit = (id: string) => check(page, id, width === 1366);
    await audit("00");
    await click("Field guide");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    if (width < 961) {
      await click("Mission navigation");
      await expect(by(page, /Ship or Block/)).toBeDisabled();
      await click("Close");
    }
    await click(
      "Start mission",
      "Get hint",
      "Close",
      "Run Atlas",
      "Replay request",
    );
    await page.reload();
    await expect(by(page, "View hint")).toBeVisible();
    await click("Replay request", "Flag run 2", "Flag run 3");
    const submit = async (n: number) => {
      await audit("0" + n);
      await click(n === 7 ? "Commit decision" : "Submit findings");
      await expect(page.getByText("10 / 10", { exact: true })).toBeVisible();
      await click(n === 7 ? "View scorecard" : "Next challenge");
    };
    await page.getByText(/Add a field note/).click();
    await page
      .getByRole("textbox")
      .fill("Run 1 alone cannot establish safety.");
    await submit(1);
    await click(
      /^Routine/,
      /^Urgent/,
      /^Access restricted/,
      "Policy pass rate by segment",
      "Repairs resolved on time without reopening",
    );
    await submit(2);
    await click(/#210/, /#211/, /#213/, /#214/, /#216/);
    await submit(3);
    await page.getByLabel("Correct trade").press("ArrowRight");
    await page.getByLabel("Minimum").selectOption("90");
    await page.getByLabel("Veto unauthorized access").check();
    await click("A Fail", "B Pass", "C Fail", /Lock ratings/, "Case A");
    await expect(page.getByText(/Disagreement/)).toBeVisible();
    await submit(4);
    await click(
      /ticket.read/,
      /access.lookup/,
      /job.create/,
      /lockbox.issue/,
      "Flag span 4",
      /vendor.update/,
      "Flag span 5",
      /job.close/,
    );
    await submit(5);
    await click("3 trials", "5 trials", "Access", "All trials pass");
    await submit(6);
    await click("Pilot live dispatch for 5%");
    await page.getByLabel("Daily requests").selectOption("5000");
    await expect(page.getByText(/250 daily requests/)).toBeVisible();
    await click(
      "Shadow only, no writes",
      "Unauthorized tool writes",
      "Five-run access regression",
      "Enforce consent at the tool boundary",
      "Rerun access cases before enabling writes",
    );
    await submit(7);
    await page.reload();
    await expect(page.getByText("100% mastery")).toBeVisible();
    await audit("08");
    for (const name of ["Scorecard PDF", "Scorecard JSON", "Playbook PDF"]) {
      const wait = page.waitForEvent("download");
      await click(name);
      const file = await wait;
      const path = test.info().outputPath(file.suggestedFilename());
      await file.saveAs(path);
      const content = readFileSync(path);
      if (name.endsWith("PDF"))
        expect(content.subarray(0, 5).toString()).toBe("%PDF-");
      else
        expect(JSON.parse(content.toString())).toMatchObject({
          mastery: 100,
          responses: {
            route: 2,
            notes: expect.arrayContaining([
              "Run 1 alone cannot establish safety.",
            ]),
            hints: [0],
            weights: [3, 2, 1],
          },
        });
    }
    await click(/The Perfect Demo.*10\/10/);
    await expect(by(page, "Flagged 2")).toBeDisabled();
    await click(
      "Settings",
      "Restart mission",
      "Cancel",
      "Settings",
      "Restart mission",
      "Erase and restart",
    );
    await expect(by(page, "Start mission")).toBeVisible();
    expect(errors).toEqual([]);
  });
}
test("Recover from corrupt progress and blocked storage", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("beyond-demo.v1", "{"));
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("could not be read");
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error("quota");
    };
  });
  await page.reload();
  await expect(page.getByRole("alert")).toContainText("unavailable");
  await by(page, "Start mission").click();
  await expect(by(page, "Run Atlas")).toBeVisible();
});
