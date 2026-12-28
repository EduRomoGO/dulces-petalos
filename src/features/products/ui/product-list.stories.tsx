import { expect } from "storybook/test";
import preview from "../../../../.storybook/preview";
import photo from "../../../../e2e/fake-api/data/product.jpeg";
import products from "../../../../e2e/fake-api/data/products.json";
import { exampleProduct } from "../model/product.example";
import { ProductList } from "./product-list";

const catalog = products.map(({ id, name, binomialName, price }) => ({
  ...exampleProduct,
  id,
  name,
  binomialName,
  price,
  imagePath: photo.src,
}));

const meta = preview.meta({
  component: ProductList,
  args: {
    products: catalog,
    searchText: "",
  },
});

export const Default = meta.story();

export const WithSearch = meta.story({
  args: {
    products: catalog.filter(({ name }) => name.startsWith("Rosa")),
    searchText: "rosa",
  },
  play: async ({ canvas }) => {
    for (const link of canvas.getAllByRole("link")) {
      await expect(link).toHaveAttribute(
        "href",
        expect.stringMatching(/\?q=rosa$/),
      );
    }
  },
});
