// The recorded response of the real API to GET /api/v1/product.
import products from "./data/products.json";
import { json, NOT_FOUND, type Route } from "./route";

export const listRoute = (body: unknown): Route => ({
  method: "GET",
  path: "/api/v1/product",
  respond: () => json(body),
});

export const productRoutes: Route[] = [
  listRoute(products),
  {
    method: "GET",
    path: "/api/v1/product/:id",
    respond: ({ id }) => {
      const product = products.find((candidate) => candidate.id === id);
      return product ? json(product) : NOT_FOUND;
    },
  },
];
