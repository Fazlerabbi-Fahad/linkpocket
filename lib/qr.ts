import { toDataURL } from "qrcode";

/** Phones need dark modules on a light background with a quiet zone of 4 modules, whatever the theme. */
export const QUIET_ZONE = 4;

/** A PNG data URL for the text. Nothing is stored anywhere: it is made from the saved address each time. */
export const MODULE_PIXELS = 12;

/** The size follows the content: each module is 12 pixels, so even a long address stays sharp and scannable. */
export function qrDataUrl(text: string): Promise<string> {
  return toDataURL(text, {
    errorCorrectionLevel: "M",
    margin: QUIET_ZONE,
    scale: MODULE_PIXELS,
    color: { dark: "#000000", light: "#ffffff" },
  });
}

export async function qrBlob(text: string): Promise<Blob> {
  return (await fetch(await qrDataUrl(text))).blob();
}

export function qrFileName(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").replace(/[^\w.-]/g, "-");
    return `qr-${host}.png`;
  } catch {
    return "qr-code.png";
  }
}
