import React from 'react';
import { Bot, Droplet, Sparkles, Footprints, Flame, Bell, Play, Menu } from 'lucide-react';

export default function Header({ activeTab, setActiveTab, user, shoes, onOpenLiveRun, onToggleMobileMenu }) {
  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Utama';
      case 'training': return 'Volume Latihan Tahunan';
      case 'progress': return 'Tren Kebugaran CTL/ATL & Target Pace';
      case 'plans': return 'Sesi Lari Live GPS & Rencana Program';
      case 'social': return 'Feed Komunitas & Tantangan Lari';
      case 'gear': return 'Rak Sepatu (Gear Tracker)';
      case 'coaching': return 'Sesi Coaching AI & Quick Tips';
      case 'admin': return 'Panel Admin Kelola Member';
      default: return 'PacePilot AI';
    }
  };

  const getSubTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Pantau rangkuman telemetri lari, target mingguan, dan quick tips.';
      case 'training': return 'Visualisasi data olahraga multi-cabang terpadu dengan tren Recharts.';
      case 'progress': return 'Formula fisiologis deteksi dini overtraining, kesegaran, dan proyeksi pace.';
      case 'plans': return 'Rekam lari langsung dengan GPS/HP, upload file GPX/TCX, dan replay peta.';
      case 'social': return 'Berinteraksi, beri Kudos, ikuti Tantangan Komunitas, dan update status photo.';
      case 'gear': return 'Pantau kilometer sol sepatu lari Anda untuk proteksi lutut dari benturan.';
      case 'coaching': return 'Tanya jawab AI, saran nutrisi, dan pemanasan dinamis 5 menit.';
      case 'admin': return 'Kelola level, VO2Max, dan publikasi pengumuman untuk seluruh member platform.';
      default: return 'AI Running Engine';
    }
  };

  const activeShoe = shoes.find(s => s.active);
  const shoeWarning = activeShoe && activeShoe.mileage >= activeShoe.limit - 50;
  
  // Safe read user-keyed VO2Max (0 baseline if clean account)
  const userVo2Max = user.vo2maxHistory && user.vo2maxHistory.length > 0 
    ? user.vo2maxHistory[user.vo2maxHistory.length - 1].value 
    : 0;

  const getVO2MaxStatus = (val) => {
    if (val === 0) return { text: 'Belum Terkalkulasi ⏱️', color: 'text-slate-500 bg-slate-100' };
    if (val > 55) return { text: 'Excellent 🔥', color: 'text-violet-600 bg-violet-100' };
    if (val > 47) return { text: 'Good ⭐', color: 'text-fuchsia-600 bg-fuchsia-100' };
    return { text: 'Average 👍', color: 'text-emerald-600 bg-emerald-100' };
  };

  return (
    <header className="min-h-[64px] h-auto bg-white/70 backdrop-blur-xl border-b border-slate-200/50 px-3 sm:px-6 lg:px-8 py-3 flex items-center justify-between shrink-0 z-20 shadow-sm gap-2">
      
      {/* Title & Mobile Toggle */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          className="md:hidden p-2.5 rounded-2xl text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-90 shrink-0 cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center transition-transform"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-extrabold text-slate-800 tracking-tight truncate">{getTitle()}</h2>
          <p className="text-[10px] text-slate-500 font-semibold mt-0.5 truncate hidden sm:block">{getSubTitle()}</p>
        </div>
      </div>

      {/* Right Row Metrics */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        
        {/* Dynamic Sync Widget (Hidden on small mobile screens to keep layout clean) */}
        <div className="hidden md:flex items-center gap-4 text-right text-[10px] font-bold">
          {/* Active Program */}
          <div className="border-r border-slate-200/60 pr-3">
            <span className="text-slate-400 block uppercase tracking-wider text-[9px]">Program</span>
            {user.activeProgramId ? (
              <span className="font-extrabold text-violet-600 uppercase tracking-widest text-[10px] mt-0.5 block">
                {user.activeProgramId}
              </span>
            ) : (
              <span className="font-extrabold text-slate-400 mt-0.5 block">N/A</span>
            )}
          </div>

          {/* VO2Max Widget */}
          <div className="pr-1">
            <span className="text-slate-400 block uppercase tracking-wider text-[9px]">VO2Max</span>
            <div className="flex items-center justify-end gap-1.5 mt-0.5">
              <span className="text-slate-800 text-xs font-extrabold">
                {userVo2Max > 0 ? `${userVo2Max}` : "--"}
              </span>
              <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-extrabold ${getVO2MaxStatus(userVo2Max).color}`}>
                {getVO2MaxStatus(userVo2Max).text.split(' ')[0]}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Start Run Action Button */}
        <button 
          onClick={() => {
            if (onOpenLiveRun) onOpenLiveRun();
            else if (setActiveTab) setActiveTab('plans');
          }}
          className="px-3 py-1.5 sm:px-3.5 sm:py-2 bg-gradient-to-r from-orange-500 via-amber-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-orange-500/20 transition-all hover:scale-105 cursor-pointer uppercase tracking-wider shrink-0"
        >
          <Play className="h-3.5 w-3.5 fill-white" />
          <span className="hidden sm:inline">Mulai Live Lari</span>
          <span className="sm:hidden text-[11px]">Run</span>
        </button>

      </div>
    </header>
  );
}
