/**
 * Fast, anti-aliased flood fill bounded by a crisp black-and-white line-art mask.
 * Because the line-art image sits ON TOP via `mix-blend-multiply`, expanding fills
 * by 1px into light-gray anti-aliased edge pixels completely eliminates white halos!
 */

export interface LineArtMask {
  width: number;
  height: number;
  /** 1 = solid dark outline barrier, 0 = fillable region */
  barrier: Uint8Array;
  /** Total count of fillable pixels (for progress %) */
  fillableTotal: number;
}

export async function buildLineArtMask(
  imageUrl: string,
  width: number,
  height: number,
  threshold = 175,
  closeGapRadius = 0,
): Promise<LineArtMask> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Gagal memuat gambar garis"));
    img.src = imageUrl;
  });

  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Canvas context unavailable");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const data = ctx.getImageData(0, 0, width, height).data;
  const total = width * height;
  let barrier = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const lum = data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114;
    barrier[i] = lum < threshold ? 1 : 0;
  }

  // Optional morphological closing (dilate then erode) bridges small dashes in tracing outlines
  // ONLY inside the invisible flood-fill mask without changing the displayed artwork!
  if (closeGapRadius > 0) {
    const r = closeGapRadius;
    const dilated = new Uint8Array(total);
    for (let y = 0; y < height; y++) {
      const yMin = Math.max(0, y - r);
      const yMax = Math.min(height - 1, y + r);
      for (let x = 0; x < width; x++) {
        if (barrier[y * width + x] === 1) {
          dilated[y * width + x] = 1;
          continue;
        }
        const xMin = Math.max(0, x - r);
        const xMax = Math.min(width - 1, x + r);
        let hit = 0;
        for (let ny = yMin; ny <= yMax && !hit; ny += 2) {
          const rowOff = ny * width;
          for (let nx = xMin; nx <= xMax; nx += 2) {
            if (barrier[rowOff + nx] === 1) {
              hit = 1;
              break;
            }
          }
        }
        dilated[y * width + x] = hit;
      }
    }

    const closed = new Uint8Array(total);
    for (let y = 0; y < height; y++) {
      const yMin = Math.max(0, y - r);
      const yMax = Math.min(height - 1, y + r);
      for (let x = 0; x < width; x++) {
        if (dilated[y * width + x] === 0) {
          closed[y * width + x] = 0;
          continue;
        }
        const xMin = Math.max(0, x - r);
        const xMax = Math.min(width - 1, x + r);
        let keep = 1;
        for (let ny = yMin; ny <= yMax && keep; ny += 2) {
          const rowOff = ny * width;
          for (let nx = xMin; nx <= xMax; nx += 2) {
            if (dilated[rowOff + nx] === 0) {
              keep = 0;
              break;
            }
          }
        }
        closed[y * width + x] = keep;
      }
    }
    barrier = closed;
  }

  let fillableTotal = 0;
  for (let i = 0; i < total; i++) {
    if (barrier[i] === 0) fillableTotal++;
  }

  return { width, height, barrier, fillableTotal };
}

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b, 255];
  }
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b, 255];
}

/**
 * Flood fills an enclosed region on `ctx` starting at `(startX, startY)`.
 * Passing `erase = true` (or hex `#FFFFFF`) clears the region to transparent.
 * Returns `true` if at least one pixel changed.
 */
export function floodFillCanvas(
  ctx: CanvasRenderingContext2D,
  mask: LineArtMask,
  startX: number,
  startY: number,
  hexColor: string,
  erase = false,
): boolean {
  const { width, height, barrier } = mask;
  const sx = Math.max(0, Math.min(width - 1, Math.floor(startX)));
  const sy = Math.max(0, Math.min(height - 1, Math.floor(startY)));

  // If user tapped directly on a thick black line, search tiny 3x3..5x5 neighborhood for nearest white pixel
  let seedIdx = sy * width + sx;
  if (barrier[seedIdx] === 1) {
    let found = -1;
    for (let rad = 1; rad <= 4 && found < 0; rad++) {
      for (let dy = -rad; dy <= rad && found < 0; dy++) {
        for (let dx = -rad; dx <= rad && found < 0; dx++) {
          const nx = sx + dx;
          const ny = sy + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            const idx = ny * width + nx;
            if (barrier[idx] === 0) found = idx;
          }
        }
      }
    }
    if (found < 0) return false;
    seedIdx = found;
  }

  const shouldErase = erase || hexColor.toUpperCase() === "#FFFFFF";
  const [tr, tg, tb, ta] = shouldErase ? [0, 0, 0, 0] : hexToRgba(hexColor);

  const imgData = ctx.getImageData(0, 0, width, height);
  const px = imgData.data;

  // Quick exit if seed pixel already matches exact target RGBA
  const sp = seedIdx * 4;
  if (px[sp] === tr && px[sp + 1] === tg && px[sp + 2] === tb && px[sp + 3] === ta) {
    return false;
  }

  const visited = new Uint8Array(width * height);
  const filledEdge: number[] = [];
  const stack = new Int32Array(width * height);
  let top = 0;

  stack[top++] = seedIdx;
  visited[seedIdx] = 1;
  let changed = 0;

  while (top > 0) {
    const idx = stack[--top];
    const p = idx * 4;

    px[p] = tr;
    px[p + 1] = tg;
    px[p + 2] = tb;
    px[p + 3] = ta;
    changed++;

    const x = idx % width;
    const y = (idx - x) / width;

    // 4-neighbor expansion strictly stopped by dark outline barrier
    if (x > 0) {
      const n = idx - 1;
      if (barrier[n] === 0) {
        if (!visited[n]) {
          visited[n] = 1;
          stack[top++] = n;
        }
      } else {
        filledEdge.push(n);
      }
    }
    if (x < width - 1) {
      const n = idx + 1;
      if (barrier[n] === 0) {
        if (!visited[n]) {
          visited[n] = 1;
          stack[top++] = n;
        }
      } else {
        filledEdge.push(n);
      }
    }
    if (y > 0) {
      const n = idx - width;
      if (barrier[n] === 0) {
        if (!visited[n]) {
          visited[n] = 1;
          stack[top++] = n;
        }
      } else {
        filledEdge.push(n);
      }
    }
    if (y < height - 1) {
      const n = idx + width;
      if (barrier[n] === 0) {
        if (!visited[n]) {
          visited[n] = 1;
          stack[top++] = n;
        }
      } else {
        filledEdge.push(n);
      }
    }
  }

  // Seal 1px anti-aliased fringe into barrier edges so zero white halos show under multiply blend
  for (let i = 0; i < filledEdge.length; i++) {
    const eIdx = filledEdge[i];
    const ep = eIdx * 4;
    px[ep] = tr;
    px[ep + 1] = tg;
    px[ep + 2] = tb;
    px[ep + 3] = ta;
  }

  ctx.putImageData(imgData, 0, 0);
  return changed > 0;
}

/**
 * Estimates percentage (0–100) of fillable white area that has been colored.
 */
export function computeRasterCoverage(
  ctx: CanvasRenderingContext2D,
  mask: LineArtMask,
): number {
  const { width, height, barrier, fillableTotal } = mask;
  if (fillableTotal <= 0) return 0;
  const data = ctx.getImageData(0, 0, width, height).data;
  let colored = 0;
  let sampledFillable = 0;
  const step = 4; // Sample every 4th pixel for instant speed
  for (let i = 0; i < width * height; i += step) {
    if (barrier[i] === 0) {
      sampledFillable++;
      if (data[i * 4 + 3] > 20) colored++;
    }
  }
  if (sampledFillable === 0) return 0;
  return Math.min(100, Math.round((colored / sampledFillable) * 100));
}
