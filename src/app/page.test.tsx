import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import HomePage from "./page";

test("the home page shows the name of the shop as its main heading", () => {
  render(<HomePage />);

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Dulces Pétalos",
  );
});
