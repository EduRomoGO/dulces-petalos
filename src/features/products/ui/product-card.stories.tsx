import { expect, waitFor } from "storybook/test";
import preview from "../../../../.storybook/preview";
import photo from "../../../../e2e/fake-api/data/product.jpeg";
import { exampleProduct } from "../model/product.example";
import { ProductCard } from "./product-card";

const orchid = { ...exampleProduct, imagePath: photo.src };

const meta = preview.meta({
  component: ProductCard,
  args: { product: orchid, searchText: "", photoLoading: "lazy" },
  decorators: [
    (Story) => (
      <div className="max-w-96">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story();

export const WithSearch = meta.story({
  args: { searchText: "orquídea" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Orquídea" }),
    ).toHaveAttribute("href", "/product/ZmGrkLRPXOTpxsU4jjAcv?q=orqu%C3%ADdea");
  },
});

export const LongName = meta.story({
  args: {
    product: {
      ...orchid,
      name: "Orquídea avispa de los prados mediterráneos",
      binomialName:
        "Ophrystenthrediniferasubspeciesguimaraesiivariedadgrandiflora",
    },
  },
  play: async ({ canvas }) => {
    const card = canvas.getByRole("article");
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
});

export const BrokenImage = meta.story({
  args: { product: { ...orchid, imagePath: "/missing.jpeg" } },
  play: async ({ canvas, canvasElement }) => {
    const image = canvasElement.querySelector("img");
    await waitFor(() => expect(image).toHaveProperty("complete", true));
    await expect(image).toHaveProperty("naturalWidth", 0);

    await expect(canvas.getByText("Orquídea")).toBeVisible();
    await expect(canvas.getByText("€4.95")).toBeVisible();
    // The height of the card in the design, with a photo.
    await expect(canvas.getByRole("article").offsetHeight).toBe(422);
  },
});

export const Focused = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(canvas.getByRole("link", { name: "Orquídea" })).toHaveFocus();
    // The outline is on the card because the link covers all of it.
    await expect(canvas.getByRole("article")).toHaveStyle({
      outlineStyle: "solid",
    });
  },
});
