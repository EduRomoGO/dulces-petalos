import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Button } from "./button";

const meta = preview.meta({
  component: Button,
  args: { children: "Reintentar" },
});

export const Default = meta.story();

export const Focused = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    const button = canvas.getByRole("button");
    await expect(button).toHaveFocus();
    await expect(button).toHaveStyle({ outlineStyle: "solid" });
  },
});

export const Disabled = meta.story({ args: { disabled: true } });
