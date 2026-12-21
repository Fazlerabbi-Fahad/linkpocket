import jsQR from "jsqr";
import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";
import { MODULE_PIXELS, QUIET_ZONE, qrDataUrl, qrFileName } from "../lib/qr";

const decode = async (text: string) => {
  const url = await qrDataUrl(text);
  expect(url.startsWith("data:image/png;base64,")).toBe(true);
  const png = PNG.sync.read(Buffer.from(url.split(",")[1]!, "base64"));
  return { png, found: jsQR(new Uint8ClampedArray(png.data), png.width, png.height) };
};

const pixel = (png: PNG, x: number, y: number) => [...png.data.subarray((y * png.width + x) * 4, (y * png.width + x) * 4 + 4)];

describe("QR code for a saved link", () => {
  it("scans back to the saved address", async () => {
    for (const url of [
      "https://example.com/",
      "https://example.com/a/path?with=query&and=more#hash",
      "https://claude.ai/chat/0a1b2c3d-0000-4000-8000-000000000000",
      `https://example.com/${"long-segment/".repeat(120)}`,
    ]) {
      expect((await decode(url)).found?.data, url.slice(0, 50)).toBe(url);
    }
  });

  it("has a white background and a quiet zone, so it scans on a dark page too", async () => {
    const { png } = await decode("https://example.com/");
    const white = [255, 255, 255, 255];
    const band = QUIET_ZONE * MODULE_PIXELS;
    // The whole quiet zone, on all four sides, is opaque white.
    for (let i = 0; i < png.width; i++) {
      for (let d = 0; d < band; d++) {
        for (const [x, y] of [[i, d], [i, png.height - 1 - d], [d, i], [png.width - 1 - d, i]] as const) {
          if (JSON.stringify(pixel(png, x, y)) !== JSON.stringify(white)) throw new Error(`not white at ${x},${y}`);
        }
      }
    }
    // And the code itself is black.
    const dark = [...Array(png.width * png.height).keys()].some((n) => pixel(png, n % png.width, Math.floor(n / png.width)).slice(0, 3).every((v) => v === 0));
    expect(dark).toBe(true);
  });

  it("is big enough to scan and to print", async () => {
    expect((await decode("https://example.com/")).png.width).toBeGreaterThanOrEqual(300);
  });

  it("refuses text that cannot fit, rather than drawing a broken code", async () => {
    await expect(qrDataUrl("https://example.com/" + "x".repeat(4000))).rejects.toThrow();
  });

  it("names the download after the site", () => {
    expect(qrFileName("https://www.example.com/a?b=1")).toBe("qr-example.com.png");
    expect(qrFileName("not a url")).toBe("qr-code.png");
  });
});
