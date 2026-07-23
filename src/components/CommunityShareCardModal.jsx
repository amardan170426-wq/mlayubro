import React, { useState, useRef } from 'react';
import { 
  X, 
  Download, 
  Share2, 
  Sparkles, 
  Trophy, 
  Flame, 
  MapPin, 
  Zap, 
  Copy, 
  Check, 
  ShieldCheck, 
  Wind, 
  Thermometer,
  Layers,
  Award
} from 'lucide-react';
import html2canvas from 'html2canvas';

export default function CommunityShareCardModal({ 
  isOpen, 
  onClose, 
  run, 
  user = { name: 'Siswa Lari', level: 'Intermediate' },
  triggerNotification 
}) {
  const cardRef = useRef(null);
  const [selectedTheme, setSelectedTheme] = useState('orange'); // 'orange' | 'gold' | 'emerald' | 'violet'
  const [isDownloading, setIsDownloading] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [isPostedToFeed, setIsPostedToFeed] = useState(false);

  if (!isOpen || !run) return null;

  // Theme Styles map
  const themes = {
    orange: {
      name: '🔥 Cyber Orange',
      bgClass: 'from-slate-950 via-slate-900 to-slate-950 border-orange-500/40',
      accentText: 'text-[#ff5722]',
      accentBg: 'bg-[#ff5722]',
      accentBorder: 'border-[#ff5722]/50',
      badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
      mapStroke: '#ff5722',
      glowShadow: 'shadow-orange-500/20'
    },
    gold: {
      name: '🏆 Gold Champion',
      bgClass: 'from-amber-950/80 via-slate-900 to-slate-950 border-amber-500/40',
      accentText: 'text-amber-400',
      accentBg: 'bg-amber-500',
      accentBorder: 'border-amber-500/50',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      mapStroke: '#f59e0b',
      glowShadow: 'shadow-amber-500/20'
    },
    emerald: {
      name: '🌿 Emerald Runner',
      bgClass: 'from-emerald-950/80 via-slate-900 to-slate-950 border-emerald-500/40',
      accentText: 'text-emerald-400',
      accentBg: 'bg-emerald-500',
      accentBorder: 'border-emerald-500/50',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      mapStroke: '#10b981',
      glowShadow: 'shadow-emerald-500/20'
    },
    violet: {
      name: '⚡ Electric Violet',
      bgClass: 'from-violet-950/80 via-slate-900 to-slate-950 border-violet-500/40',
      accentText: 'text-violet-400',
      accentBg: 'bg-violet-500',
      accentBorder: 'border-violet-500/50',
      badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
      mapStroke: '#8b5cf6',
      glowShadow: 'shadow-violet-500/20'
    }
  };

  const currentTheme = themes[selectedTheme] || themes.orange;

  // Extract run properties with fallbacks
  const dist = typeof run.distance === 'number' ? run.distance.toFixed(2) : (run.distance || '5.20');
  const durSec = run.duration || 1560;
  const mins = Math.floor(durSec / 60);
  const secs = durSec % 60;
  const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  const pace = run.avgPace || '4:52';
  const elev = run.elevationGain || 28;
  const cal = run.calories || Math.round(parseFloat(dist) * 65);
  const runName = run.name || 'Sesi Lari Outdoor GPS';
  const runDate = run.date || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  // Calculate personal records achieved in this run
  const calculatePersonalRecords = () => {
    const prs = [];
    const distanceVal = parseFloat(dist);

    if (distanceVal >= 5.0) {
      prs.push({
        id: 'pr_5k',
        title: '🏆 Rekor Jarak 5K+',
        desc: `Menyelesaikan ${dist} KM dalam ${timeStr}`,
        badge: 'Top Milestone'
      });
    } else if (distanceVal >= 3.0) {
      prs.push({
        id: 'pr_3k',
        title: '⚡ Rekor Pace 3K',
        desc: `Pace rata-rata ${pace} /km`,
        badge: 'Speed Record'
      });
    }

    if (elev >= 25) {
      prs.push({
        id: 'pr_elev',
        title: '⛰️ Rekor Elevasi Naik',
        desc: `Pendakian +${elev}m bukit`,
        badge: 'Hill Climber'
      });
    }

    prs.push({
      id: 'pr_streak',
      title: '🔥 Untaian Konsistensi',
      desc: 'Sesi latihan aktif beruntun hari ini',
      badge: 'Consistency'
    });

    return prs;
  };

  const personalRecords = calculatePersonalRecords();

  // Helper to generate SVG polyline path from lat/lon points
  const renderSVGRoutePath = () => {
    let pts = run.points || [];
    if (!pts || pts.length < 2) {
      // Default geometric loop coordinates if no GPS points
      pts = [
        { lat: -7.7956, lon: 110.3695 },
        { lat: -7.7965, lon: 110.3710 },
        { lat: -7.7980, lon: 110.3725 },
        { lat: -7.7995, lon: 110.3715 },
        { lat: -7.7985, lon: 110.3690 },
        { lat: -7.7968, lon: 110.3685 },
        { lat: -7.7956, lon: 110.3695 }
      ];
    }

    const lats = pts.map(p => p.lat);
    const lons = pts.map(p => p.lon);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);

    const latDiff = maxLat - minLat || 0.001;
    const lonDiff = maxLon - minLon || 0.001;

    // SVG Canvas viewBox: 300 x 140
    const svgWidth = 300;
    const svgHeight = 140;
    const padding = 20;

    const svgPoints = pts.map(p => {
      const x = padding + ((p.lon - minLon) / lonDiff) * (svgWidth - padding * 2);
      const y = svgHeight - padding - ((p.lat - minLat) / latDiff) * (svgHeight - padding * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const startPt = pts[0];
    const endPt = pts[pts.length - 1];

    const startX = (padding + ((startPt.lon - minLon) / lonDiff) * (svgWidth - padding * 2)).toFixed(1);
    const startY = (svgHeight - padding - ((startPt.lat - minLat) / latDiff) * (svgHeight - padding * 2)).toFixed(1);

    const endX = (padding + ((endPt.lon - minLon) / lonDiff) * (svgWidth - padding * 2)).toFixed(1);
    const endY = (svgHeight - padding - ((endPt.lat - minLat) / latDiff) * (svgHeight - padding * 2)).toFixed(1);

    return (
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Glow Line */}
        <polyline
          fill="none"
          stroke={currentTheme.mapStroke}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.4"
          filter="url(#glow)"
          points={svgPoints}
        />

        {/* Primary Line */}
        <polyline
          fill="none"
          stroke={currentTheme.mapStroke}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={svgPoints}
        />

        {/* Start Point Marker (Green Dot) */}
        <circle cx={startX} cy={startY} r="5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />

        {/* End Point Marker (Finish Pin) */}
        <circle cx={endX} cy={endY} r="5" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" />
      </svg>
    );
  };

  // Download Card as PNG Image using html2canvas
  const handleDownloadPNG = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);

    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 3, // High quality 3x resolution
        backgroundColor: '#090d16',
        useCORS: true,
        logging: false
      });

      const imageURI = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `PacePilot_Run_${dist}KM_${Date.now()}.png`;
      link.href = imageURI;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (triggerNotification) {
        triggerNotification('📥 Card Lari Berhasil Di-download sebagai Gambar PNG HD!');
      }
    } catch (err) {
      console.error('Failed to generate image card:', err);
      alert('Gagal membuat gambar PNG. Menggunakan fallback capture.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Copy Summary Text
  const handleCopySummaryText = () => {
    const text = `🏃‍♂️ ${runName}\n📏 Jarak: ${dist} KM\n⏱️ Waktu: ${timeStr}\n⚡ Pace: ${pace} /km\n⛰️ Elevasi: +${elev}m\n🏆 Record: ${personalRecords.map(p => p.title).join(' • ')}\n\nDirekam dengan PacePilot GPS Running Engine 🚀`;
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);

    if (triggerNotification) {
      triggerNotification('📋 Ringkasan Teks Berhasil Disalin ke Clipboard!');
    }
  };

  // Post Activity Card directly to Local Global Feed
  const handlePostToCommunityFeed = () => {
    try {
      const existingFeedStr = localStorage.getItem('global_feed');
      const existingFeed = existingFeedStr ? JSON.parse(existingFeedStr) : [];

      const newFeedPost = {
        id: 'feed_card_' + Date.now(),
        userName: user.name || 'Runner',
        userLevel: user.level || 'Intermediate',
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: runName,
        notes: `🏃 Sesi lari ${dist} KM dengan hasil personal records baru! Pacing konsisten di ${pace}/km. #PacePilot`,
        kudos: 3,
        hasKudosed: true,
        comments: [
          { id: 'c1', userName: 'Coach Rio', text: 'Mantap bang! Pacingnya sangat rapi di kilometer akhir ⚡' }
        ],
        distanceKm: parseFloat(dist),
        durationMin: Math.round(durSec / 60),
        avgPace: pace,
        elevation: elev,
        calories: cal,
        points: run.points || [],
        prs: personalRecords.map(p => p.title)
      };

      const updatedFeed = [newFeedPost, ...existingFeed];
      localStorage.setItem('global_feed', JSON.stringify(updatedFeed));

      setIsPostedToFeed(true);
      if (triggerNotification) {
        triggerNotification('🌐 Kartu Lari Berhasil Dibagikan ke Feed Komunitas PacePilot!');
      }
    } catch (e) {
      console.warn("Failed posting to feed:", e);
    }
  };

  return (
    <div className="fixed inset-0 z-[1200] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in font-sans">
      
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Top Header */}
        <div className="bg-slate-900 border-b border-slate-800 p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-2xl text-slate-950 shadow-md">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wider">
                Kartu Bagikan Komunitas
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">
                Gambar visual stylized siap di-export & diposting ke media sosial
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-full transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          
          {/* Theme Selector Pills */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Pilih Tema Desain Kartu:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {Object.entries(themes).map(([key, t]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedTheme(key)}
                  className={`p-2 rounded-xl text-xs font-black transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                    selectedTheme === key
                      ? `${t.badgeClass} shadow-md`
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* THE STYLIZED SHARE CARD ITSELF (CAPTURED BY HTML2CANVAS) */}
          <div className="flex justify-center my-2">
            <div
              id="pacepilot-share-card"
              ref={cardRef}
              className={`w-full max-w-[420px] bg-gradient-to-br ${currentTheme.bgClass} border ${currentTheme.accentBorder} rounded-3xl p-5 shadow-2xl text-white relative overflow-hidden space-y-4 transition-all duration-300 ${currentTheme.glowShadow}`}
            >
              {/* Background Glow Accent Circles */}
              <div className="absolute -top-16 -right-16 w-36 h-36 rounded-full bg-orange-500/10 blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-16 -left-16 w-36 h-36 rounded-full bg-violet-500/10 blur-3xl pointer-events-none"></div>

              {/* CARD HEADER: USER INFO & BRAND */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl ${currentTheme.accentBg} text-slate-950 font-black flex items-center justify-center text-sm shadow-md`}>
                    {user.name ? user.name.slice(0, 2).toUpperCase() : 'PP'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-sm text-white">{user.name || 'Runner PacePilot'}</span>
                      <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-md ${currentTheme.badgeClass} uppercase`}>
                        {user.level || 'Intermediate'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium block">{runDate}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-[10px] font-black uppercase tracking-wider block ${currentTheme.accentText}`}>
                    PacePilot AI
                  </span>
                  <span className="text-[8px] text-slate-400 uppercase tracking-widest block font-extrabold">
                    GPS VERIFIED
                  </span>
                </div>
              </div>

              {/* RUN TITLE & WEATHER BADGE */}
              <div className="space-y-1">
                <h4 className="font-black text-base text-white tracking-tight flex items-center gap-1.5">
                  <span>{runName}</span>
                </h4>
                <div className="flex items-center gap-2 text-[10px] text-slate-300 font-semibold flex-wrap">
                  <span className="bg-slate-900/80 px-2 py-0.5 rounded-lg border border-slate-800 flex items-center gap-1">
                    <Thermometer className="h-3 w-3 text-amber-400" /> 28°C
                  </span>
                  <span className="bg-slate-900/80 px-2 py-0.5 rounded-lg border border-slate-800 flex items-center gap-1">
                    <Wind className="h-3 w-3 text-sky-400" /> Angin 12 km/h TL
                  </span>
                  <span className="bg-slate-900/80 px-2 py-0.5 rounded-lg border border-slate-800 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-emerald-400" /> Cuaca Optimal
                  </span>
                </div>
              </div>

              {/* ROUTE MAP GRAPHIC OVERLAY */}
              <div className="bg-slate-950/80 rounded-2xl p-3 border border-slate-800/80 h-36 flex items-center justify-center relative overflow-hidden shadow-inner">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10 pointer-events-none"></div>
                {renderSVGRoutePath()}
                <div className="absolute bottom-2 left-3 z-20 flex items-center gap-2 text-[9px] font-extrabold text-slate-400">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Start</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Finish</span>
                </div>
              </div>

              {/* GIANT STATS DISPLAY GRID */}
              <div className="grid grid-cols-3 gap-2.5 bg-slate-900/90 p-3.5 rounded-2xl border border-slate-800">
                <div className="text-center col-span-3 sm:col-span-1 border-b sm:border-b-0 sm:border-r border-slate-800 pb-2 sm:pb-0">
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">TOTAL JARAK</span>
                  <span className={`text-3xl font-black ${currentTheme.accentText} tracking-tight block mt-0.5 font-mono`}>
                    {dist} <span className="text-xs font-bold text-slate-400">KM</span>
                  </span>
                </div>

                <div className="text-center">
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">RERATA PACE</span>
                  <span className="text-lg font-black text-white tracking-tight block mt-1 font-mono">
                    {pace} <span className="text-[10px] font-bold text-slate-400">/km</span>
                  </span>
                </div>

                <div className="text-center border-l border-slate-800">
                  <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">DURASI</span>
                  <span className="text-lg font-black text-white tracking-tight block mt-1 font-mono">
                    {timeStr}
                  </span>
                </div>
              </div>

              {/* SECONDARY METRICS ROW */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                <div className="bg-slate-900/70 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-400">⛰️ Elevasi Naik:</span>
                  <span className="text-amber-400 font-black">+{elev} m</span>
                </div>
                <div className="bg-slate-900/70 p-2 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-400">🔥 Kalori Terbakar:</span>
                  <span className="text-rose-400 font-black">{cal} kcal</span>
                </div>
              </div>

              {/* PERSONAL RECORDS (PRs) SUMMARY SECTION */}
              <div className="space-y-1.5 pt-1 border-t border-white/10">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5" /> Ringkasan Personal Records (PRs) Sesi Ini:
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {personalRecords.map((pr) => (
                    <div key={pr.id} className="bg-slate-900/90 border border-amber-500/30 p-2 rounded-xl flex items-center gap-2">
                      <div className="p-1 bg-amber-500/20 text-amber-400 rounded-lg shrink-0">
                        <Award className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-extrabold text-white block truncate">{pr.title}</span>
                        <span className="text-[8px] text-slate-400 font-medium block truncate">{pr.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* FOOTER WATERMARK */}
              <div className="flex items-center justify-between text-[8px] font-extrabold text-slate-500 pt-2 border-t border-slate-800/80">
                <span>PacePilot Community #KeepPacing</span>
                <span>Powered by Gemini AI Engine</span>
              </div>

            </div>
          </div>

        </div>

        {/* Modal Action Buttons */}
        <div className="bg-slate-900 border-t border-slate-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopySummaryText}
              className="flex-1 sm:flex-none px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-700 cursor-pointer transition-all"
            >
              {copiedText ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              <span>{copiedText ? 'Teks Tersalin!' : 'Salin Ringkasan'}</span>
            </button>

            <button
              type="button"
              onClick={handlePostToCommunityFeed}
              disabled={isPostedToFeed}
              className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                isPostedToFeed 
                  ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-400 shadow-md'
              }`}
            >
              {isPostedToFeed ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
              <span>{isPostedToFeed ? 'Sudah Dibagikan' : 'Bagikan ke Feed'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadPNG}
            disabled={isDownloading}
            className={`w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl cursor-pointer transition-all ${
              currentTheme.accentBg
            } text-slate-950 hover:brightness-110 active:scale-95`}
          >
            {isDownloading ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-slate-950 border-t-transparent rounded-full"></div>
                <span>Mengeksport PNG HD...</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>Download Gambar (PNG HD)</span>
              </>
            )}
          </button>

        </div>

      </div>

    </div>
  );
}
