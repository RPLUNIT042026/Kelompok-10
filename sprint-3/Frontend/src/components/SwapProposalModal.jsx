import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, CalendarClock, MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { swapsAPI } from '../services/api';

export default function SwapProposalModal({ partner, isOpen, onClose, onSuccess }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const myOffered = user?.offered_skills || [];
  const partnerOffered = partner?.offered_skills || [];

  const [offeredSkillId, setOfferedSkillId] = useState('');
  const [wantedSkillId, setWantedSkillId] = useState('');
  const [scheduleNote, setScheduleNote] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !partner) return;

    // Prefill dengan kombinasi Bidirectional Match jika tersedia
    const matchedITeach = partner.match_details?.skills_i_teach_them?.[0];
    const matchedTheyTeach = partner.match_details?.skills_they_teach_me?.[0];

    setOfferedSkillId(
      String(matchedITeach?.skill_id || myOffered[0]?.skill_id || '')
    );
    setWantedSkillId(
      String(matchedTheyTeach?.skill_id || partnerOffered[0]?.skill_id || '')
    );
    setScheduleNote('Fleksibel malam hari / akhir pekan via Zoom atau Google Meet');
    setMessage(
      `Halo ${partner.name.split(' ')[0]}! Aku tertarik untuk barter keahlian denganmu.`
    );
  }, [isOpen, partner, myOffered, partnerOffered]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!offeredSkillId || !wantedSkillId) {
      showToast('Pastikan kamu dan partner memiliki minimal 1 keahlian untuk ditukar.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await swapsAPI.create({
        target_id: partner.id,
        offered_skill_id: Number(offeredSkillId),
        wanted_skill_id: Number(wantedSkillId),
        schedule_note: scheduleNote,
        message,
      });
      showToast(`Permintaan pertukaran berhasil dikirim ke ${partner.name}!`, 'success');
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
      {isOpen && partner && (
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
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                  <ArrowLeftRight className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Ajukan Pertukaran Skill</h2>
                  <p className="text-xs text-slate-500">Barter keahlian bersama {partner.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Partner Preview Strip */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      partner.avatar_url ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${partner.name}`
                    }
                    alt={partner.name}
                    className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0]"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{partner.name}</p>
                    <p className="text-xs text-slate-500">
                      {partner.university} • {partner.major}
                    </p>
                  </div>
                </div>
                {partner.is_mutual_match && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#10B981] text-white text-[11px] font-bold">
                    <Sparkles className="w-3 h-3" />
                    100% Mutual
                  </span>
                )}
              </div>

              {myOffered.length === 0 ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  Kamu belum menambahkan keahlian yang ditawarkan (OFFERED). Silakan tambahkan
                  keahlianmu di halaman <strong>Profil &amp; Skill</strong> terlebih dahulu.
                </div>
              ) : (
                <>
                  {/* Skill Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Keahlian yang Kamu Ajarkan
                      </label>
                      <select
                        value={offeredSkillId}
                        onChange={(e) => setOfferedSkillId(e.target.value)}
                        required
                        className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        {myOffered.map((s) => (
                          <option key={s.skill_id} value={s.skill_id}>
                            {s.name} ({s.proficiency_level})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Keahlian yang Ingin Dipelajari
                      </label>
                      <select
                        value={wantedSkillId}
                        onChange={(e) => setWantedSkillId(e.target.value)}
                        required
                        className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        {partnerOffered.map((s) => (
                          <option key={s.skill_id} value={s.skill_id}>
                            {s.name} ({s.proficiency_level})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Schedule */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                      <CalendarClock className="w-3.5 h-3.5 text-[#4F46E5]" />
                      Usulan Jadwal &amp; Media Pertemuan
                    </label>
                    <input
                      type="text"
                      value={scheduleNote}
                      onChange={(e) => setScheduleNote(e.target.value)}
                      placeholder="Contoh: Kamis malam jam 19.30 via Google Meet"
                      className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#4F46E5]" />
                      Pesan Perkenalan
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ceritakan target belajarmu dan materi yang siap kamu bagikan..."
                      className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                    />
                  </div>
                </>
              )}

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || myOffered.length === 0 || partnerOffered.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20 inline-flex items-center gap-2 transition-all"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Mengirim...' : 'Kirim Permintaan'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
