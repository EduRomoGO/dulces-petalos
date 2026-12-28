import { expect, waitFor } from "storybook/test";
import preview from "../../../.storybook/preview";
import { SearchIcon } from "./icons";
import { PendingIndicator } from "./pending-indicator";

const meta = preview.meta({
  component: PendingIndicator,
  args: { isPending: true, className: "inset-0" },
  render: (args) => (
    <span className="relative inline-flex">
      <SearchIcon />
      <PendingIndicator {...args} />
    </span>
  ),
});

export const Pending = meta.story({
  play: async ({ canvasElement }) => {
    const indicator = canvasElement.querySelector("span[aria-hidden]");
    await waitFor(() => expect(indicator).toHaveStyle({ opacity: "1" }));
  },
});

export const Idle = meta.story({
  args: { isPending: false },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("span[aria-hidden]")).toHaveStyle({
      opacity: "0",
    });
  },
});
