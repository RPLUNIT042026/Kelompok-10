import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';

export default function PartnerCard({
  partner,
  onProposeSwap,
  onViewDetail,
  index = 0,
}) {
  const isMutual = Boolean(partner.is_mutual_match);
  const theyTeachMe = partner.match_details?.skills_they_teach_me || [];
  const iTeachThem = partner.match_details?.skills_i_teach_them || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.05, 0.25) }}
      whileHover={{ y: -3 }}
      className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition-shadow hover:shadow-md ${
        isMutual
          ? 'border-emerald-200 ring-1 ring-emerald-500/15 shadow-sm shadow-emerald-500/5'
          : 'border-[#E2E8F0]'
      }`}
    >
      <div>
        {/* Top Row: Avatar + Identity + Mutual Match Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={
                partner.avatar_url ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${partner.name}`
              }
              alt={partner.name}
              className="w-12 h-12 rounded-2xl bg-indigo-50 border border-[#E2E8F0] object-cover shrink-0"
            />
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 truncate">
                {partner.name}
              </h3>
              <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                <GraduationCap className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                <span className="truncate">{partner.university}</span>
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {partner.major} • Sem {partner.semester}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            {isMutual && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#10B981] text-white text-[11px] font-bold shadow-sm shadow-emerald-500/20">
                <Sparkles className="w-3 h-3" />
                100% Mutual Match
              </span>
            )}
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-100 text-amber-700 text-xs font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{partner.avg_rating > 0 ? partner.avg_rating : 'Baru'}</span>
              {partner.review_count > 0 && (
                <span className="text-[11px] text-amber-600/80 font-normal">
                  ({partner.review_count})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bidirectional Match Highlight Box */}
        {isMutual && (
          <div className="mt-4 rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5 mb-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
              Cocok Dua Arah (Bidirectional Barter)
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-700">
              <span className="font-semibold text-[#4F46E5] bg-white px-2 py-0.5 rounded-md border border-indigo-100">
                Kamu ajar: {iTeachThem[0]?.name}
              </span>
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#10B981]" />
              <span className="font-semibold text-emerald-700 bg-white px-2 py-0.5 rounded-md border border-emerald-100">
                Dia ajar: {theyTeachMe[0]?.name}
              </span>
            </div>
          </div>
        )}

        {/* Bio */}
        {partner.bio && (
          <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {partner.bio}
          </p>
        )}

        {/* Offered Skills */}
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Keahlian Ditawarkan
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(partner.offered_skills || []).length > 0 ? (
              partner.offered_skills.map((skill) => {
                const isMatched = theyTeachMe.some((m) => m.skill_id === skill.skill_id);
                return (
                  <span
                    key={`off-${skill.skill_id}`}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                      isMatched
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
                        : 'bg-indigo-50/70 text-[#4F46E5] border-indigo-100'
                    }`}
                  >
                    {skill.name}
                  </span>
                );
              })
            ) : (
              <span className="text-xs text-slate-400 italic">Belum ada skill ditawarkan</span>
            )}
          </div>
        </div>

        {/* Wanted Skills */}
        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Ingin Dipelajari
          </p>
          <div className="flex flex-wrap gap-1.5">
            {(partner.wanted_skills || []).length > 0 ? (
              partner.wanted_skills.map((skill) => {
                const isMatched = iTeachThem.some((m) => m.skill_id === skill.skill_id);
                return (
                  <span
                    key={`want-${skill.skill_id}`}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                      isMatched
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
                        : 'bg-slate-50 text-slate-600 border-[#E2E8F0]'
                    }`}
                  >
                    {skill.name}
                  </span>
                );
              })
            ) : (
              <span className="text-xs text-slate-400 italic">Belum ada target belajar</span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center gap-2">
        <button
          type="button"
          onClick={() => onViewDetail?.(partner)}
          className="px-3 py-2 rounded-xl border border-[#E2E8F0] text-slate-600 hover:bg-slate-50 hover:text-slate-900 text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
        >
          <UserCheck className="w-3.5 h-3.5" />
          Detail
        </button>
        <button
          type="button"
          onClick={() => onProposeSwap?.(partner)}
          className="flex-1 py-2 px-3.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-500/20 transition-all inline-flex items-center justify-center gap-1.5"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          Ajukan Pertukaran
        </button>
      </div>
    </motion.div>
  );
}
