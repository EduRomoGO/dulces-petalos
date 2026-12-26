import { expect, test } from "vitest";
import { filterProducts } from "./filter-products";
import type { Product } from "./product";

const orchid = createProduct("Orquídea", "Ophrys tenthredinifera");
const damaskRose = createProduct("Rosa de damasco", "Rosa damascena");
const aloe = createProduct("Aloe", "Aloe vera");
const catalog = [orchid, damaskRose, aloe];

test.each([
  ["part of the name", "damasco", [damaskRose]],
  ["part of the binomial name", "tenthre", [orchid]],
  ["text without the accent of the name", "orquidea", [orchid]],
  ["text with an accent that the name lacks", "áloe", [aloe]],
  ["text in another case", "ALOE", [aloe]],
  ["text with spaces at both ends", "  aloe ", [aloe]],
  ["text with a space between words", "rosa de", [damaskRose]],
  ["text that no product contains", "cactus", []],
  ["empty text", "", catalog],
  ["only spaces", "   ", catalog],
])("filters the products by %s", (_case, searchText, expected) => {
  expect(filterProducts(catalog, searchText)).toEqual(expected);
});

function createProduct(name: string, binomialName: string): Product {
  return {
    id: name,
    name,
    binomialName,
    price: 4.95,
    imgUrl: "https://example.com/product.jpeg",
    wateringsPerWeek: 1,
    fertilizerType: "nitrogen",
  };
}
