import { expect, waitFor } from "storybook/test";
import preview from "../../../../.storybook/preview";
import photo from "../../../../e2e/fake-api/data/product.jpeg";
import { ProductDetail } from "./product-detail";

const orchid = {
  id: "ZmGrkLRPXOTpxsU4jjAcv",
  name: "Orquídea",
  binomialName: "Ophrys tenthredinifera",
  price: 4.95,
  imgUrl: photo.src,
  wateringsPerWeek: 1,
  fertilizerType: "phosphorus",
};

const meta = preview.meta({
  component: ProductDetail,
  args: { product: orchid },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Orquídea" }),
    ).toBeVisible();
    await expect(canvas.getByText("Ophrys tenthredinifera")).toBeVisible();
    await expect(canvas.getByText("€4.95")).toBeVisible();
    const care = canvas.getAllByRole("listitem");
    await expect(care).toHaveLength(2);
    await expect(care[0]).toHaveTextContent("Regar 1 vez por semana");
    await expect(care[1]).toHaveTextContent("Fertilizar con fósforo");
  },
});

export const PluralAndUnknownFertilizer = meta.story({
  args: {
    product: {
      ...orchid,
      name: "Rosa de damasco",
      binomialName: "Rosa damascena",
      price: 10.5,
      wateringsPerWeek: 3,
      fertilizerType: "iron",
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Regar 3 veces por semana")).toBeVisible();
    await expect(canvas.getByText("Fertilizar con iron")).toBeVisible();
  },
});

export const LongName = meta.story({
  args: {
    product: {
      ...orchid,
      name: "Orquídeaavispadelospradosmediterráneosvariedadgrandiflora",
      binomialName:
        "Ophrystenthrediniferasubspeciesguimaraesiivariedadgrandiflora",
    },
  },
  play: async ({ canvas }) => {
    const article = canvas.getByRole("article");
    await expect(article.scrollWidth).toBeLessThanOrEqual(article.clientWidth);
  },
});

export const BrokenImage = meta.story({
  args: { product: { ...orchid, imgUrl: "/missing.jpeg" } },
  play: async ({ canvas, canvasElement }) => {
    const image = canvasElement.querySelector("img");
    await waitFor(() => expect(image).toHaveProperty("complete", true));
    await expect(image).toHaveProperty("naturalWidth", 0);

    await expect(
      canvas.getByRole("heading", { level: 1, name: "Orquídea" }),
    ).toBeVisible();
    await expect(canvas.getByText("€4.95")).toBeVisible();
    const photoBox = image?.parentElement;
    await expect(photoBox?.offsetHeight).toBeGreaterThanOrEqual(250);
    await expect(photoBox?.offsetWidth).toBeGreaterThan(0);
  },
});
