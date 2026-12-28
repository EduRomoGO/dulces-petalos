import { expect } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { SearchStatus } from "./search-status";

const meta = preview.meta({
  component: SearchStatus,
  args: {
    searchText: "",
    count: 8,
  },
  decorators: [
    // Shows the text that the application hides, so that no story is blank.
    (Story) => (
      <div className="[&_.sr-only]:not-sr-only [&_.sr-only]:before:text-neutral-800 [&_.sr-only]:before:content-['Screen_readers_only:_']">
        <Story />
      </div>
    ),
  ],
});

export const AllProducts = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("8 productos");
  },
});

export const OneProduct = meta.story({
  args: { count: 1 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("1 producto");
  },
});

export const FilteredProducts = meta.story({
  args: { searchText: "rosa", count: 2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "2 productos para «rosa»",
    );
  },
});

export const OneFilteredProduct = meta.story({
  args: { searchText: "  orquídea  ", count: 1 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "1 producto para «orquídea»",
    );
  },
});

export const OnlySpaces = meta.story({
  args: { searchText: "   ", count: 8 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent("8 productos");
  },
});

export const NoResults = meta.story({
  args: { searchText: "cactus", count: 0 },
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status");
    await expect(status).toBeVisible();
    await expect(status).toHaveTextContent(
      "No hay productos que coincidan con «cactus»",
    );
  },
});

export const EmptyCatalog = meta.story({
  args: { searchText: "", count: 0 },
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status");
    await expect(status).toBeVisible();
    await expect(status).toHaveTextContent("No hay productos");
  },
});
