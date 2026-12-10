import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TinyWriting } from "@/components/studio/TinyWriting";

describe("Creative Studio TinyWriting", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("changes to a different prompt on repeated New Prompt clicks", () => {
    const onSuccess = vi.fn();
    render(<TinyWriting reduced={false} onSuccess={onSuccess} />);

    const promptEl = screen.getByTestId("writing-prompt");
    const button = screen.getByRole("button", { name: /new prompt/i });

    let previous = promptEl.textContent ?? "";
    expect(previous.length).toBeGreaterThan(0);

    for (let i = 0; i < 12; i++) {
      fireEvent.click(button);
      const current = screen.getByTestId("writing-prompt").textContent ?? "";
      expect(current).not.toBe(previous);
      previous = current;
    }
  });

  it("saves the written response to localStorage", () => {
    const onSuccess = vi.fn();
    render(<TinyWriting reduced={true} onSuccess={onSuccess} />);

    const textarea = screen.getByLabelText("Your answer");
    fireEvent.change(textarea, { target: { value: "clouds carry old postcards" } });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));

    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/tucked into the notebook/i)).toBeInTheDocument();
    expect(localStorage.getItem("wonderloop:studio-writing")).toContain(
      "clouds carry old postcards",
    );
  });
});
