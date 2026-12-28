import { expect, test } from "vitest";
import { formatFertilizer, formatWaterings } from "./care";

test.each([
  [1, "Regar 1 vez por semana"],
  [0, "Regar 0 veces por semana"],
  [2, "Regar 2 veces por semana"],
  [3, "Regar 3 veces por semana"],
])("formats %i waterings per week", (wateringsPerWeek, expected) => {
  expect(formatWaterings(wateringsPerWeek)).toBe(expected);
});

test.each([
  ["known nitrogen", "nitrogen", "Fertilizar con nitrógeno"],
  ["known phosphorus", "phosphorus", "Fertilizar con fósforo"],
  ["unknown fertilizer", "iron", "Fertilizar con iron"],
  ["Object.prototype property", "constructor", "Fertilizar con constructor"],
])("formats %s", (_case, fertilizerType, expected) => {
  expect(formatFertilizer(fertilizerType)).toBe(expected);
});
