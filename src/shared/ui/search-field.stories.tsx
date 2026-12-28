import { type ComponentProps, useState } from "react";
import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SearchField } from "./search-field";

function StatefulSearchField(props: ComponentProps<typeof SearchField>) {
  const [value, setValue] = useState(props.value);
  return <SearchField {...props} value={value} onValueChange={setValue} />;
}

const meta = preview.meta({
  component: SearchField,
  args: {
    name: "q",
    label: "Busca en nuestra tienda",
    value: "",
    isPending: false,
    onValueChange: () => {},
  },
  render: (args) => <StatefulSearchField {...args} />,
});

export const Empty = meta.story();

export const WithText = meta.story({ args: { value: "orquídea" } });

export const Pending = meta.story({
  args: { value: "orquídea", isPending: true },
});

export const Focused = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    const field = canvas.getByRole("searchbox");
    await expect(field).toHaveFocus();
    // The outline is on the box that also contains the icon and the button.
    await expect(field.closest("div")).toHaveStyle({ outlineStyle: "solid" });
  },
});

export const ClearButtonFocused = meta.story({
  args: { value: "orquídea" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.tab();

    const clearButton = canvas.getByRole("button", { name: "Borrar búsqueda" });
    await expect(clearButton).toHaveFocus();
    await expect(clearButton).toHaveStyle({ outlineStyle: "solid" });
  },
});
