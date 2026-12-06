import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  GraduationCap,
  MessageSquareQuote,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { matchesAPI } from '../services/api';

export default function PartnerDetailModal({ partnerId, isOpen, onClose, onProposeSwap }) {
  const [detail, setDetail] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !partnerId) return;
    let active = true;
    setLoading(true);
    matchesAPI
      .getPartnerDetail(partnerId)
      .then((res) => {
        if (!active) return;
        setDetail(res.partner);
        setReviews(res.reviews || []);
      })
      .catch(() => {
        if (active) setDetail(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, partnerId]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            className="relative z-10 w-full max-w-xl max-h-[88vh] bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h2 className="text-base font-bold text-slate-900">Profil Mahasiswa Partner</h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {loading || !detail ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  Memuat profil partner...
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={
                          detail.avatar_url ||
                          `https://api.dicebear.com/7.x/avataaars/svg?seed=${detail.name}`
                        }
                        alt={detail.name}
                        className="w-16 h-16 rounded-2xl bg-indigo-50 border border-[#E2E8F0]"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-extrabold text-slate-900">{detail.name}</h3>
                          {detail.is_mutual_match && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#10B981] text-white text-[11px] font-bold">
                              <Sparkles className="w-3 h-3" />
                              100% Mutual Match
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 flex items-center gap-1.5 mt-0.5">
                          <GraduationCap className="w-4 h-4 text-[#4F46E5]" />
                          {detail.university} • {detail.major} (Sem {detail.semester})
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {detail.avg_rating > 0 ? detail.avg_rating : 'Belum ada rating'} (
                            {detail.review_count} ulasan)
                          </span>
                          <span>•</span>
                          <span>{detail.completed_swaps} barter selesai</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {detail.bio && (
                    <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-slate-700 leading-relaxed">
                      {detail.bio}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-[#E2E8F0]">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#4F46E5] mb-2">
                        Siap Mengajarkan
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {detail.offered_skills.map((s) => (
                          <span
                            key={s.skill_id}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 text-[#4F46E5] border border-indigo-100 text-xs font-medium"
                          >
                            {s.name} • {s.proficiency_level}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-[#E2E8F0]">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Ingin Dipelajari
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {detail.wanted_skills.map((s) => (
                          <span
                            key={s.skill_id}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-[#E2E8F0] text-xs font-medium"
                          >
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Reviews */}
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mb-3">
                      <MessageSquareQuote className="w-4 h-4 text-[#4F46E5]" />
                      Ulasan dari Mahasiswa Lain ({reviews.length})
                    </h4>
                    {reviews.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">
                        Belum ada ulasan untuk partner ini.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <img
                                  src={
                                    rev.reviewer_avatar ||
                                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${rev.reviewer_name}`
                                  }
                                  alt={rev.reviewer_name}
                                  className="w-6 h-6 rounded-full"
                                />
                                <span className="text-xs font-bold text-slate-800">
                                  {rev.reviewer_name}
                                </span>
                                <span className="text-[11px] text-slate-400">
                                  {rev.reviewer_university}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                {rev.rating}.0
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {detail && (
              <div className="px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-slate-600 hover:bg-white"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onProposeSwap?.(detail);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm shadow-indigo-500/20"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  Ajukan Pertukaran
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
