import { randomUUID } from "node:crypto";
import QRCode from "qrcode";
import sharp from "sharp";
import { BinaryBitmap, HybridBinarizer, QRCodeReader, RGBLuminanceSource } from "@zxing/library";
import { it, expect } from "vitest";
import nextConfig from "../../next.config";

it("o QR do bilhete é lido pelo mesmo motor do leitor", async () => {
  // Mesmo formato e opções da página /bilhetes; o código é composto por dois UUID.
  const value = "IBIZA:" + randomUUID() + randomUUID();
  const image = await QRCode.toBuffer(value, { width: 280, margin: 4, errorCorrectionLevel: "M" });
  const { data, info } = await sharp(image).greyscale().raw().toBuffer({ resolveWithObject: true });
  const source = new RGBLuminanceSource(new Uint8ClampedArray(data), info.width, info.height);
  const read = new QRCodeReader().decode(new BinaryBitmap(new HybridBinarizer(source))).getText();
  expect(read).toBe(value);
  expect(read.replace(/^IBIZA:/, "")).toMatch(/^[0-9a-f-]{72}$/);
});

it("os cabeçalhos permitem a câmara ao próprio site, para o leitor funcionar", async () => {
  const rules = await nextConfig.headers!();
  const policies = rules.flatMap((rule) => rule.headers).filter((h) => h.key === "Permissions-Policy");
  expect(policies.length).toBeGreaterThan(0);
  for (const policy of policies) expect(policy.value).toContain("camera=(self)");
});
