import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ErrorScreen } from "./error-screen";

describe("ErrorScreen", () => {
  it("speaks Portuguese, hides the technical message and retries", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const retry = vi.fn();
    render(<ErrorScreen error={new Error("fetch failed")} retry={retry} />);

    expect(
      screen.getByRole("heading", {
        name: "Não foi possível abrir esta página",
      }),
    ).toBeTruthy();
    expect(screen.queryByText("fetch failed")).toBeNull();

    await userEvent.click(
      screen.getByRole("button", { name: "Tentar de novo" }),
    );
    expect(retry).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
  });
});
