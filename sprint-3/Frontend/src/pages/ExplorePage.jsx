import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { matchesAPI } from '../services/api';
import PartnerCard from '../components/PartnerCard';
import SwapProposalModal from '../components/SwapProposalModal';
import PartnerDetailModal from '../components/PartnerDetailModal';

const CATEGORIES = [
  'Semua',
  'Teknologi',
  'Desain',
  'Bahasa & Komunikasi',
  'Bisnis',
  'Akademik',
];

export default function ExplorePage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');
  const [onlyMutual, setOnlyMutual] = useState(false);

  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedPartner, setSelectedPartner] = useState(null);
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [detailPartnerId, setDetailPartnerId] = useState(null);

  const fetchPartners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await matchesAPI.explore({
        q: query,
        category,
        onlyMutual: onlyMutual ? 'true' : 'false',
      });
      setPartners(res.partners || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [query, category, onlyMutual, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPartners();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchPartners]);

  const handleProposeSwap = (partner) => {
    if (!isAuthenticated) {
      showToast('Silakan masuk terlebih dahulu untuk mengajukan pertukaran.', 'info');
      navigate('/auth?mode=login');
      return;
    }
    setSelectedPartner(partner);
    setSwapModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Eksplorasi Partner Mahasiswa
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Cari partner belajar lintas kampus berdasarkan keahlian, jurusan, atau kecocokan
            dua arah.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-slate-600">
          <Users className="w-4 h-4 text-[#4F46E5]" />
          Menampilkan <span className="font-extrabold text-slate-900">{partners.length}</span>{' '}
          mahasiswa
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama mahasiswa, universitas, jurusan, atau skill (mis. React, Figma, IELTS)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => setOnlyMutual((prev) => !prev)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 transition-all shrink-0 ${
                onlyMutual
                  ? 'bg-[#10B981] border-[#10B981] text-white shadow-sm shadow-emerald-500/20'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-slate-700 hover:border-emerald-300'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Hanya 100% Mutual Match
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Kategori:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                category === cat
                  ? 'bg-[#4F46E5] text-white shadow-xs'
                  : 'bg-[#F8FAFC] text-slate-600 border border-[#E2E8F0] hover:border-indigo-200 hover:text-[#4F46E5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse"
            />
          ))}
        </div>
      ) : partners.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center">
          <Search className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">
            Tidak ada partner yang cocok dengan filtermu
          </h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Coba ubah kata kunci pencarian atau pilih kategori &ldquo;Semua&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('Semua');
              setOnlyMutual(false);
            }}
            className="px-4 py-2 rounded-xl bg-[#4F46E5] text-white text-xs font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {partners.map((partner, idx) => (
            <PartnerCard
              key={partner.id}
              partner={partner}
              index={idx}
              onProposeSwap={handleProposeSwap}
              onViewDetail={(p) => setDetailPartnerId(p.id)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <SwapProposalModal
        partner={selectedPartner}
        isOpen={swapModalOpen}
        onClose={() => setSwapModalOpen(false)}
        onSuccess={fetchPartners}
      />

      <PartnerDetailModal
        partnerId={detailPartnerId}
        isOpen={Boolean(detailPartnerId)}
        onClose={() => setDetailPartnerId(null)}
        onProposeSwap={handleProposeSwap}
      />
    </div>
  );
}
