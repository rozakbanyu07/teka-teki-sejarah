import { CheckCircle2, Trophy, Star, Gamepad2, Calendar, ChevronLeft } from "lucide-react";

interface TutorialProps {
  onBack: () => void;
}

export default function Tutorial({ onBack }: TutorialProps) {
  return (
    <div className="mx-auto max-w-4xl flex flex-col gap-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-900 shadow-sm border border-indigo-100 transition-colors hover:bg-indigo-50"
      >
        <ChevronLeft size={18} />
        KEMBALI KE GAME
      </button>

      <div className="rounded-3xl bg-white p-8 shadow-xl border-8 border-indigo-100">
        <h2 className="text-3xl font-black text-indigo-900 mb-8 text-center uppercase tracking-wider">
          Cara Bermain Teka-Teki Sejarah
        </h2>

        <div className="grid gap-8 md:grid-cols-2">
        <div className="bg-indigo-50 p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-indigo-600 text-white p-2 rounded-lg">
              <Gamepad2 size={24} />
            </div>
            <h3 className="text-xl font-black text-indigo-900">Game Utama</h3>
          </div>
          <ul className="space-y-3 text-indigo-700 font-medium">
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Pilih kotak yang ingin diisi, maka soal/petunjuk akan muncul di bawah.</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Gunakan keyboard untuk mengetik jawaban. (Mendukung huruf kapital maupun kecil).</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Jika salah mengisi, kamu bisa kembali atau memilih kotak lain.</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Selesaikan semua kata untuk naik ke level berikutnya!</span>
            </li>
          </ul>
        </div>

        <div className="bg-indigo-50 p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-yellow-500 text-white p-2 rounded-lg">
              <Calendar size={24} />
            </div>
            <h3 className="text-xl font-black text-indigo-900">Tantangan Harian</h3>
          </div>
          <ul className="space-y-3 text-indigo-700 font-medium">
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Tantangan harian memberikan soal spesial setiap hari.</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Selesaikan tantangan harian untuk menjaga <strong>Daily Streak</strong>-mu.</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Kamu akan mendapatkan poin bonus lebih besar (+500 Poin)!</span>
            </li>
          </ul>
        </div>

        <div className="bg-indigo-50 p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-orange-500 text-white p-2 rounded-lg">
              <Trophy size={24} />
            </div>
            <h3 className="text-xl font-black text-indigo-900">Mini Game</h3>
          </div>
          <ul className="space-y-3 text-indigo-700 font-medium">
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Mode cepat untuk mengumpulkan poin tambahan.</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Tentukan apakah pernyataan yang diberikan Benar atau Salah.</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Setiap jawaban benar bernilai +10 Poin. Kumpulkan poin sebanyak-banyaknya!</span>
            </li>
          </ul>
        </div>

        <div className="bg-indigo-50 p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-pink-500 text-white p-2 rounded-lg">
              <Star size={24} />
            </div>
            <h3 className="text-xl font-black text-indigo-900">Pencapaian</h3>
          </div>
          <ul className="space-y-3 text-indigo-700 font-medium">
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Kumpulkan poin untuk membuka berbagai lencana prestisius.</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Lihat koleksi lencanamu di halaman Profil.</span>
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="text-green-500 shrink-0" />
              <span>Jadilah yang terbaik di papan peringkat Kelas maupun Global!</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
    </div>
  );
}
