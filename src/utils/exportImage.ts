import type { ColoringDecoration, ColoringPage, ColoringRegion } from "../types/coloring";

function escapeAttr(val: string | number): string {
  return String(val)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function shapeToSvgMarkup(
  tag: ColoringRegion["tag"],
  attrs: Record<string, string | number>,
  extra: Record<string, string | number>,
): string {
  const merged = { ...attrs, ...extra };
  const attrStr = Object.entries(merged)
    .map(([k, v]) => `${k === "strokeWidth" ? "stroke-width" : k === "strokeLinecap" ? "stroke-linecap" : k === "strokeLinejoin" ? "stroke-linejoin" : k}="${escapeAttr(v)}"`)
    .join(" ");
  return `<${tag} ${attrStr} />`;
}

export function buildSvgString(
  page: ColoringPage,
  fills: Record<string, string>,
  width = 800,
  height = 600,
): string {
  const regionMarkup = page.regions
    .map((region) =>
      shapeToSvgMarkup(region.tag, region.attrs, {
        fill: fills[region.id] || "#FFFFFF",
        stroke: "#1E293B",
        strokeWidth: region.attrs.strokeWidth ?? 4,
        strokeLinejoin: "round",
        strokeLinecap: "round",
      }),
    )
    .join("");

  const decoMarkup = (page.decorations || [])
    .map((deco: ColoringDecoration) =>
      shapeToSvgMarkup(deco.tag, deco.attrs, {
        fill: deco.filled ? "#1E293B" : "none",
        stroke: deco.filled ? "none" : "#1E293B",
        strokeWidth: deco.attrs.strokeWidth ?? 3.5,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }),
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${escapeAttr(page.viewBox || "0 0 800 600")}" width="${width}" height="${height}"><rect x="0" y="0" width="800" height="600" fill="#FFFFFF" />${regionMarkup}${decoMarkup}</svg>`;
}

export async function renderCompositePng(
  page: ColoringPage,
  fills: Record<string, string>,
  freehandDataUrl: string | null,
  outWidth = 1200,
  outHeight = 900,
): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, outWidth, outHeight);

  if (page.imageUrl) {
    // Paint layer (bucket fills + freehand strokes) goes underneath the crisp line-art
    if (freehandDataUrl) {
      await new Promise<void>((resolve) => {
        const paintImg = new Image();
        paintImg.onload = () => {
          ctx.drawImage(paintImg, 0, 0, outWidth, outHeight);
          resolve();
        };
        paintImg.onerror = () => resolve();
        paintImg.src = freehandDataUrl;
      });
    }

    await new Promise<void>((resolve, reject) => {
      const lineImg = new Image();
      lineImg.crossOrigin = "anonymous";
      lineImg.onload = () => {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.drawImage(lineImg, 0, 0, outWidth, outHeight);
        ctx.restore();
        resolve();
      };
      lineImg.onerror = () => reject(new Error("Line-art image render failed"));
      lineImg.src = page.imageUrl!;
    });

    drawBrandWatermark(ctx, outWidth, outHeight);
    return canvas.toDataURL("image/png");
  }

  const svgStr = buildSvgString(page, fills, outWidth, outHeight);
  const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, outWidth, outHeight);
        resolve();
      };
      img.onerror = () => reject(new Error("SVG render failed"));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }

  if (freehandDataUrl) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, outWidth, outHeight);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = freehandDataUrl;
    });
  }

  drawBrandWatermark(ctx, outWidth, outHeight);
  return canvas.toDataURL("image/png");
}

function drawBrandWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const label = "© Kholili Digital · Kids Coloring";
  const fontSize = Math.max(10, Math.round(Math.min(width, height) * 0.022));
  ctx.save();
  ctx.font = `700 ${fontSize}px Fredoka, Nunito, system-ui, sans-serif`;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  const padX = Math.max(10, Math.round(width * 0.025));
  const padY = Math.max(8, Math.round(height * 0.018));
  const metrics = ctx.measureText(label);
  const pillW = metrics.width + fontSize * 1.1;
  const pillH = fontSize * 1.45;
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.beginPath();
  const rx = width - padX - pillW;
  const ry = height - padY - pillH;
  const rad = pillH * 0.38;
  ctx.roundRect(rx, ry, pillW, pillH, rad);
  ctx.fill();
  ctx.fillStyle = "rgba(3, 105, 161, 0.85)";
  ctx.fillText(label, width - padX - fontSize * 0.55, height - padY - fontSize * 0.22);
  ctx.restore();
}

export function triggerPngDownload(dataUrl: string, fileName: string): void {
  const safeName =
    fileName
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "") || "karya-anak";
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${safeName}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
