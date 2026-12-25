import React, { useState } from "react";
import { BookOpen, Download, ExternalLink } from "lucide-react";
import { soundEngine } from "../utils/sound";

interface PdfDoc {
  id: string;
  title: string;
  pages: string;
  description: string;
  url: string;
  color: string;
}

const PDF_DOCS: PdfDoc[] = [
  {
    id: "maze-book",
    title: "Buku Maze Game Berwarna",
    pages: "20 halaman",
    description:
      "Kumpulan labirin penuh warna seperti Kelinci ke Rumah Wortel, Rubah ke Jamur, Unicorn ke Istana, Labirin Angka Babi 1–17, dan Labirin 5 Panca Indra.",
    url: "/assets/aistudio/Maze_Game_5_8c7e4164.pdf",
    color: "#F97316",
  },
  {
    id: "puzzle-book",
    title: "Buku Activity Puzzle & Mewarnai",
    pages: "84 halaman",
    description:
      "Berisi Labirin Hewan, Cari Kata (Word Search), Tic-Tac-Toe, Sudoku Mudah, Hangman, dan 19 halaman bonus mewarnai hewan lucu siap cetak!",
    url: "/assets/aistudio/PUZZLES_book_c3c06191.pdf",
    color: "#0EA5E9",
  },
  {
    id: "sayuran-book",
    title: "Buku Mewarnai Sayuran Ceria",
    pages: "10 halaman",
    description:
      "Kumpulan gambar mewarnai sayuran lucu seperti Wortel Manis, Brokoli Sehat, Tomat Merah, Terong Ungu, Jagung Manis, Kentang Lucu, Jamur Ceria, Labu Manis, Bawang Merah, dan Kacang Polong.",
    url: "/assets/aistudio/Buku_Mewarnai_Sayuran_Ceria_c896d33a.pdf",
    color: "#16A34A",
  },
  {
    id: "pemandangan-book",
    title: "Buku Mewarnai Pemandangan Indah",
    pages: "15 halaman",
    description:
      "Kumpulan pemandangan alam lengkap: Gunung, Pantai, Taman Bunga, Malam Hari, Hutan, Air Terjun, Pelangi, Sawah, Padang Rumput, Desa, Rumah Pohon, Danau, Kaktus, Kutub, dan Balon Udara.",
    url: "/assets/aistudio/Buku_Mewarnai_Pemandangan_Indah_fa8a9d6f.pdf",
    color: "#0891B2",
  },
  {
    id: "bangunan-book",
    title: "Buku Mewarnai Rumah dan Bangunan",
    pages: "15 halaman",
    description:
      "Kumpulan bangunan seru: Rumah Tinggal, Sekolah, Istana, Rumah Pohon, Klinik/Rumah Sakit, Rumah Petani, Menara Jam, Perpustakaan, Rumah Suku, Pemadam Kebakaran, Rumah Kaca, Museum, Toko Roti, Pusat Perbelanjaan, dan Kantor Pos.",
    url: "/assets/aistudio/Buku_Mewarnai_Rumah_dan_Bangunan_2068bbad.pdf",
    color: "#D97706",
  },
  {
    id: "kartun-book",
    title: "Buku Mewarnai Karakter Kartun",
    pages: "15 halaman",
    description:
      "Kumpulan karakter kartun lucu: Kelinci Lucu, Beruang Ceria, Kucing Manis, Anjing Setia, Burung Bernyanyi, Katak Gembira, Pinguin Lucu, Monyet Ceria, Gajah Ramah, Singa Imut, Jerapah Ceria, Panda Lucu, Rubah Imut, Kura-kura Ramah, dan Bebek Ceria.",
    url: "/assets/aistudio/Buku_Mewarnai_Karakter_Kartun_750279ed.pdf",
    color: "#EC4899",
  },
  {
    id: "bawah-laut-book",
    title: "Buku Mewarnai Dunia Bawah Laut",
    pages: "15 halaman",
    description:
      "Kumpulan hewan laut lucu: Ikan Lucu, Kura-Kura Air, Bintang Laut, Gurita Ceria, Kuda Laut, Paus Biru, Kepiting Lucu, Ubur-Ubur, Lumba-Lumba, Pari Manta, Anjing Laut, Kerang Mutiara, Paus Pembunuh, Udang Karang, dan Penyu Kecil.",
    url: "/assets/aistudio/Dunia_Bawah_Laut_9c004bad.pdf",
    color: "#0284C7",
  },
  {
    id: "profesi-book",
    title: "Buku Mewarnai Seri Profesi",
    pages: "15 halaman",
    description:
      "Kumpulan cita-cita seru: Pak Dokter, Ibu Guru, Pak Pemadam Kebakaran, Pak Polisi, Koki Cilik, Astronot & Roket, Pilot, Petani Bunga, Dokter Gigi, Pelukis, Astronot Ceria, Pilot Ramah, Petani Kebun, Dokter Gigi Ramah, dan Pelukis Cilik.",
    url: "/assets/aistudio/Buku_Mewarnai_Seri_Profesi_07e0c1ef.pdf",
    color: "#7C3AED",
  },
  {
    id: "benda-book",
    title: "Buku Mewarnai Benda Sehari-Hari",
    pages: "15 halaman",
    description:
      "Kumpulan benda di sekitar kita: Gelas, Payung, Buku, Tas Sekolah, Jam Dinding, Topi, Kursi, Sendok, Kaos Kaki, Lampu Meja, Gunting, Kunci, Sikat Gigi, Bantal, dan Sisir.",
    url: "/assets/aistudio/Buku_Mewarnai_Benda_Sehari-Hari_b2097020.pdf",
    color: "#475569",
  },
  {
    id: "islami-book",
    title: "Buku Mewarnai Seri Islami untuk Anak",
    pages: "15 halaman",
    description:
      "Kumpulan gambar Islami edukatif: Masjid yang Indah, Al-Qur'an, Sajadah Shalat, Peci Anak Sholih, Kurma Manis, Tasbih Mengaji, Air Wudhu, Bulan Sabit, Kotak Amal, Buku Doa, Lampu Lentera Ramadhan, Huruf Hijaiyah, Mukena Anak Cantik, Kue Lebaran, dan Anak Berbagi.",
    url: "/assets/aistudio/Seri_Islami_untuk_Anak_-_Bagian_1_f8f461f3.pdf",
    color: "#059669",
  },
  {
    id: "dino-book",
    title: "Buku Mewarnai Seri Dinosaurus Ceria",
    pages: "10 halaman",
    description:
      "Kumpulan dinosaurus lucu: T-Rex yang Ramah, Brachio si Leher Panjang, Triceratops Bercula Tiga, Ptero si Burung Langit, Stego si Punggung Duri, Ankylosaurus Si Perisai, Parasaurolophus Bersuara, Spinosaurus Si Sirip Besar, Brontosaurus Bermain Bola, dan Pesta Dinosaurus Ceria.",
    url: "/assets/aistudio/Seri_Dinosaurus_Ceria_130bc426.pdf",
    color: "#65A30D",
  },
];

export const PdfLibraryView: React.FC = () => {
  const [activeDoc, setActiveDoc] = useState<PdfDoc>(PDF_DOCS[0]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Buku Aktivitas PDF Asli
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Lihat langsung atau unduh semua 11 buku PDF yang kamu tambahkan untuk dicetak bersama si kecil.
        </p>
      </div>

      {/* Document Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PDF_DOCS.map((doc) => {
          const active = doc.id === activeDoc.id;
          return (
            <div
              key={doc.id}
              onClick={() => {
                soundEngine.playClick();
                setActiveDoc(doc);
              }}
              className={`rounded-3xl p-5 border-2 cursor-pointer transition-all flex flex-col justify-between gap-4 ${
                active
                  ? "bg-white border-sky-500 shadow-[0_6px_0_#7dd3fc]"
                  : "bg-white/90 border-sky-200 hover:border-sky-400"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center text-white"
                  style={{ backgroundColor: doc.color }}
                >
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-lg text-slate-900">{doc.title}</h3>
                  <p className="text-xs font-bold text-slate-500 mt-0.5">{doc.pages}</p>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{doc.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-sky-100">
                <a
                  href={doc.url}
                  download
                  onClick={(e) => e.stopPropagation()}
                  className="btn-3d btn-3d-mint rounded-xl px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh PDF</span>
                </a>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="btn-3d btn-3d-white rounded-xl px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-4 h-4 text-sky-600" />
                  <span>Buka Tab Baru</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Embedded PDF Viewer */}
      <div className="toy-card rounded-3xl overflow-hidden bg-white">
        <div className="px-5 py-3 border-b-2 border-sky-100 flex items-center justify-between gap-3">
          <p className="font-display font-bold text-slate-900 truncate">
            Pratinjau: {activeDoc.title} ({activeDoc.pages})
          </p>
        </div>
        <iframe
          src={activeDoc.url}
          title={activeDoc.title}
          className="w-full h-[640px] bg-slate-100 border-0"
        />
      </div>
    </div>
  );
};
