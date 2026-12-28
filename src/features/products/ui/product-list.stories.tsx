import preview from "../../../../.storybook/preview";
import photo from "../../../../e2e/fake-api/data/product.jpeg";
import products from "../../../../e2e/fake-api/data/products.json";
import { ProductList } from "./product-list";

const meta = preview.meta({
  component: ProductList,
  args: {
    products: products.map((product) => ({ ...product, imgUrl: photo.src })),
  },
});

export const Default = meta.story();
