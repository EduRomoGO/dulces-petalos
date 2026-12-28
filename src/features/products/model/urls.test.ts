import { expect, test } from "vitest";
import { catalogUrl, productUrl, readSearchText } from "./urls";

test.each([
  ["missing", undefined, ""],
  ["a single value", "rosa", "rosa"],
  ["an empty array", [], ""],
  ["repeated values", ["aloe", "rosa"], "aloe"],
])("reads the search text when q is %s", (_case, q, expected) => {
  expect(readSearchText(q)).toBe(expected);
});

test.each([
  ["empty text", "", "/"],
  ["a single word", "rosa", "/?q=rosa"],
  ["spaces between words", "rosa de", "/?q=rosa+de"],
  ["a trailing space", "rosa ", "/?q=rosa+"],
  ["only spaces", "   ", "/?q=+++"],
  [
    "accents and reserved characters",
    "orquídea & aloe=1",
    "/?q=orqu%C3%ADdea+%26+aloe%3D1",
  ],
])("builds the catalog URL for %s", (_case, searchText, expected) => {
  expect(catalogUrl(searchText)).toBe(expected);
});

test.each([
  ["empty text", "ZmGrkLRPXOTpxsU4jjAcv", "", "/product/ZmGrkLRPXOTpxsU4jjAcv"],
  [
    "a search text",
    "ZmGrkLRPXOTpxsU4jjAcv",
    "rosa",
    "/product/ZmGrkLRPXOTpxsU4jjAcv?q=rosa",
  ],
  [
    "spaces and accents",
    "id/with space",
    "orquídea de ",
    "/product/id%2Fwith%20space?q=orqu%C3%ADdea+de+",
  ],
])("builds the product URL for %s", (_case, id, searchText, expected) => {
  expect(productUrl(id, searchText)).toBe(expected);
});
