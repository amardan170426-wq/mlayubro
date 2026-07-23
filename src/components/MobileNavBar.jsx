import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Play, 
  Dumbbell, 
  Bot, 
  Users, 
  Menu, 
  Sparkles,
  BarChart3,
  TrendingUp,
  Footprints,
  X,
  Zap
} from 'lucide-react';

export default function MobileNavBar({ activeTab, setActiveTab, onOpenLiveRun, onToggleMobileMenu }) {
  const [activeHapticId, setActiveHapticId] = useState(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  // Trigger Simulated & Native Haptic Feedback (Vibration + Micro-tactile Audio Click)
  const triggerHaptic = (id, intensity = 'normal') => {
    setActiveHapticId(id);
    setTimeout(() => setActiveHapticId(null), 300);

    // 1. Native Mobile Vibration Motor API
    if (typeof window !== 'undefined' && 'navigator' in window && window.navigator.vibrate) {
      try {
        if (intensity === 'heavy') {
          window.navigator.vibrate([18, 30, 18]);
        } else {
          window.navigator.vibrate(14);
        }
      } catch (err) {
        // Silence errors on restricted browsers
      }
    }

    // 2. Synthetic Audio Micro-click Simulation (Synthesizer tactile click fallback)
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(intensity === 'heavy' ? 180 : 520, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.025);

        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.025);
      }
    } catch (e) {
      // Browser audio policy might silence prior to user interaction
    }
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Home',
      icon: LayoutDashboard,
      color: 'text-violet-600',
      activeBg: 'bg-violet-500/15'
    },
    {
      id: 'strength',
      label: 'Strength',
      icon: Dumbbell,
      color: 'text-emerald-600',
      activeBg: 'bg-emerald-500/15'
    },
    // Center Hero: Live Run GPS
    {
      id: 'run_gps',
      isHero: true,
      label: 'Live GPS',
      icon: Play,
      color: 'text-amber-500'
    },
    {
      id: 'coaching',
      label: 'AI Coach',
      icon: Bot,
      color: 'text-indigo-600',
      activeBg: 'bg-indigo-500/15'
    },
    {
      id: 'social',
      label: 'Komunitas',
      icon: Users,
      color: 'text-fuchsia-600',
      activeBg: 'bg-fuchsia-500/15'
    }
  ];

  const secondaryItems = [
    { id: 'training', label: 'Volume Latihan', icon: BarChart3 },
    { id: 'progress', label: 'Tren Kebugaran', icon: TrendingUp },
    { id: 'gear', label: 'Rak Sepatu', icon: Footprints },
  ];

  return (
    <>
      {/* Expanded Quick Navigation Sheet for Secondary Tabs */}
      <AnimatePresence>
        {showMoreMenu && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="md:hidden fixed inset-x-0 bottom-20 z-40 px-4 pb-2"
          >
            <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-3xl p-4 shadow-2xl text-white space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Menu className="h-4 w-4 text-violet-400" /> Navigasi Lainnya
                </span>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('close_sheet');
                    setShowMoreMenu(false);
                  }}
                  className="p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {secondaryItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(item.id);
                        setActiveTab(item.id);
                        setShowMoreMenu(false);
                      }}
                      className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-bold border ${
                        isActive 
                          ? 'bg-violet-600 text-white border-violet-400 shadow-lg shadow-violet-600/30' 
                          : 'bg-slate-850 hover:bg-slate-800 text-slate-300 border-slate-800'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-[10px] truncate max-w-full">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Thumb-Friendly Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-2xl border-t border-slate-200/80 px-2 pt-1.5 pb-2 shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
        <div className="max-w-md mx-auto flex items-end justify-between relative px-1">
          
          {navItems.map((item) => {
            const isSelected = activeTab === item.id;
            const isHapticActive = activeHapticId === item.id;

            // Render Center Hero Button (Live GPS Run)
            if (item.isHero) {
              return (
                <div key={item.id} className="relative -top-5 flex flex-col items-center justify-center shrink-0">
                  {/* Subtle Pulse Halo */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 blur-md opacity-60 animate-pulse pointer-events-none"></div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => {
                      triggerHaptic('run_gps', 'heavy');
                      onOpenLiveRun();
                    }}
                    className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-400 text-white shadow-xl shadow-orange-500/40 border-4 border-white flex flex-col items-center justify-center gap-0.5 cursor-pointer focus:outline-none"
                    aria-label="Mulai Live Lari GPS"
                  >
                    <Play className="h-6 w-6 fill-white ml-0.5 animate-bounce" />
                    
                    {/* Visual Haptic Expansion Ring on Tap */}
                    {isHapticActive && (
                      <span className="absolute inset-0 rounded-full border-4 border-amber-300 animate-ping pointer-events-none"></span>
                    )}
                  </motion.button>
                  <span className="text-[9px] font-black text-amber-600 uppercase tracking-wider mt-1 drop-shadow-sm">
                    GPS RUN
                  </span>
                </div>
              );
            }

            const Icon = item.icon;

            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => {
                  triggerHaptic(item.id);
                  setActiveTab(item.id);
                  setShowMoreMenu(false);
                }}
                className={`relative flex-1 min-h-[48px] py-1 px-1 flex flex-col items-center justify-center rounded-2xl transition-all cursor-pointer select-none touch-manipulation ${
                  isSelected ? `${item.color} font-black` : 'text-slate-400 font-extrabold hover:text-slate-600'
                }`}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {/* Active Indicator Backdrop Pill */}
                {isSelected && (
                  <motion.div
                    layoutId="activeTabBadge"
                    className={`absolute inset-x-1.5 inset-y-1 ${item.activeBg || 'bg-slate-100'} rounded-2xl -z-10`}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}

                {/* Icon with scaling */}
                <div className="relative">
                  <Icon className={`h-5 w-5 transition-transform duration-200 ${isSelected ? 'scale-110' : 'scale-100'}`} />

                  {/* Active Dot Accent */}
                  {isSelected && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-current"></span>
                  )}
                </div>

                <span className="text-[10px] mt-0.5 tracking-tight font-black leading-none">
                  {item.label}
                </span>

                {/* Haptic Visual Ripple Feedback Effect */}
                {isHapticActive && (
                  <motion.span
                    initial={{ opacity: 0.8, scale: 0.5 }}
                    animate={{ opacity: 0, scale: 1.4 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 rounded-2xl bg-current opacity-20 pointer-events-none"
                  />
                )}
              </motion.button>
            );
          })}

          {/* Quick Drawer Button to trigger secondary items */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => {
              triggerHaptic('more_menu');
              setShowMoreMenu(!showMoreMenu);
            }}
            className={`flex-0.8 min-h-[48px] py-1 px-1.5 flex flex-col items-center justify-center rounded-2xl transition-all cursor-pointer select-none ${
              showMoreMenu ? 'text-violet-600 bg-violet-50 font-black' : 'text-slate-400 font-extrabold hover:text-slate-600'
            }`}
            aria-label="Menu Tambahan"
          >
            <Menu className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 tracking-tight font-black leading-none">
              Lainnya
            </span>
          </motion.button>

        </div>
      </nav>
    </>
  );
}
