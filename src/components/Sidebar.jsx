import React from 'react';
import { 
  LayoutDashboard, 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Users, 
  Footprints, 
  Bot, 
  ShieldCheck,
  LogOut,
  Zap,
  ChevronRight,
  Dumbbell
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, isMobileOpen, onCloseMobile }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard Utama', icon: LayoutDashboard },
    { id: 'plans', label: 'Sesi Lari & Live GPS', icon: Calendar },
    { id: 'strength', label: 'Strength Training', icon: Dumbbell },
    { id: 'social', label: 'Komunitas & Challenge', icon: Users },
    { id: 'training', label: 'Volume Latihan', icon: BarChart3 },
    { id: 'progress', label: 'Tren Kebugaran', icon: TrendingUp },
    { id: 'coaching', label: 'Coaching AI & Tips', icon: Bot },
    { id: 'gear', label: 'Rak Sepatu (Gear)', icon: Footprints },
  ];

  // Admin Panel appears ONLY if user is truly admin!
  if (user && user.role === 'admin') {
    menuItems.push({ id: 'admin', label: 'Kelola Member', icon: ShieldCheck });
  }

  const content = (
    <aside className="w-64 bg-white/95 backdrop-blur-xl border-r border-slate-200/60 flex flex-col h-full shrink-0 z-30 shadow-md">
      {/* Brand Logo */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-violet-500 via-fuchsia-400 to-indigo-500 p-2 rounded-xl shadow-md shadow-violet-500/10">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-lg text-slate-800 tracking-tight">Pace<span className="text-violet-600">Pilot</span></span>
            <span className="block text-[9px] text-violet-500/80 font-bold uppercase tracking-widest mt-0.5">AI Coach Core</span>
          </div>
        </div>

        {onCloseMobile && (
          <button 
            type="button" 
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            ✕
          </button>
        )}
      </div>

      {/* User Mini-Profile */}
      <div className="p-5 border-b border-slate-100 bg-white/30">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 flex items-center justify-center font-extrabold text-violet-600 text-sm shadow-sm relative">
            {user.name.split(' ').map(n => n[0]).join('')}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full"></span>
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-slate-800 truncate">{user.name}</h4>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`px-2 py-0.5 text-[8px] font-extrabold rounded-full uppercase tracking-wider ${
                user.level === 'pro' 
                  ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20' 
                  : user.level === 'intermediate'
                  ? 'bg-violet-500/10 text-violet-600 border border-violet-500/20'
                  : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
              }`}>
                {user.level}
              </span>
              {user.role === 'admin' && (
                <span className="px-2 py-0.5 text-[8px] font-extrabold rounded-full uppercase tracking-wider bg-indigo-500/10 text-indigo-600 border border-indigo-500/20">
                  Admin
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (onCloseMobile) onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all duration-300 group ${
                isActive
                  ? 'pill-active transform scale-[1.02]'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-violet-500/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-4.5 w-4.5 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-violet-500'}`} />
                <span>{item.label}</span>
              </div>
              <ChevronRight className={`h-3 w-3 transition-transform duration-300 ${isActive ? 'text-white opacity-90' : 'text-slate-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5'}`} />
            </button>
          );
        })}
      </nav>

      {/* Footer Logout Button */}
      {onLogout && (
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-extrabold transition-all border border-rose-100"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar Akun</span>
          </button>
        </div>
      )}
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full shrink-0">
        {content}
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative h-full max-w-[280px] w-full animate-in slide-in-from-left duration-300">
            {content}
          </div>
          <div className="flex-1" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
}
