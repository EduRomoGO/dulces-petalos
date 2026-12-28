import { expect, test } from "vitest";
import { formatPrice } from "./format-price";

test.each([
  ["two decimals", 4.95, "€4.95"],
  ["one decimal", 10.5, "€10.50"],
  ["no decimals", 3, "€3.00"],
  ["more than two decimals", 5.456, "€5.46"],
  ["thousands", 1234.5, "€1,234.50"],
])("formats a price with %s", (_case, price, expected) => {
  expect(formatPrice(price)).toBe(expected);
});
