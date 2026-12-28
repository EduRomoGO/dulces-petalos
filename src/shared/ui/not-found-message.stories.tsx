import { expect } from "storybook/test";
import preview from "../../../.storybook/preview";
import { NotFoundMessage } from "./not-found-message";

const meta = preview.meta({
  component: NotFoundMessage,
  args: {
    title: "No encontramos esta página",
    description: "Es posible que el enlace no sea correcto.",
  },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Ver el catálogo" }),
    ).toHaveAttribute("href", "/");
  },
});
