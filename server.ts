import "dotenv/config";
import express, { type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

const VALID_CATEGORIES = new Set([
  "hewan",
  "dinosaurus",
  "kendaraan",
  "buah",
  "sayuran",
  "pemandangan",
  "bangunan",
  "kartun",
  "laut",
  "profesi",
  "benda",
  "islami",
]);

const VALID_DIFFICULTIES = new Set(["mudah", "sedang", "sulit"]);
const VALID_TAGS = new Set(["path", "circle", "ellipse", "rect", "polygon"]);
const VALID_ATTR_KEYS = new Set([
  "d",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x",
  "y",
  "width",
  "height",
  "points",
  "transform",
  "strokeWidth",
  "strokeLinecap",
  "strokeLinejoin",
]);

interface RawShape {
  id?: unknown;
  label?: unknown;
  tag?: unknown;
  d?: unknown;
  cx?: unknown;
  cy?: unknown;
  r?: unknown;
  rx?: unknown;
  ry?: unknown;
  x?: unknown;
  y?: unknown;
  width?: unknown;
  height?: unknown;
  points?: unknown;
  transform?: unknown;
  strokeWidth?: unknown;
  kind?: unknown;
}

interface SanitizedShape {
  id: string;
  label: string;
  tag: "path" | "circle" | "ellipse" | "rect" | "polygon";
  attrs: Record<string, string | number>;
}

interface SanitizedDecoration {
  tag: "path" | "circle" | "ellipse" | "rect" | "polygon";
  attrs: Record<string, string | number>;
  filled?: boolean;
}

const SAFE_PATH_REGEX = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s+\-eE]+$/;
const SAFE_POINTS_REGEX = /^[0-9.,\s+\-]+$/;
const SAFE_TRANSFORM_REGEX = /^(translate|rotate|scale)\([0-9.,\s+\-]+\)(\s+(translate|rotate|scale)\([0-9.,\s+\-]+\))*$/;

function toFiniteNumber(val: unknown): number | null {
  const num = typeof val === "number" ? val : typeof val === "string" ? Number(val) : NaN;
  if (!Number.isFinite(num)) return null;
  if (num < -2000 || num > 3000) return null;
  return Math.round(num * 100) / 100;
}

function sanitizeAttrs(tag: string, raw: RawShape): Record<string, string | number> | null {
  const attrs: Record<string, string | number> = {};

  if (tag === "path") {
    if (typeof raw.d !== "string") return null;
    const d = raw.d.trim();
    if (d.length < 4 || d.length > 6000 || !SAFE_PATH_REGEX.test(d)) return null;
    attrs.d = d;
  } else if (tag === "circle") {
    const cx = toFiniteNumber(raw.cx);
    const cy = toFiniteNumber(raw.cy);
    const r = toFiniteNumber(raw.r);
    if (cx === null || cy === null || r === null || r <= 0 || r > 500) return null;
    attrs.cx = cx;
    attrs.cy = cy;
    attrs.r = r;
  } else if (tag === "ellipse") {
    const cx = toFiniteNumber(raw.cx);
    const cy = toFiniteNumber(raw.cy);
    const rx = toFiniteNumber(raw.rx);
    const ry = toFiniteNumber(raw.ry);
    if (cx === null || cy === null || rx === null || ry === null || rx <= 0 || ry <= 0) return null;
    attrs.cx = cx;
    attrs.cy = cy;
    attrs.rx = rx;
    attrs.ry = ry;
  } else if (tag === "rect") {
    const x = toFiniteNumber(raw.x);
    const y = toFiniteNumber(raw.y);
    const width = toFiniteNumber(raw.width);
    const height = toFiniteNumber(raw.height);
    if (x === null || y === null || width === null || height === null || width <= 0 || height <= 0) {
      return null;
    }
    attrs.x = x;
    attrs.y = y;
    attrs.width = width;
    attrs.height = height;
    const rx = toFiniteNumber(raw.rx);
    if (rx !== null && rx >= 0 && rx <= 200) attrs.rx = rx;
  } else if (tag === "polygon") {
    if (typeof raw.points !== "string") return null;
    const points = raw.points.trim();
    if (points.length < 5 || points.length > 2000 || !SAFE_POINTS_REGEX.test(points)) return null;
    attrs.points = points;
  } else {
    return null;
  }

  if (typeof raw.transform === "string" && raw.transform.trim().length > 0) {
    const tf = raw.transform.trim();
    if (tf.length <= 160 && SAFE_TRANSFORM_REGEX.test(tf)) {
      attrs.transform = tf;
    }
  }

  const sw = toFiniteNumber(raw.strokeWidth);
  if (sw !== null && sw >= 1 && sw <= 16) {
    attrs.strokeWidth = sw;
  }

  // Defensive allowlist filter
  const clean: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (VALID_ATTR_KEYS.has(k)) clean[k] = v;
  }
  return clean;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const retryable = msg.includes("503") || msg.includes("UNAVAILABLE") || msg.includes("ECONNRESET");
      if (!retryable || attempt === maxAttempts) break;
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  throw lastError;
}

const SYSTEM_INSTRUCTION = `Kamu adalah ilustrator buku mewarnai anak profesional yang menggambar menggunakan SVG vektor bersih.
Tugasmu adalah membuat gambar mewarnai hitam-putih lucu dan rapi untuk anak usia 3–10 tahun di dalam kanvas viewBox="0 0 800 600".

ATURAN WAJIB:
1. Semua bagian gambar yang bisa diwarnai HARUS masuk ke dalam array "regions".
2. Setiap region adalah bentuk TERTUTUP yang terpisah (tag: "path", "circle", "ellipse", "rect", atau "polygon"), sehingga ketika anak mengeklik telinga kelinci, HANYA telinga tersebut yang berubah warna.
3. Untuk "path" di dalam "regions", selalu tutup jalur dengan "Z" di akhir!
4. Susun urutan layer dari belakang ke depan (painter's algorithm): misalnya latar awan/matahari/bukit dulu, lalu badan/ekor, lalu kepala/telinga, lalu pakaian/aksesori di depan.
5. Jangan pernah menambahkan bayangan abu-abu, gradien, atau warna. Semua region nanti diisi putih bersih oleh aplikasi dengan garis luar hitam tebal.
6. Buat proporsi yang jelas, besar, sederhana, imut, dan memenuhi area tengah kanvas (x: 80..720, y: 60..540).
7. Gunakan antara 10 sampai 24 region tertutup yang bermakna dan mudah diklik anak.
8. Tambahkan detail wajah/garis halus (seperti titik mata, senyum kecil, kumis, garis tekstur sederhana) di array "decorations" dengan kind="dot" (bulatan hitam kecil terisi untuk mata/hidung) atau kind="line" (garis senyum/detail hitam tidak diisi).
9. Pilih category yang paling cocok dari: hewan, dinosaurus, kendaraan, buah, sayuran, pemandangan, bangunan, kartun, laut, profesi, benda, islami.
10. Pilih difficulty: mudah (10–13 region besar), sedang (14–18 region), sulit (19–24 region).
11. Buat "title" singkat yang ceria dalam Bahasa Indonesia (maks 4 kata).
12. Hindari bentuk teks/huruf di dalam SVG.`;

const SHAPE_PROPERTIES = {
  type: "object",
  properties: {
    id: { type: "string", description: "Unique short kebab-case id, e.g. telinga-kiri" },
    label: { type: "string", description: "Nama singkat bagian dalam Bahasa Indonesia, e.g. Telinga Kiri" },
    tag: { type: "string", enum: ["path", "circle", "ellipse", "rect", "polygon"] },
    d: { type: "string", description: "SVG path data for tag=path (must end with Z for regions)" },
    cx: { type: "number" },
    cy: { type: "number" },
    r: { type: "number" },
    rx: { type: "number" },
    ry: { type: "number" },
    x: { type: "number" },
    y: { type: "number" },
    width: { type: "number" },
    height: { type: "number" },
    points: { type: "string", description: "Space-separated x,y pairs for tag=polygon" },
    transform: { type: "string", description: "Optional translate/rotate/scale transform" },
  },
  required: ["id", "label", "tag"],
};

const DECORATION_PROPERTIES = {
  type: "object",
  properties: {
    tag: { type: "string", enum: ["path", "circle", "ellipse", "rect", "polygon"] },
    kind: { type: "string", enum: ["dot", "line"], description: "dot for filled small black eyes/nose, line for open strokes like smiles" },
    d: { type: "string" },
    cx: { type: "number" },
    cy: { type: "number" },
    r: { type: "number" },
    rx: { type: "number" },
    ry: { type: "number" },
    x: { type: "number" },
    y: { type: "number" },
    width: { type: "number" },
    height: { type: "number" },
    points: { type: "string" },
    transform: { type: "string" },
  },
  required: ["tag", "kind"],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/generate-coloring", async (req: Request, res: Response) => {
    const rawPrompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
    const preferredDifficulty =
      typeof req.body?.difficulty === "string" && VALID_DIFFICULTIES.has(req.body.difficulty)
        ? req.body.difficulty
        : undefined;

    if (rawPrompt.length < 3) {
      res.status(400).json({ error: "Tuliskan deskripsi gambar minimal 3 karakter." });
      return;
    }
    if (rawPrompt.length > 300) {
      res.status(400).json({ error: "Deskripsi gambar terlalu panjang (maksimal 300 karakter)." });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Fitur AI Generator belum memiliki GEMINI_API_KEY aktif. Silakan cek pengaturan Secrets.",
      });
      return;
    }

    const userPrompt = preferredDifficulty
      ? `Buatkan gambar mewarnai SVG anak dengan tingkat kesulitan "${preferredDifficulty}" berdasarkan permintaan: "${rawPrompt}". Pastikan semua bentuk tertutup rapi di area 800x600.`
      : `Buatkan gambar mewarnai SVG anak berdasarkan permintaan: "${rawPrompt}". Pastikan semua bentuk tertutup rapi di area 800x600.`;

    try {
      const interaction = await generateWithRetry(() =>
        ai.interactions.create({
          model: "gemini-helium",
          system_instruction: SYSTEM_INSTRUCTION,
          input: userPrompt,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                title: { type: "string" },
                category: {
                  type: "string",
                  enum: Array.from(VALID_CATEGORIES),
                },
                difficulty: {
                  type: "string",
                  enum: ["mudah", "sedang", "sulit"],
                },
                regions: {
                  type: "array",
                  items: SHAPE_PROPERTIES,
                },
                decorations: {
                  type: "array",
                  items: DECORATION_PROPERTIES,
                },
              },
              required: ["title", "category", "difficulty", "regions"],
            },
          },
        }),
      );

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({ error: "AI tidak mengembalikan data gambar. Silakan coba lagi." });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        res.status(502).json({ error: "Format gambar dari AI kurang lengkap. Coba ulangi perintahmu." });
        return;
      }

      const rawRegions = Array.isArray(parsed.regions) ? (parsed.regions as RawShape[]) : [];
      const seenIds = new Set<string>();
      const regions: SanitizedShape[] = [];

      for (let i = 0; i < rawRegions.length && regions.length < 36; i++) {
        const item = rawRegions[i];
        if (!item || typeof item.tag !== "string" || !VALID_TAGS.has(item.tag)) continue;

        // Guarantee closed paths for fillable regions
        const adjusted: RawShape = { ...item };
        if (item.tag === "path" && typeof adjusted.d === "string") {
          const trimmed = adjusted.d.trim();
          if (!/[zZ]\s*$/.test(trimmed)) {
            adjusted.d = `${trimmed} Z`;
          }
        }

        const attrs = sanitizeAttrs(item.tag, adjusted);
        if (!attrs) continue;

        const baseId =
          typeof item.id === "string"
            ? item.id.toLowerCase().replace(/[^a-z0-9-_]/g, "").slice(0, 32)
            : `area-${i + 1}`;
        let uniqueId = baseId || `area-${i + 1}`;
        let suffix = 2;
        while (seenIds.has(uniqueId)) {
          uniqueId = `${baseId || "area"}-${suffix++}`;
        }
        seenIds.add(uniqueId);

        const label =
          typeof item.label === "string" && item.label.trim().length > 0
            ? item.label.trim().slice(0, 40)
            : `Bagian ${regions.length + 1}`;

        regions.push({
          id: uniqueId,
          label,
          tag: item.tag as SanitizedShape["tag"],
          attrs,
        });
      }

      if (regions.length < 4) {
        res.status(502).json({
          error: "Gambar yang dihasilkan terlalu sederhana. Coba jelaskan objek lebih jelas, misalnya 'kelinci lucu makan wortel di taman'.",
        });
        return;
      }

      const rawDecorations = Array.isArray(parsed.decorations) ? (parsed.decorations as RawShape[]) : [];
      const decorations: SanitizedDecoration[] = [];
      for (let i = 0; i < rawDecorations.length && decorations.length < 30; i++) {
        const item = rawDecorations[i];
        if (!item || typeof item.tag !== "string" || !VALID_TAGS.has(item.tag)) continue;
        const attrs = sanitizeAttrs(item.tag, item);
        if (!attrs) continue;
        decorations.push({
          tag: item.tag as SanitizedDecoration["tag"],
          attrs,
          filled: item.kind === "dot",
        });
      }

      const title =
        typeof parsed.title === "string" && parsed.title.trim().length > 0
          ? parsed.title.trim().slice(0, 48)
          : "Kreasi AI";
      const category =
        typeof parsed.category === "string" && VALID_CATEGORIES.has(parsed.category)
          ? parsed.category
          : "kartun";
      const difficulty =
        preferredDifficulty ||
        (typeof parsed.difficulty === "string" && VALID_DIFFICULTIES.has(parsed.difficulty)
          ? parsed.difficulty
          : "mudah");

      res.json({
        page: {
          id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title,
          category,
          difficulty,
          viewBox: "0 0 800 600",
          isAI: true,
          prompt: rawPrompt,
          regions,
          decorations,
          createdAt: Date.now(),
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
        res.status(429).json({
          error: "Batas pemakaian AI sementara penuh. Tunggu sebentar lalu coba lagi ya.",
        });
        return;
      }
      if (msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED") || msg.includes("403")) {
        res.status(403).json({
          error: "Kunci API Gemini belum valid atau belum diatur. Periksa panel Settings > Secrets.",
        });
        return;
      }
      res.status(500).json({
        error: "Maaf, gagal membuat gambar AI saat ini. Silakan coba lagi.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kids Coloring World listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
