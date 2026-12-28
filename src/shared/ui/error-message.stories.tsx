import { expect, fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { ErrorMessage } from "./error-message";

const meta = preview.meta({
  component: ErrorMessage,
  args: {
    title: "No hemos podido cargar el catálogo",
    description: "Vuelve a intentarlo en unos minutos.",
    onRetry: fn(),
  },
});

export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Reintentar" }));

    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
});

let finishRetry = () => {};

export const Retrying = meta.story({
  args: {
    onRetry: () =>
      new Promise<void>((resolve) => {
        finishRetry = resolve;
      }),
  },
  // React keeps every later transition pending until this one finishes, so
  // without this the other stories would show "Reintentando…" too.
  beforeEach: () => () => finishRetry(),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Reintentar" }));

    const button = await canvas.findByRole("button", { name: "Reintentando…" });
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).toHaveFocus();
  },
});
