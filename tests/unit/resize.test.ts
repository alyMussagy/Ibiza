import { expect, it } from "vitest";
import { fitWithin } from "../../src/features/media/resize";

it("reduz a fotografia sem a deformar nem ampliar", () => {
  expect(fitWithin(4000, 3000, 1920)).toEqual({ width: 1920, height: 1440 });
  expect(fitWithin(3000, 4000, 1280)).toEqual({ width: 960, height: 1280 });
  expect(fitWithin(800, 600, 1920)).toEqual({ width: 800, height: 600 });
});
