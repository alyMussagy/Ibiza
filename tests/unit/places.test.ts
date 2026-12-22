import { it, expect } from "vitest";
import { isSponsored, parseCoordinates } from "../../src/features/places/catalog";

it("lê coordenadas copiadas do Google Maps e recusa fora de Moçambique", () => {
  expect(parseCoordinates(" -23.8535, 35.5472 ")).toEqual({ latitude: -23.8535, longitude: 35.5472 });
  expect(parseCoordinates("38.9, 1.4")).toBeNull();
  expect(parseCoordinates("Tofo")).toBeNull();
});

it("o destaque pago termina no fim do dia indicado", () => {
  expect(isSponsored({ featured_until: "2026-12-22" }, "2026-12-22")).toBe(true);
  expect(isSponsored({ featured_until: "2026-12-21" }, "2026-12-22")).toBe(false);
  expect(isSponsored({ featured_until: null }, "2026-12-22")).toBe(false);
});
