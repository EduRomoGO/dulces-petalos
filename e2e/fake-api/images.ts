import { readFileSync } from "node:fs";
import path from "node:path";
import products from "./data/products.json";
import { NOT_FOUND, type Route } from "./route";

const image = readFileSync(path.join(__dirname, "data/product.jpeg"));
const fileNames = products.map(({ imgUrl }) => path.basename(imgUrl));

export const imageRoutes: Route[] = [
  {
    method: "GET",
    path: "/images/:fileName",
    respond: ({ fileName = "" }) =>
      fileNames.includes(fileName)
        ? { status: 200, contentType: "image/jpeg", body: image }
        : NOT_FOUND,
  },
];
