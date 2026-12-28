import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test } from "vitest";
import { SearchField } from "./search-field";

function StatefulSearchField() {
  const [value, setValue] = useState("");
  return (
    <SearchField
      name="q"
      label="Busca en nuestra tienda"
      value={value}
      isPending={false}
      onValueChange={setValue}
    />
  );
}

function getField() {
  return screen.getByRole<HTMLInputElement>("searchbox", {
    name: "Busca en nuestra tienda",
  });
}

function queryClearButton() {
  return screen.queryByRole("button", { name: "Borrar búsqueda" });
}

test("the field shows the text that the customer writes", async () => {
  const user = userEvent.setup();
  render(<StatefulSearchField />);

  await user.type(getField(), "rosa");

  expect(getField().value).toBe("rosa");
});

test("the clear button appears only when the field has text", async () => {
  const user = userEvent.setup();
  render(<StatefulSearchField />);
  expect(queryClearButton()).toBeNull();

  await user.type(getField(), "r");

  expect(queryClearButton()).not.toBeNull();
});

test("a customer can clear the text with the keyboard and keep writing", async () => {
  const user = userEvent.setup();
  render(<StatefulSearchField />);
  await user.type(getField(), "rosa");

  await user.tab();
  await user.keyboard("{Enter}");

  expect(getField().value).toBe("");
  expect(document.activeElement).toBe(getField());
  await user.keyboard("aloe");
  expect(getField().value).toBe("aloe");
});
