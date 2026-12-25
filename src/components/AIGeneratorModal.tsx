import React, { useState } from "react";
import { Loader2, Sparkles, Wand2, X } from "lucide-react";
import { CATEGORY_LABEL_MAP, DIFFICULTY_LABEL_MAP, type ColoringPage, type Difficulty } from "../types/coloring";
import { soundEngine } from "../utils/sound";
import { ColoringSvg } from "./ColoringSvg";

interface AIGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  onGenerated: (page: ColoringPage) => void;
  onOpenEditor: (page: ColoringPage) => void;
}

const EXAMPLE_PROMPTS = [
  "Kelinci lucu sedang makan wortel di taman",
  "Kucing memakai topi astronot di luar angkasa",
  "Kapal layar lucu di laut dengan ikan",
  "Kue ulang tahun besar dengan buah stroberi",
  "Jerapah tersenyum di samping pohon palem",
];

export const AIGeneratorModal: React.FC<AIGeneratorModalProps> = ({
  open,
  onClose,
  onGenerated,
  onOpenEditor,
}) => {
  const [prompt, setPrompt] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("mudah");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultPage, setResultPage] = useState<ColoringPage | null>(null);

  if (!open) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = prompt.trim();
    if (clean.length < 3) {
      setError("Tuliskan ide gambar minimal 3 karakter ya.");
      return;
    }

    setLoading(true);
    setError(null);
    setResultPage(null);
    soundEngine.playClick();

    try {
      const res = await fetch("/api/generate-coloring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: clean, difficulty }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Maaf, gagal membuat gambar AI. Silakan coba lagi.");
        return;
      }

      if (data?.page && Array.isArray(data.page.regions)) {
        const page = data.page as ColoringPage;
        setResultPage(page);
        onGenerated(page);
        soundEngine.playCelebration();
      } else {
        setError("Data gambar belum lengkap. Silakan coba perintah yang lebih jelas.");
      }
    } catch {
      setError("Koneksi terganggu. Periksa jaringan lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-sky-950/50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-gen-title"
      onClick={onClose}
    >
      <div
        className="toy-card rounded-3xl max-w-2xl w-full p-5 sm:p-7 animate-pop-in relative my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="btn-3d btn-3d-white rounded-xl p-2 absolute top-4 right-4 cursor-pointer"
          aria-label="Tutup"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pr-12">
          <div className="flex items-center gap-2.5 text-pink-600 font-display font-bold text-sm">
            <Sparkles className="w-5 h-5" />
            <span>AI Coloring Book Generator</span>
          </div>
          <h2 id="ai-gen-title" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Gambar Ajaib dari Imajinasimu
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            Ketik gambar yang ingin kamu warnai. Sistem akan membuat outline SVG hitam-putih dengan area tertutup yang bisa langsung diwarnai!
          </p>
        </div>

        <form onSubmit={handleGenerate} className="mt-5 space-y-4">
          <div>
            <label htmlFor="ai-prompt" className="block text-sm font-bold text-slate-700 mb-1.5">
              Mau gambar apa hari ini?
            </label>
            <textarea
              id="ai-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={2}
              maxLength={300}
              placeholder='Contoh: "Buatkan gambar kelinci sedang makan wortel"'
              className="w-full rounded-2xl border-2 border-sky-200 focus:border-sky-500 focus:outline-none p-3.5 text-sm sm:text-base text-slate-900 bg-sky-50/40 resize-none"
            />
          </div>

          {/* Quick Idea Suggestions */}
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_PROMPTS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPrompt(item);
                }}
                className="text-xs font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-xl px-3 py-1.5 transition-colors cursor-pointer"
              >
                {item}
              </button>
            ))}
          </div>

          {/* Difficulty Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-700">Tingkat:</span>
              <div className="flex items-center gap-1 p-1 bg-sky-100 rounded-xl">
                {(["mudah", "sedang", "sulit"] as Difficulty[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      difficulty === level
                        ? "bg-white text-sky-900 shadow-sm"
                        : "text-sky-700 hover:text-sky-900"
                    }`}
                  >
                    {DIFFICULTY_LABEL_MAP[level]}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-3d btn-3d-pink rounded-2xl px-5 py-3 flex items-center gap-2 text-sm sm:text-base font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Sedang Menggambar...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  <span>Buat Gambar SVG</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 rounded-2xl bg-rose-50 border-2 border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">
            {error}
          </div>
        )}

        {resultPage && (
          <div className="mt-6 pt-5 border-t-2 border-sky-100 animate-pop-in">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-6 bg-white border-2 border-sky-200 rounded-2xl overflow-hidden aspect-[4/3]">
                <ColoringSvg page={resultPage} className="w-full h-full block" />
              </div>
              <div className="sm:col-span-6 space-y-2.5">
                <p className="text-xs font-bold text-emerald-700">Berhasil ditambahkan ke Galeri!</p>
                <h3 className="font-display text-xl font-bold text-slate-900">{resultPage.title}</h3>
                <p className="text-sm text-slate-600">
                  {CATEGORY_LABEL_MAP[resultPage.category]} · {DIFFICULTY_LABEL_MAP[resultPage.difficulty]} · {resultPage.regions.length} area tertutup
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onOpenEditor(resultPage);
                    onClose();
                  }}
                  className="btn-3d btn-3d-coral rounded-2xl px-5 py-3 w-full sm:w-auto font-bold text-base cursor-pointer mt-2"
                >
                  Warnai Sekarang!
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
