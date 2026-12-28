import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ButtonLink } from "./button-link";

const meta = preview.meta({
  component: ButtonLink,
  args: { href: "/", children: "Ver el catálogo" },
  decorators: [
    // A link fills its container, as the error and 404 pages center it.
    (Story) => (
      <div className="flex justify-center">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Ver el catálogo" }),
    ).toHaveAttribute("href", "/");
  },
});

export const Focused = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    const link = canvas.getByRole("link");
    await expect(link).toHaveFocus();
    await expect(link).toHaveStyle({ outlineStyle: "solid" });
  },
});
