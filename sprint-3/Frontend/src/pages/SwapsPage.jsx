import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  History,
  Inbox,
  Send,
  Star,
  X,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { swapsAPI } from '../services/api';
import RatingModal from '../components/RatingModal';

const STATUS_BADGES = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  ACCEPTED: 'bg-indigo-50 text-[#4F46E5] border-indigo-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function SwapsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'incoming';
  const [activeTab, setActiveTab] = useState(initialTab);

  const { showToast } = useToast();
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const [ratingSwap, setRatingSwap] = useState(null);
  const [ratingModalOpen, setRatingModalOpen] = useState(false);

  const loadSwaps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await swapsAPI.list();
      setSwaps(res.swaps || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSwaps();
  }, [loadSwaps]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const incoming = swaps.filter((s) => s.status === 'PENDING' && s.my_role === 'TARGET');
  const outgoing = swaps.filter((s) => s.status === 'PENDING' && s.my_role === 'REQUESTER');
  const active = swaps.filter((s) => s.status === 'ACCEPTED');
  const history = swaps.filter((s) =>
    ['COMPLETED', 'REJECTED', 'CANCELLED'].includes(s.status)
  );

  const tabs = [
    { id: 'incoming', label: 'Permintaan Masuk', count: incoming.length, icon: Inbox },
    { id: 'outgoing', label: 'Terkirim', count: outgoing.length, icon: Send },
    { id: 'active', label: 'Sesi Aktif', count: active.length, icon: ArrowLeftRight },
    { id: 'history', label: 'Riwayat & Rating', count: history.length, icon: History },
  ];

  const listByTab = { incoming, outgoing, active, history }[activeTab] || incoming;

  const handleRespond = async (swapId, action) => {
    setActionId(swapId);
    try {
      const res = await swapsAPI.respond(swapId, action);
      showToast(res.message, 'success');
      await loadSwaps();
      if (action === 'ACCEPT') {
        handleTabChange('active');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleCancel = async (swapId) => {
    setActionId(swapId);
    try {
      const res = await swapsAPI.cancel(swapId);
      showToast(res.message, 'info');
      await loadSwaps();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleComplete = async (swap) => {
    setActionId(swap.id);
    try {
      const res = await swapsAPI.complete(swap.id);
      showToast(res.message, 'success');
      await loadSwaps();
      handleTabChange('history');
      if (res.swap) {
        setRatingSwap(res.swap);
        setRatingModalOpen(true);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Manajemen Permintaan &amp; Sesi Aktif
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Kelola pengajuan barter keahlian, konfirmasi sesi belajar yang selesai, dan berikan
          rating ulasan.
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-1.5 flex flex-wrap gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`flex-1 min-w-[140px] py-2.5 px-3.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-all ${
                isSelected
                  ? 'bg-[#4F46E5] text-white shadow-sm shadow-indigo-500/20'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse"
            />
          ))}
        </div>
      ) : listByTab.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center">
          <Clock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">
            Belum ada data pada tab ini
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Ajukan pertukaran baru dari halaman Dashboard atau Eksplorasi Partner.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {listByTab.map((swap, idx) => {
            const isRequester = swap.my_role === 'REQUESTER';
            const partnerName = isRequester ? swap.target_name : swap.requester_name;
            const partnerUniv = isRequester
              ? swap.target_university
              : swap.requester_university;
            const partnerMajor = isRequester ? swap.target_major : swap.requester_major;
            const partnerAvatar = isRequester ? swap.target_avatar : swap.requester_avatar;

            const iTeachSkill = isRequester
              ? swap.offered_skill_name
              : swap.wanted_skill_name;
            const iLearnSkill = isRequester
              ? swap.wanted_skill_name
              : swap.offered_skill_name;

            return (
              <motion.div
                key={swap.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-3 flex-1">
                  {/* Partner & Status */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          partnerAvatar ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${partnerName}`
                        }
                        alt={partnerName}
                        className="w-11 h-11 rounded-xl bg-indigo-50 border border-[#E2E8F0]"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900">{partnerName}</h3>
                          <span className="text-[11px] font-medium text-slate-400">
                            ({isRequester ? 'Diajukan olehmu' : 'Mengajakmu barter'})
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {partnerUniv} • {partnerMajor}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full border text-[11px] font-bold ${
                        STATUS_BADGES[swap.status] || 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {swap.status}
                    </span>
                  </div>

                  {/* Skill Exchange Pill Strip */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-3 py-1.5 rounded-xl bg-indigo-50 text-[#4F46E5] border border-indigo-100 font-semibold">
                      Kamu ajarkan: {iTeachSkill}
                    </span>
                    <ArrowLeftRight className="w-4 h-4 text-slate-400" />
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                      Kamu pelajari: {iLearnSkill}
                    </span>
                  </div>

                  {/* Message & Schedule */}
                  {swap.message && (
                    <p className="text-xs text-slate-600 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5">
                      &ldquo;{swap.message}&rdquo;
                    </p>
                  )}

                  {swap.schedule_note && (
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <CalendarClock className="w-3.5 h-3.5 text-[#4F46E5]" />
                      Jadwal: <span className="font-medium text-slate-700">{swap.schedule_note}</span>
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-2 shrink-0">
                  {swap.status === 'PENDING' && swap.my_role === 'TARGET' && (
                    <>
                      <button
                        type="button"
                        disabled={actionId === swap.id}
                        onClick={() => handleRespond(swap.id, 'ACCEPT')}
                        className="px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-500/20"
                      >
                        <Check className="w-4 h-4" />
                        Terima Pertukaran
                      </button>
                      <button
                        type="button"
                        disabled={actionId === swap.id}
                        onClick={() => handleRespond(swap.id, 'REJECT')}
                        className="px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                      >
                        <X className="w-4 h-4" />
                        Tolak
                      </button>
                    </>
                  )}

                  {swap.status === 'PENDING' && swap.my_role === 'REQUESTER' && (
                    <button
                      type="button"
                      disabled={actionId === swap.id}
                      onClick={() => handleCancel(swap.id)}
                      className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] hover:bg-slate-50 text-slate-600 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <X className="w-4 h-4" />
                      Batalkan Permintaan
                    </button>
                  )}

                  {swap.status === 'ACCEPTED' && (
                    <button
                      type="button"
                      disabled={actionId === swap.id}
                      onClick={() => handleComplete(swap)}
                      className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-500/20"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Konfirmasi Selesai
                    </button>
                  )}

                  {swap.status === 'COMPLETED' && !swap.has_reviewed && (
                    <button
                      type="button"
                      onClick={() => {
                        setRatingSwap(swap);
                        setRatingModalOpen(true);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm shadow-amber-500/20"
                    >
                      <Star className="w-4 h-4 fill-white" />
                      Beri Rating Bintang 1-5
                    </button>
                  )}

                  {swap.status === 'COMPLETED' && swap.has_reviewed && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                      Sudah Diulas
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Rating Modal */}
      <RatingModal
        swap={ratingSwap}
        isOpen={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        onSuccess={loadSwaps}
      />
    </div>
  );
}
