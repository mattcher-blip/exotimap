/**
 * Client-side HTML5 Canvas share-card renderer for exotimap.
 */
import type { ShareCardCopy } from "@/lib/shareCardI18n";

export type ShareCardFormat = "feed" | "story";

export type GameSharePayload = {
  kind: "game";
  eyebrow: string;
  title: string;
  rank: string;
  stars: number;
  moves?: number;
  streak?: number;
  scoreLine?: string;
  fruits: Array<{ name: string; imageUrl: string }>;
  brand: string;
};

export type DiscoverySharePayload = {
  kind: "discovery";
  commonName: string;
  scientificName: string;
  family?: string;
  origin?: string;
  imageUrl?: string;
  brand: string;
};

export type ShareCardPayload = GameSharePayload | DiscoverySharePayload;

export const SHARE_SIZES: Record<ShareCardFormat, { w: number; h: number }> = {
  feed: { w: 1080, h: 1080 },
  story: { w: 1080, h: 1920 },
};

const COLORS = {
  bg0: "#0c1410",
  bg1: "#15241c",
  bg2: "#1c3026",
  ink: "#f3efe4",
  muted: "#b7c4b8",
  gold: "#d4a574",
  goldSoft: "rgba(212, 165, 116, 0.35)",
  forest: "#2f5d45",
  line: "rgba(212, 165, 116, 0.45)",
};

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function paintBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, COLORS.bg0);
  gradient.addColorStop(0.45, COLORS.bg1);
  gradient.addColorStop(1, COLORS.bg2);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.2, h * 0.12, 20, w * 0.2, h * 0.12, w * 0.55);
  glow.addColorStop(0, "rgba(212, 165, 116, 0.16)");
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const inset = Math.round(w * 0.035);
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = Math.max(2, Math.round(w * 0.004));
  roundRect(ctx, inset, inset, w - inset * 2, h - inset * 2, Math.round(w * 0.035));
  ctx.stroke();
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    size: number;
    color?: string;
    weight?: string;
    align?: CanvasTextAlign;
    maxWidth?: number;
    italic?: boolean;
  },
) {
  ctx.fillStyle = opts.color ?? COLORS.ink;
  ctx.textAlign = opts.align ?? "left";
  ctx.textBaseline = "alphabetic";
  const style = opts.italic ? "italic" : "normal";
  ctx.font = `${style} ${opts.weight ?? "600"} ${opts.size}px Georgia, "Times New Roman", serif`;
  ctx.fillText(text, x, y, opts.maxWidth);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string,
  maxLines = 3,
) {
  ctx.font = font;
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s+\S*$/, "")}…`;
  }
  return lines;
}

function loadImageElement(url: string, cors: boolean): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (cors) img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";
    const timer = window.setTimeout(() => resolve(null), 8000);
    img.onload = () => {
      window.clearTimeout(timer);
      if (img.naturalWidth > 0) resolve(img);
      else resolve(null);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

type ShareImage = HTMLImageElement | ImageBitmap;

function imageSize(img: ShareImage) {
  if ("naturalWidth" in img) {
    return { width: img.naturalWidth, height: img.naturalHeight };
  }
  return { width: img.width, height: img.height };
}

/** Load a photo for canvas export — prefer blob→ImageBitmap so Commons stays CORS-safe. */
async function loadImage(url: string): Promise<ShareImage | null> {
  if (!url || typeof Image === "undefined") return null;
  if (url.startsWith("/")) return loadImageElement(url, false);
  try {
    const response = await fetch(url, { mode: "cors", referrerPolicy: "no-referrer" });
    if (response.ok) {
      const blob = await response.blob();
      if (blob.type.startsWith("image/") || blob.size > 0) {
        if (typeof createImageBitmap === "function") {
          try {
            return await createImageBitmap(blob);
          } catch {
            // fall through to object-URL image
          }
        }
        const objectUrl = URL.createObjectURL(blob);
        const img = await loadImageElement(objectUrl, false);
        // Keep bitmap decoded; revoke after a tick so drawImage can use it.
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
        if (img) return img;
      }
    }
  } catch {
    // fall through to direct image element
  }
  return loadImageElement(url, true);
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: ShareImage,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const { width: iw, height: ih } = imageSize(img);
  if (!iw || !ih) return;
  ctx.save();
  roundRect(ctx, x, y, w, h, radius);
  ctx.clip();
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
  ctx.strokeStyle = COLORS.goldSoft;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, radius);
  ctx.stroke();
}

function drawPlaceholder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  ctx.fillStyle = COLORS.forest;
  roundRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.strokeStyle = COLORS.goldSoft;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, radius);
  ctx.stroke();
  drawText(ctx, "♣", x + w / 2, y + h / 2 + Math.round(h * 0.08), {
    size: Math.round(h * 0.28),
    color: COLORS.gold,
    align: "center",
    weight: "400",
  });
}

async function renderGameCard(
  ctx: CanvasRenderingContext2D,
  payload: GameSharePayload,
  copy: ShareCardCopy,
  w: number,
  h: number,
) {
  paintBackground(ctx, w, h);
  const pad = Math.round(w * 0.08);
  const story = h / w > 1.2;
  let y = pad + Math.round(h * (story ? 0.08 : 0.02));

  drawText(ctx, payload.eyebrow.toUpperCase(), pad, y, {
    size: Math.round(w * 0.032),
    color: COLORS.gold,
    weight: "700",
    maxWidth: w - pad * 2,
  });
  y += Math.round(w * 0.07);

  drawText(ctx, payload.title, pad, y, {
    size: Math.round(w * 0.078),
    weight: "700",
    maxWidth: w - pad * 2,
  });
  y += Math.round(w * 0.1);

  // Rank badge
  const badgeH = Math.round(w * 0.11);
  const badgeW = Math.min(w - pad * 2, Math.round(w * 0.72));
  ctx.fillStyle = "rgba(47, 93, 69, 0.55)";
  roundRect(ctx, pad, y, badgeW, badgeH, Math.round(badgeH / 2));
  ctx.fill();
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  roundRect(ctx, pad, y, badgeW, badgeH, Math.round(badgeH / 2));
  ctx.stroke();
  drawText(ctx, payload.rank, pad + Math.round(badgeW / 2), y + Math.round(badgeH * 0.66), {
    size: Math.round(w * 0.045),
    color: COLORS.gold,
    align: "center",
    weight: "700",
    maxWidth: badgeW - 40,
  });
  y += badgeH + Math.round(w * 0.06);

  const starLine = `${"★".repeat(Math.max(0, Math.min(3, payload.stars)))}${"☆".repeat(
    Math.max(0, 3 - payload.stars),
  )}`;
  drawText(ctx, starLine, pad, y, {
    size: Math.round(w * 0.055),
    color: COLORS.gold,
    weight: "400",
  });
  y += Math.round(w * 0.07);

  const stats: string[] = [];
  if (payload.scoreLine) stats.push(payload.scoreLine);
  if (payload.moves != null) stats.push(`${copy.moves}: ${payload.moves}`);
  if (payload.streak != null) stats.push(`${copy.streak}: ${payload.streak}`);
  if (stats.length) {
    drawText(ctx, stats.join("  ·  "), pad, y, {
      size: Math.round(w * 0.034),
      color: COLORS.muted,
      weight: "500",
      maxWidth: w - pad * 2,
    });
    y += Math.round(w * 0.07);
  }

  const thumbs = payload.fruits.slice(0, 3);
  if (thumbs.length) {
    const gap = Math.round(w * 0.025);
    const size = Math.round((w - pad * 2 - gap * (thumbs.length - 1)) / Math.max(3, thumbs.length));
    const images = await Promise.all(thumbs.map((fruit) => loadImage(fruit.imageUrl)));
    for (let i = 0; i < thumbs.length; i += 1) {
      const x = pad + i * (size + gap);
      const img = images[i];
      if (img) drawCover(ctx, img, x, y, size, size, Math.round(size * 0.14));
      else drawPlaceholder(ctx, x, y, size, size, Math.round(size * 0.14));
      drawText(ctx, thumbs[i].name, x + size / 2, y + size + Math.round(w * 0.04), {
        size: Math.round(w * 0.026),
        color: COLORS.muted,
        align: "center",
        maxWidth: size,
        weight: "500",
      });
    }
    y += size + Math.round(w * 0.09);
  }

  drawText(ctx, payload.brand, w / 2, h - pad * 0.55, {
    size: Math.round(w * 0.032),
    color: COLORS.gold,
    align: "center",
    weight: "600",
  });
}

async function renderDiscoveryCard(
  ctx: CanvasRenderingContext2D,
  payload: DiscoverySharePayload,
  copy: ShareCardCopy,
  w: number,
  h: number,
) {
  paintBackground(ctx, w, h);
  const pad = Math.round(w * 0.08);
  const story = h / w > 1.2;
  let y = pad + Math.round(h * (story ? 0.06 : 0.015));

  drawText(ctx, "EXOTIMAP", pad, y, {
    size: Math.round(w * 0.03),
    color: COLORS.gold,
    weight: "700",
  });
  y += Math.round(w * 0.045);

  const photoSize = Math.round(w * (story ? 0.72 : 0.62));
  const photoX = (w - photoSize) / 2;
  const img = payload.imageUrl ? await loadImage(payload.imageUrl) : null;
  if (img) drawCover(ctx, img, photoX, y, photoSize, photoSize, Math.round(w * 0.04));
  else drawPlaceholder(ctx, photoX, y, photoSize, photoSize, Math.round(w * 0.04));
  y += photoSize + Math.round(w * 0.07);

  const nameFont = `700 ${Math.round(w * 0.058)}px Georgia, "Times New Roman", serif`;
  const nameLines = wrapLines(ctx, payload.commonName, w - pad * 2, nameFont, 2);
  for (const line of nameLines) {
    drawText(ctx, line, pad, y, {
      size: Math.round(w * 0.058),
      weight: "700",
      maxWidth: w - pad * 2,
    });
    y += Math.round(w * 0.065);
  }

  drawText(ctx, payload.scientificName, pad, y, {
    size: Math.round(w * 0.036),
    color: COLORS.muted,
    italic: true,
    weight: "400",
    maxWidth: w - pad * 2,
  });
  y += Math.round(w * 0.06);

  if (payload.family) {
    drawText(ctx, `${copy.family}: ${payload.family}`, pad, y, {
      size: Math.round(w * 0.032),
      color: COLORS.ink,
      weight: "500",
      maxWidth: w - pad * 2,
    });
    y += Math.round(w * 0.05);
  }
  if (payload.origin) {
    const originFont = `500 ${Math.round(w * 0.03)}px Georgia, "Times New Roman", serif`;
    const lines = wrapLines(ctx, `${copy.origin}: ${payload.origin}`, w - pad * 2, originFont, 2);
    for (const line of lines) {
      drawText(ctx, line, pad, y, {
        size: Math.round(w * 0.03),
        color: COLORS.muted,
        weight: "500",
        maxWidth: w - pad * 2,
      });
      y += Math.round(w * 0.042);
    }
  }

  drawText(ctx, payload.brand, w / 2, h - pad * 0.55, {
    size: Math.round(w * 0.032),
    color: COLORS.gold,
    align: "center",
    weight: "600",
  });
}

export async function renderShareCard(
  payload: ShareCardPayload,
  format: ShareCardFormat,
  copy: ShareCardCopy,
): Promise<{ canvas: HTMLCanvasElement; blob: Blob }> {
  const { w, h } = SHARE_SIZES[format];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  if (payload.kind === "game") await renderGameCard(ctx, payload, copy, w, h);
  else await renderDiscoveryCard(ctx, payload, copy, w, h);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (value) => (value ? resolve(value) : reject(new Error("PNG export failed"))),
      "image/png",
      0.95,
    );
  });
  return { canvas, blob };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function shareBlobWithFallback(opts: {
  blob: Blob;
  filename: string;
  title: string;
  text: string;
  url: string;
}): Promise<"shared" | "copied" | "failed"> {
  const file = new File([opts.blob], opts.filename, { type: "image/png" });
  try {
    const nav = navigator as Navigator & {
      canShare?: (data?: ShareData) => boolean;
    };
    if (nav.share) {
      const dataWithFile: ShareData = {
        files: [file],
        title: opts.title,
        text: opts.text,
        url: opts.url,
      };
      if (!nav.canShare || nav.canShare(dataWithFile)) {
        await nav.share(dataWithFile);
        return "shared";
      }
      await nav.share({ title: opts.title, text: `${opts.text}\n${opts.url}`, url: opts.url });
      return "shared";
    }
  } catch (error) {
    if ((error as { name?: string } | null)?.name === "AbortError") return "failed";
  }
  try {
    await navigator.clipboard.writeText(`${opts.text}\n${opts.url}`);
    return "copied";
  } catch {
    return "failed";
  }
}
