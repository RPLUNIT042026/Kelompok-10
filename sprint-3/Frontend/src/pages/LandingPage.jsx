import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  Languages,
  Palette,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Daftarkan Keahlianmu',
    desc: 'Cantumkan skill yang kamu kuasai (OFFERED) dan skill yang ingin kamu pelajari (WANTED).',
    icon: BookOpen,
  },
  {
    step: '02',
    title: 'Temukan 100% Mutual Match',
    desc: 'Algoritma Bidirectional Matching mencocokkan dua mahasiswa yang saling membutuhkan keahlian satu sama lain.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Belajar & Beri Rating',
    desc: 'Ajukan jadwal barter, selesaikan sesi belajar, dan bangun reputasi lewat ulasan bintang 1-5.',
    icon: Award,
  },
];

const CATEGORIES = [
  { name: 'Teknologi & Coding', count: 'React, Node.js, Python, SQL', icon: Code2 },
  { name: 'Desain & Kreatif', count: 'Figma, UI/UX, Illustrator, Video', icon: Palette },
  { name: 'Bahasa & Komunikasi', count: 'IELTS/TOEFL, Public Speaking', icon: Languages },
  { name: 'Bisnis & Akademik', count: 'Pitch Deck, Copywriting, Excel', icon: TrendingUp },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-[#4F46E5] text-xs font-bold">
                <Users className="w-3.5 h-3.5" />
                Platform Barter Keahlian Antarmahasiswa Indonesia
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Tukar Keahlian,{' '}
                <span className="text-[#4F46E5]">Kuasai Skill Baru</span> Tanpa Biaya.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Kamu jago React tapi ingin belajar Figma atau IELTS? Temukan mahasiswa dari
                berbagai kampus yang saling cocok secara dua arah dengan sistem{' '}
                <span className="font-semibold text-[#10B981]">Bidirectional Skill Matching</span>.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/auth?mode=register'}
                  className="px-6 py-3.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-500/25 inline-flex items-center gap-2 transition-all"
                >
                  {isAuthenticated ? 'Buka Dashboard Match' : 'Mulai Barter Sekarang'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/explore"
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-[#E2E8F0] text-slate-700 text-sm font-bold inline-flex items-center gap-2 transition-all"
                >
                  <Compass className="w-4 h-4 text-[#4F46E5]" />
                  Eksplorasi Partner
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  100% Gratis (Rp 0)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  Matching Dua Arah Otomatis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  Sistem Rating Terverifikasi
                </span>
              </div>
            </motion.div>

            {/* Interactive Preview Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-7 shadow-xl shadow-slate-200/60 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Contoh Hasil Bidirectional Match
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#10B981] text-white text-xs font-bold shadow-sm shadow-emerald-500/25">
                    <Sparkles className="w-3.5 h-3.5" />
                    100% Mutual Match
                  </span>
                </div>

                {/* Two Students Exchange Visual */}
                <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
                  {/* Student A */}
                  <div className="sm:col-span-5 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="flex items-center gap-2.5 mb-3">
                      <img
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alya"
                        alt="Alya"
                        className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0]"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Alya Putri</p>
                        <p className="text-[11px] text-slate-500">Ilmu Komputer • UI</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          Menawarkan
                        </span>
                        <p className="mt-0.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-[#4F46E5] font-semibold border border-indigo-100">
                          React.js (Advanced)
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          Mencari
                        </span>
                        <p className="mt-0.5 px-2.5 py-1 rounded-lg bg-white text-slate-700 font-medium border border-[#E2E8F0]">
                          Figma Prototyping
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Swap Icon */}
                  <div className="sm:col-span-1 flex justify-center">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 text-[#10B981] flex items-center justify-center">
                      <ArrowLeftRight className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Student B */}
                  <div className="sm:col-span-5 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="flex items-center gap-2.5 mb-3">
                      <img
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=Bima"
                        alt="Bima"
                        className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0]"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Bima Pratama</p>
                        <p className="text-[11px] text-slate-500">DKV • ITB</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          Menawarkan
                        </span>
                        <p className="mt-0.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                          Figma Prototyping (Expert)
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          Mencari
                        </span>
                        <p className="mt-0.5 px-2.5 py-1 rounded-lg bg-white text-slate-700 font-medium border border-[#E2E8F0]">
                          React.js
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Review snippet */}
                <div className="p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs text-slate-700">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
                    <span>
                      &ldquo;Sesi barter 90 menit yang super efektif — langsung paham Auto-Layout
                      &amp; React Hooks!&rdquo;
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#4F46E5] shrink-0">5.0 ★</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 border-t border-[#E2E8F0] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
              Cara Kerja
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              3 Langkah Sederhana Mulai Barter Keahlian
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shadow-sm shadow-indigo-500/20">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-extrabold text-slate-200">{item.step}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 border-t border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                Ragam Keahlian Kampus
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold text-slate-900">
                Kategori Skill Populer di Skill Swap
              </h2>
            </div>
            <Link
              to="/explore"
              className="text-sm font-bold text-[#4F46E5] hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Lihat semua partner <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.name}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-5 hover:border-indigo-200 hover:shadow-sm transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center mb-3.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">{cat.count}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <ArrowLeftRight className="w-4 h-4 text-[#4F46E5]" />
            Skill Swap — Sprint 3 Fullstack EdTech Platform
          </div>
          <p>Dibangun dengan React, Tailwind CSS, Express.js, JWT &amp; MySQL.</p>
        </div>
      </footer>
    </div>
  );
}
