import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Send, Star, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { reviewsAPI } from '../services/api';

const RATING_LABELS = {
  1: 'Perlu Banyak Perbaikan',
  2: 'Cukup Membantu',
  3: 'Bagus & Informatif',
  4: 'Sangat Membantu!',
  5: 'Luar Biasa & Inspiratif!',
};

export default function RatingModal({ swap, isOpen, onClose, onSuccess }) {
  const { showToast } = useToast();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRating(5);
      setHoverRating(0);
      setComment('');
    }
  }, [isOpen, swap]);

  if (!swap) return null;

  const partnerName =
    swap.my_role === 'REQUESTER' ? swap.target_name : swap.requester_name;
  const partnerAvatar =
    swap.my_role === 'REQUESTER' ? swap.target_avatar : swap.requester_avatar;
  const partnerUniversity =
    swap.my_role === 'REQUESTER' ? swap.target_university : swap.requester_university;

  const activeStar = hoverRating || rating;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await reviewsAPI.create({
        swap_request_id: swap.id,
        rating,
        comment,
      });
      showToast('Rating & ulasanmu berhasil dikirim!', 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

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
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Beri Rating &amp; Ulasan</h2>
                  <p className="text-xs text-slate-500">Evaluasi sesi barter bersama partner</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Partner card */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <img
                  src={
                    partnerAvatar ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${partnerName}`
                  }
                  alt={partnerName}
                  className="w-11 h-11 rounded-xl bg-white border border-[#E2E8F0]"
                />
                <div>
                  <p className="text-sm font-bold text-slate-900">{partnerName}</p>
                  <p className="text-xs text-slate-500">{partnerUniversity}</p>
                  <p className="text-[11px] font-medium text-[#4F46E5] mt-0.5">
                    Barter: {swap.offered_skill_name} ↔ {swap.wanted_skill_name}
                  </p>
                </div>
              </div>

              {/* 1-5 Star Selector */}
              <div className="text-center py-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Pilih Rating Bintang (1 - 5)
                </p>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= activeStar;
                    return (
                      <motion.button
                        key={star}
                        type="button"
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.95 }}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        className="p-1.5 rounded-xl focus:outline-none"
                      >
                        <Star
                          className={`w-9 h-9 transition-colors ${
                            filled
                              ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                              : 'text-slate-200 fill-slate-100'
                          }`}
                        />
                      </motion.button>
                    );
                  })}
                </div>
                <p className="mt-2.5 text-sm font-bold text-[#4F46E5]">
                  {activeStar}/5 — {RATING_LABELS[activeStar]}
                </p>
              </div>

              {/* Comment */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Ulasan Pengalaman Belajar
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  placeholder="Bagikan kesanmu tentang cara mengajar, ketepatan waktu, dan manfaat sesi barter ini..."
                  className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Nanti Saja
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20 inline-flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Mengirim...' : 'Kirim Ulasan'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
