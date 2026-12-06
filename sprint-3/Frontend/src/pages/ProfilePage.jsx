import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  GraduationCap,
  MessageSquareQuote,
  Plus,
  Save,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authAPI, reviewsAPI, skillsAPI } from '../services/api';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const CATEGORIES = ['Teknologi', 'Desain', 'Bahasa & Komunikasi', 'Bisnis', 'Akademik'];

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    name: '',
    university: '',
    major: '',
    semester: 1,
    bio: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [masterSkills, setMasterSkills] = useState([]);
  const [offered, setOffered] = useState([]);
  const [wanted, setWanted] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Add skill states
  const [skillType, setSkillType] = useState('OFFERED');
  const [useCustomSkill, setUseCustomSkill] = useState(false);
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [customSkillName, setCustomSkillName] = useState('');
  const [customCategory, setCustomCategory] = useState('Teknologi');
  const [proficiencyLevel, setProficiencyLevel] = useState('Intermediate');
  const [addingSkill, setAddingSkill] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [masterRes, mySkillsRes, reviewsRes] = await Promise.all([
        skillsAPI.listMaster(),
        skillsAPI.getMySkills(),
        reviewsAPI.getMyReviews(),
      ]);
      const skillsList = masterRes.skills || [];
      setMasterSkills(skillsList);
      if (skillsList.length > 0 && !selectedSkillId) {
        setSelectedSkillId(String(skillsList[0].id));
      }
      setOffered(mySkillsRes.offered || []);
      setWanted(mySkillsRes.wanted || []);
      setReviews(reviewsRes.reviews || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [selectedSkillId, showToast]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        university: user.university || '',
        major: user.major || '',
        semester: user.semester || 1,
        bio: user.bio || '',
      });
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authAPI.updateProfile(profileForm);
      await refreshUser();
      showToast('Profil berhasil diperbarui!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    setAddingSkill(true);
    try {
      const payload = useCustomSkill
        ? {
            skill_name: customSkillName,
            category: customCategory,
            type: skillType,
            proficiency_level: proficiencyLevel,
          }
        : {
            skill_id: Number(selectedSkillId),
            type: skillType,
            proficiency_level: proficiencyLevel,
          };

      await skillsAPI.addMySkill(payload);
      await Promise.all([loadData(), refreshUser()]);
      setCustomSkillName('');
      showToast(`Keahlian berhasil ditambahkan ke daftar ${skillType}!`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAddingSkill(false);
    }
  };

  const handleDeleteSkill = async (userSkillId) => {
    try {
      await skillsAPI.deleteMySkill(userSkillId);
      await Promise.all([loadData(), refreshUser()]);
      showToast('Keahlian berhasil dihapus.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Profil &amp; Kelola Keahlian
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Atur identitas kampusmu, keahlian yang siap diajarkan (OFFERED), dan target belajarmu
          (WANTED).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile Form & Reviews */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-6"
          >
            <div className="flex items-center gap-3.5 pb-5 border-b border-[#E2E8F0]">
              <img
                src={
                  user?.avatar_url ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`
                }
                alt={user?.name}
                className="w-16 h-16 rounded-2xl bg-indigo-50 border border-[#E2E8F0]"
              />
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">{user?.name}</h2>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-[#4F46E5]" />
                  {user?.university}
                </p>
                <div className="inline-flex items-center gap-1 mt-1 text-xs font-bold text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {user?.avg_rating > 0 ? `${user.avg_rating} / 5.0` : 'Belum ada rating'} (
                  {user?.review_count || 0} ulasan)
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="pt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Universitas
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.university}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, university: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jurusan
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.major}
                    onChange={(e) => setProfileForm((p) => ({ ...p, major: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semester
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={profileForm.semester}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, semester: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Bio &amp; Gaya Belajar
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Ceritakan pengalamanmu dan topik apa yang ingin kamu pelajari..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-2.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm shadow-indigo-500/20"
              >
                <Save className="w-4 h-4" />
                {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
              </button>
            </form>
          </motion.div>

          {/* Received Reviews */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquareQuote className="w-4 h-4 text-[#4F46E5]" />
              Ulasan yang Kamu Terima ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                Belum ada ulasan. Selesaikan sesi barter pertamamu untuk mendapatkan rating!
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-800">
                        {rev.reviewer_name}
                      </span>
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
        </div>

        {/* Right Column: Manage OFFERED & WANTED Skills */}
        <div className="lg:col-span-7 space-y-6">
          {/* Add Skill Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-[#E2E8F0] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#4F46E5]" />
                Tambah Keahlian Baru
              </h2>
              <button
                type="button"
                onClick={() => setUseCustomSkill((prev) => !prev)}
                className="text-xs font-bold text-[#4F46E5] hover:underline"
              >
                {useCustomSkill ? 'Pilih dari Katalog Skill' : '+ Buat Nama Skill Kustom'}
              </button>
            </div>

            <form onSubmit={handleAddSkill} className="space-y-4">
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setSkillType('OFFERED')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    skillType === 'OFFERED'
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  OFFERED (Saya Ajarkan)
                </button>
                <button
                  type="button"
                  onClick={() => setSkillType('WANTED')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all ${
                    skillType === 'WANTED'
                      ? 'bg-[#10B981] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  WANTED (Ingin Dipelajari)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {useCustomSkill ? (
                  <>
                    <div className="sm:col-span-1">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nama Skill Baru
                      </label>
                      <input
                        type="text"
                        required
                        value={customSkillName}
                        onChange={(e) => setCustomSkillName(e.target.value)}
                        placeholder="Mis. Next.js"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#4F46E5] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Kategori
                      </label>
                      <select
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-sm focus:border-[#4F46E5] focus:outline-none"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pilih Keahlian
                    </label>
                    <select
                      value={selectedSkillId}
                      onChange={(e) => setSelectedSkillId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-sm focus:border-[#4F46E5] focus:outline-none"
                    >
                      {masterSkills.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.category})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {skillType === 'OFFERED' ? 'Tingkat Penguasaan' : 'Level Saat Ini'}
                  </label>
                  <select
                    value={proficiencyLevel}
                    onChange={(e) => setProficiencyLevel(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-sm focus:border-[#4F46E5] focus:outline-none"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={addingSkill}
                  className="px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm shadow-indigo-500/20"
                >
                  <Plus className="w-4 h-4" />
                  {addingSkill ? 'Menambahkan...' : 'Tambahkan Keahlian'}
                </button>
              </div>
            </form>
          </motion.div>

          {/* OFFERED List */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#4F46E5]" />
                  Keahlian yang Saya Tawarkan (OFFERED)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Keahlian ini akan dicocokkan dengan mahasiswa yang mencarinya.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-xs font-bold">
                {offered.length} skill
              </span>
            </div>

            {offered.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center border border-dashed border-[#E2E8F0] rounded-xl">
                Belum ada keahlian OFFERED. Tambahkan keahlian yang kamu kuasai di atas!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {offered.map((item) => (
                  <div
                    key={item.user_skill_id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {item.category} •{' '}
                        <span className="font-semibold text-[#4F46E5]">
                          {item.proficiency_level}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(item.user_skill_id)}
                      title="Hapus skill"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* WANTED List */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#10B981]" />
                  Keahlian yang Saya Cari (WANTED)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Algoritma akan memprioritaskan partner yang menawarkan keahlian ini.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                {wanted.length} skill
              </span>
            </div>

            {wanted.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center border border-dashed border-[#E2E8F0] rounded-xl">
                Belum ada keahlian WANTED. Tambahkan target belajarmu di atas!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {wanted.map((item) => (
                  <div
                    key={item.user_skill_id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {item.category} •{' '}
                        <span className="font-semibold text-emerald-700">
                          {item.proficiency_level}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(item.user_skill_id)}
                      title="Hapus skill"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
