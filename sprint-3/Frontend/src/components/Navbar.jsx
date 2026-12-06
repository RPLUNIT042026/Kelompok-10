import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-indigo-50 text-[#4F46E5] font-semibold'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shadow-sm shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Skill<span className="text-[#4F46E5]">Swap</span>
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-400">
              Campus Peer Barter
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </NavLink>
              <NavLink to="/explore" className={navLinkClass}>
                <Compass className="w-4 h-4" />
                Eksplorasi Partner
              </NavLink>
              <NavLink to="/swaps" className={navLinkClass}>
                <ArrowLeftRight className="w-4 h-4" />
                Permintaan & Sesi
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                <UserCircle className="w-4 h-4" />
                Profil & Skill
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" className={navLinkClass}>
                <Sparkles className="w-4 h-4" />
                Beranda
              </NavLink>
              <NavLink to="/explore" className={navLinkClass}>
                <Compass className="w-4 h-4" />
                Eksplorasi Partner
              </NavLink>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] hover:border-indigo-200 transition-colors"
              >
                <img
                  src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                  alt={user.name}
                  className="w-7 h-7 rounded-full bg-indigo-100 object-cover"
                />
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-slate-500 max-w-[120px] truncate">
                    {user.university}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth?mode=login"
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-[#4F46E5] transition-colors"
              >
                Masuk
              </Link>
              <Link
                to="/auth?mode=register"
                className="px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20 transition-all"
              >
                Daftar Gratis
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-1.5">
          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </NavLink>
              <NavLink
                to="/explore"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <Compass className="w-4 h-4" />
                Eksplorasi Partner
              </NavLink>
              <NavLink
                to="/swaps"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <ArrowLeftRight className="w-4 h-4" />
                Permintaan & Sesi
              </NavLink>
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <UserCircle className="w-4 h-4" />
                Profil & Skill
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </>
          ) : (
            <>
              <NavLink to="/" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                Beranda
              </NavLink>
              <NavLink
                to="/explore"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                Eksplorasi Partner
              </NavLink>
              <div className="pt-2 flex gap-2">
                <Link
                  to="/auth?mode=login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-slate-700"
                >
                  Masuk
                </Link>
                <Link
                  to="/auth?mode=register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold"
                >
                  Daftar
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}
