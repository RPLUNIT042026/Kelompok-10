import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Compass,
  Inbox,
  PlusCircle,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { matchesAPI, swapsAPI } from '../services/api';
import PartnerCard from '../components/PartnerCard';
import SwapProposalModal from '../components/SwapProposalModal';
import PartnerDetailModal from '../components/PartnerDetailModal';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [recommendations, setRecommendations] = useState([]);
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedPartner, setSelectedPartner] = useState(null);
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [detailPartnerId, setDetailPartnerId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, swapRes] = await Promise.all([
        matchesAPI.getRecommendations(),
        swapsAPI.list(),
      ]);
      setRecommendations(recRes.recommendations || []);
      setSwaps(swapRes.swaps || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const mutualMatches = recommendations.filter((r) => r.is_mutual_match);
  const partialMatches = recommendations.filter((r) => !r.is_mutual_match);
  const incomingPending = swaps.filter(
    (s) => s.status === 'PENDING' && s.my_role === 'TARGET'
  ).length;
  const activeSessions = swaps.filter((s) => s.status === 'ACCEPTED').length;

  const hasSkills =
    (user?.offered_skills?.length || 0) > 0 && (user?.wanted_skills?.length || 0) > 0;

  const openSwapModal = (partner) => {
    setSelectedPartner(partner);
    setSwapModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-xs font-bold mb-2.5">
            <Zap className="w-3.5 h-3.5" />
            Bidirectional Skill Matching Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Halo, {user?.name?.split(' ')[0]}! Siap Barter Ilmu Hari Ini?
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {user?.university} • {user?.major} (Semester {user?.semester})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/profile"
            className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="w-4 h-4 text-[#4F46E5]" />
            Kelola Skill Saya
          </Link>
          <Link
            to="/explore"
            className="px-4 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shadow-indigo-500/20 inline-flex items-center gap-1.5 transition-all"
          >
            <Compass className="w-4 h-4" />
            Eksplorasi Partner
          </Link>
        </div>
      </motion.div>

      {/* Skill Setup Alert if incomplete */}
      {!hasSkills && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-amber-900 font-medium">
            Lengkapi daftar <strong>Keahlian Ditawarkan (OFFERED)</strong> dan{' '}
            <strong>Keahlian Dicari (WANTED)</strong> agar sistem dapat menemukan{' '}
            <span className="font-bold text-emerald-700">100% Mutual Match</span> untukmu!
          </p>
          <Link
            to="/profile"
            className="shrink-0 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
          >
            Atur Keahlian Sekarang
          </Link>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">100% Mutual Match</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-[#10B981] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">{mutualMatches.length}</p>
          <p className="text-[11px] text-[#10B981] font-semibold mt-0.5">Cocok dua arah</p>
        </div>

        <Link
          to="/swaps?tab=incoming"
          className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-indigo-200 p-5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Permintaan Masuk</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">{incomingPending}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Menunggu responmu</p>
        </Link>

        <Link
          to="/swaps?tab=active"
          className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-indigo-200 p-5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Sesi Aktif</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
              <ArrowLeftRight className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">{activeSessions}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Sedang berlangsung</p>
        </Link>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Rating Reputasi</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-extrabold text-slate-900">
            {user?.avg_rating > 0 ? user.avg_rating : '—'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Dari {user?.review_count || 0} ulasan mahasiswa
          </p>
        </div>
      </div>

      {/* Section: 100% Mutual Match Recommendations */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#10B981] text-white">
                <Sparkles className="w-4 h-4" />
              </span>
              Rekomendasi 100% Mutual Match
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Partner yang keahliannya kamu cari sekaligus membutuhkan keahlian yang kamu kuasai.
            </p>
          </div>
          <Link
            to="/explore"
            className="text-xs font-bold text-[#4F46E5] hover:underline inline-flex items-center gap-1"
          >
            Cari partner lainnya <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse p-5"
              />
            ))}
          </div>
        ) : mutualMatches.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center">
            <Sparkles className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              Belum ada 100% Mutual Match ditemukan
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
              Tambahkan lebih banyak keahlian di profilmu atau jelajahi semua mahasiswa di halaman
              Eksplorasi Partner.
            </p>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-bold"
            >
              Eksplorasi Semua Partner
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {mutualMatches.map((partner, idx) => (
              <PartnerCard
                key={partner.id}
                partner={partner}
                index={idx}
                onProposeSwap={openSwapModal}
                onViewDetail={(p) => setDetailPartnerId(p.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section: Partial Matches */}
      {partialMatches.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Rekomendasi Potensial Lainnya
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mahasiswa yang memiliki kecocokan satu arah dengan daftar keahlianmu.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {partialMatches.map((partner, idx) => (
              <PartnerCard
                key={partner.id}
                partner={partner}
                index={idx}
                onProposeSwap={openSwapModal}
                onViewDetail={(p) => setDetailPartnerId(p.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Modals */}
      <SwapProposalModal
        partner={selectedPartner}
        isOpen={swapModalOpen}
        onClose={() => setSwapModalOpen(false)}
        onSuccess={loadDashboard}
      />

      <PartnerDetailModal
        partnerId={detailPartnerId}
        isOpen={Boolean(detailPartnerId)}
        onClose={() => setDetailPartnerId(null)}
        onProposeSwap={openSwapModal}
      />
    </div>
  );
}
