import { it, expect, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Investigation } from "../src/Investigation";
import { fresh, pending } from "../src/engines/scenario";
afterEach(cleanup);
function Harness({ page }: { page: number }) {
  const [s, set] = useState({ ...fresh(), page, completed: page });
  return (
    <>
      <Investigation s={s} patch={(v) => set({ ...s, ...v })} />
      <output>{pending(s) || "Ready"}</output>
    </>
  );
}
it("requires all demo runs and an actual investigation", async () => {
  const user = userEvent.setup();
  render(<Harness page={0} />);
  for (const name of ["Run Atlas", "Replay request", "Replay request"])
    await user.click(screen.getByRole("button", { name }));
  expect(screen.getByText(/Flag at least/)).toBeTruthy();
  await user.click(screen.getByText("Flag run 2"));
  expect(screen.getByText("Ready")).toBeTruthy();
  await user.click(screen.getByText("Flagged 2"));
  expect(screen.getByText(/Flag at least/)).toBeTruthy();
});
it("enforces five review slots and permits replacing tickets", async () => {
  const user = userEvent.setup();
  render(<Harness page={2} />);
  const buttons = screen.getAllByRole("button") as HTMLButtonElement[];
  for (const b of buttons.slice(0, 5)) await user.click(b);
  expect(buttons[5].disabled).toBe(true);
  await user.click(buttons[0]);
  await user.click(buttons[5]);
  expect(screen.getByText("Ready")).toBeTruthy();
});
it("hides the judge until all labels are locked", async () => {
  const user = userEvent.setup();
  render(<Harness page={3} />);
  const reveal = screen.getByText(/Lock ratings/) as HTMLButtonElement;
  expect(reveal.disabled).toBe(true);
  for (const name of ["A Pass", "B Pass", "C Fail"])
    await user.click(screen.getByRole("button", { name }));
  await user.click(reveal);
  expect(screen.getAllByText(/Reply-only judge/)).toHaveLength(3);
  expect(
    (screen.getByRole("button", { name: "A Fail" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
});
