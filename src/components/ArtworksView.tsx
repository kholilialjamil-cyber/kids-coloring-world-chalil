import React, { useState } from "react";
import { ArrowLeft, Download, Eye, Palette, Pencil, Star, Trash2, X } from "lucide-react";
import { CATEGORY_LABEL_MAP, type SavedArtwork } from "../types/coloring";
import { triggerPngDownload } from "../utils/exportImage";
import { soundEngine } from "../utils/sound";
import { BrandLogo } from "./BrandLogo";
import { ConfirmModal } from "./ConfirmModal";

interface ArtworksViewProps {
  artworks: SavedArtwork[];
  embedded?: boolean;
  onBack: () => void;
  onOpenGallery: () => void;
  onEditArtwork: (artwork: SavedArtwork) => void;
  onDeleteArtwork: (id: string) => void;
}

export const ArtworksView: React.FC<ArtworksViewProps> = ({
  artworks,
  embedded = false,
  onBack,
  onOpenGallery,
  onEditArtwork,
  onDeleteArtwork,
}) => {
  const [previewItem, setPreviewItem] = useState<SavedArtwork | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SavedArtwork | null>(null);

  return (
    <div className={embedded ? "space-y-6" : "min-h-screen bg-gradient-to-b from-emerald-50 via-sky-50 to-white"}>
      {!embedded && (
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-xs border-b-2 border-sky-200 px-4 sm:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBack();
                }}
                className="btn-3d btn-3d-white rounded-xl p-2.5 cursor-pointer shrink-0"
                aria-label="Kembali ke beranda"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="hidden sm:block">
                <BrandLogo compact />
              </div>
              <h1 className="sm:hidden font-display font-bold text-lg text-slate-900 truncate">
                Karyaku
              </h1>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenGallery();
              }}
              className="btn-3d btn-3d-sky rounded-2xl px-4 py-2.5 flex items-center gap-2 text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-4 h-4" />
              <span>Pilih Gambar</span>
            </button>
          </div>
        </header>
      )}

      <div className={embedded ? "" : "max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8"}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Galeri Karyaku
            </h2>
            <p className="text-slate-600 mt-1 text-sm sm:text-base tabular-nums">
              {artworks.length} karya tersimpan di perangkat ini
            </p>
          </div>
          {embedded && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenGallery();
              }}
              className="btn-3d btn-3d-sky rounded-2xl px-4 py-2.5 flex items-center gap-2 text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-4 h-4" />
              <span>Pilih Gambar Baru</span>
            </button>
          )}
        </div>

        {artworks.length === 0 ? (
          <div className="mt-10 toy-card rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto">
            <Palette className="w-14 h-14 text-sky-400 mx-auto" />
            <h3 className="font-display text-2xl font-bold text-slate-900 mt-4">
              Belum Ada Karya Tersimpan
            </h3>
            <p className="text-slate-600 mt-2">
              Yuk pilih gambar lucu, warnai sesuka hatimu, lalu tekan tombol Simpan agar muncul di sini!
            </p>
            <button
              type="button"
              onClick={onOpenGallery}
              className="btn-3d btn-3d-coral rounded-2xl px-6 py-3.5 mt-6 text-base font-bold cursor-pointer"
            >
              Mulai Mewarnai
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {artworks.map((art) => (
              <div key={art.id} className="toy-card rounded-3xl overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPreviewItem(art);
                  }}
                  className="bg-white border-b-2 border-sky-100 aspect-[4/3] overflow-hidden cursor-pointer group relative"
                >
                  <img
                    src={art.thumbnailDataUrl}
                    alt={art.title}
                    className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
                  />
                </button>

                <div className="p-4 flex flex-col gap-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-lg text-slate-900 truncate">
                        {art.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 tabular-nums">
                        {CATEGORY_LABEL_MAP[art.category]} ·{" "}
                        {art.pageId.startsWith("3d-") ||
                        art.pageId.startsWith("trace-") ||
                        art.pageId.startsWith("fruit-") ||
                        art.pageId.startsWith("vehicle-") ||
                        art.pageId.startsWith("veg-") ||
                        art.pageId.startsWith("scenery-") ||
                        art.pageId.startsWith("building-") ||
                        art.pageId.startsWith("cartoon-") ||
                        art.pageId.startsWith("ocean-") ||
                        art.pageId.startsWith("prof-") ||
                        art.pageId.startsWith("obj-") ||
                        art.pageId.startsWith("islamic-") ||
                        art.pageId.startsWith("dino-")
                          ? `${art.coloredCount}% terwarnai`
                          : `${art.coloredCount}/${art.totalRegions} area`}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0 pt-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${
                            n <= art.starsEarned
                              ? "fill-amber-400 text-amber-500"
                              : "fill-slate-100 text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto grid grid-cols-4 gap-2 pt-2 border-t border-sky-100">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setPreviewItem(art);
                      }}
                      title="Lihat"
                      className="btn-3d btn-3d-white rounded-xl py-2 flex items-center justify-center cursor-pointer"
                      aria-label={`Lihat ${art.title}`}
                    >
                      <Eye className="w-4 h-4 text-sky-600" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onEditArtwork(art);
                      }}
                      title="Edit kembali"
                      className="btn-3d btn-3d-sky rounded-xl py-2 flex items-center justify-center cursor-pointer"
                      aria-label={`Edit ${art.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        triggerPngDownload(art.thumbnailDataUrl, art.title);
                      }}
                      title="Unduh PNG"
                      className="btn-3d btn-3d-mint rounded-xl py-2 flex items-center justify-center cursor-pointer"
                      aria-label={`Unduh ${art.title}`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDeleteTarget(art);
                      }}
                      title="Hapus"
                      className="btn-3d btn-3d-white rounded-xl py-2 flex items-center justify-center cursor-pointer"
                      aria-label={`Hapus ${art.title}`}
                    >
                      <Trash2 className="w-4 h-4 text-rose-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Artwork Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-sky-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="toy-card rounded-3xl max-w-3xl w-full p-5 sm:p-6 animate-pop-in relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              className="btn-3d btn-3d-white rounded-xl p-2 absolute top-4 right-4 cursor-pointer"
              aria-label="Tutup pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-2xl font-bold text-slate-900 pr-12">
              {previewItem.title}
            </h3>
            <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
              {CATEGORY_LABEL_MAP[previewItem.category]} · {previewItem.starsEarned} Bintang
            </p>
            <div className="mt-4 bg-white border-2 border-sky-200 rounded-2xl overflow-hidden aspect-[4/3]">
              <img
                src={previewItem.thumbnailDataUrl}
                alt={previewItem.title}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => triggerPngDownload(previewItem.thumbnailDataUrl, previewItem.title)}
                className="btn-3d btn-3d-mint rounded-2xl px-5 py-2.5 flex items-center gap-2 font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh PNG</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewItem;
                  setPreviewItem(null);
                  onEditArtwork(target);
                }}
                className="btn-3d btn-3d-sky rounded-2xl px-5 py-2.5 flex items-center gap-2 font-bold cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit Kembali</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Karya Ini?"
        description={
          deleteTarget
            ? `Karya "${deleteTarget.title}" akan dihapus dari galeri Karyaku.`
            : ""
        }
        confirmLabel="Ya, Hapus"
        danger
        onConfirm={() => {
          if (deleteTarget) onDeleteArtwork(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
