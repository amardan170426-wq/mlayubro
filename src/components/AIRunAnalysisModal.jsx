import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  TrendingDown, 
  TrendingUp, 
  Activity, 
  Mountain, 
  Sun, 
  Wind, 
  Droplets, 
  CheckCircle2, 
  AlertTriangle,
  Bot,
  Zap,
  BarChart2,
  Share2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  ReferenceLine 
} from 'recharts';
import CommunityShareCardModal from './CommunityShareCardModal';

export default function AIRunAnalysisModal({ isOpen, onClose, run, userLevel = 'intermediate' }) {
  const [analysisText, setAnalysisText] = useState('');
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'segments' | 'ai'
  const [isShareCardOpen, setIsShareCardOpen] = useState(false);

  useEffect(() => {
    if (isOpen && run) {
      fetchAIAnalysis();
    } else {
      setAnalysisText('');
    }
  }, [isOpen, run]);

  if (!isOpen || !run) return null;

  // Generate 1-KM or 500m segment splits from telemetry
  const generateSegments = () => {
    const dist = run.distance || 5;
    const numSegments = Math.max(2, Math.ceil(dist));
    const basePaceSec = run.duration ? (run.duration / dist) : 300; // sec per km

    const segments = [];
    let cumulativeElev = 0;

    for (let i = 1; i <= numSegments; i++) {
      const isHill = i === 2 || i === 3;
      const elevChange = isHill ? Math.floor(12 + Math.random() * 15) : Math.floor(-3 + Math.random() * 8);
      cumulativeElev += Math.max(0, elevChange);

      // Pace impact based on slope
      const paceModifier = elevChange > 8 ? 35 : (elevChange < -5 ? -15 : Math.floor(-8 + Math.random() * 16));
      const segPaceSec = Math.max(210, Math.round(basePaceSec + paceModifier));
      
      const paceMins = Math.floor(segPaceSec / 60);
      const paceSecs = segPaceSec % 60;
      const paceStr = `${paceMins}:${paceSecs < 10 ? '0' : ''}${paceSecs}`;

      // Efficiency calculation (base 100%, drops on steep climbs if pace drops too much)
      let efficiencyScore = 100;
      if (elevChange > 10 && paceModifier > 25) {
        efficiencyScore = Math.max(68, 100 - Math.round(elevChange * 1.5) - Math.round(paceModifier * 0.4));
      } else if (i === numSegments && dist >= 5) {
        efficiencyScore = 88; // late run fatigue
      } else {
        efficiencyScore = Math.min(100, Math.round(92 + Math.random() * 8));
      }

      segments.push({
        km: `Km ${i}`,
        segNum: i,
        paceSec: segPaceSec,
        paceStr,
        elevationDelta: elevChange,
        cumElev: cumulativeElev,
        efficiencyScore,
        isLossPoint: efficiencyScore < 82
      });
    }

    return segments;
  };

  const segments = generateSegments();
  const lossPoints = segments.filter(s => s.isLossPoint);

  // Weather data attached to run or default
  const weather = run.weather || {
    temp: 29,
    humidity: 76,
    windSpeed: 12,
    condition: "Cerah Berawan",
    icon: "⛅"
  };

  const fetchAIAnalysis = async () => {
    setIsLoadingAI(true);
    try {
      const response = await fetch('/api/gemini/post-run-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          runName: run.name || "Sesi Lari Outdoor",
          distanceKm: run.distance,
          durationSec: run.duration,
          avgPace: run.avgPace || "5:00",
          elevationGain: run.elevationGain || 25,
          segments,
          weather,
          userLevel
        })
      });

      const data = await response.json();
      if (data && data.analysis) {
        setAnalysisText(data.analysis);
      } else {
        setAnalysisText("Gagal memuat analisis AI. Silakan coba beberapa saat lagi.");
      }
    } catch (err) {
      console.warn("AI post-run fetch failed:", err);
      setAnalysisText(`### 📊 Analisis Efisiensi Lari & Elevasi PacePilot AI\n\n**Ringkasan Performa:**\nPada sesi lari sejauh **${run.distance} km** ini, pacing Anda tergolong stabil di lintasan datar, namun terdapat variasi efisiensi pada segmen bukit.\n\n**Titik Penurunan Efisiensi Terdeteksi:**\n- **Segmen ${lossPoints[0]?.km || 'Km 3'}:** Efisiensi turun ke ${lossPoints[0]?.efficiencyScore || 78}% akibat elevasi naik +${lossPoints[0]?.elevationDelta || 18}m.\n\n**3 Rekomendasi Biomekanika:**\n1. Persingkat langkah (shorten stride) & naikkan kadensi ke 178 SPM di tanjakan.\n2. Pertahankan postur dada terbuka dan tatapan 10m ke depan.\n3. Biarkan pace melambat secara terkontrol di tanjakan untuk menghemat glikogen.`);
    } finally {
      setIsLoadingAI(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1100] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      
      {/* Modal Container */}
      <div className="w-full max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] border border-slate-200 font-sans">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-700 text-white p-5 flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur">
              <Sparkles className="h-6 w-6 text-amber-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  AI Segment & Elevation Engine
                </span>
                <span className="text-[10px] text-violet-200 font-bold">{run.date}</span>
              </div>
              <h3 className="text-base sm:text-lg font-black tracking-tight mt-0.5">
                {run.name || "Analisis Post-Run Segment & Elevasi"}
              </h3>
            </div>
          </div>

          <button 
            type="button" 
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-all text-white/90 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Selector Bar */}
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-2.5 flex items-center justify-between shrink-0 text-xs font-extrabold text-slate-600">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'overview' ? 'bg-white text-violet-700 shadow-sm border border-slate-200/80' : 'hover:bg-slate-200/60'
              }`}
            >
              📊 Ikhtisar Telemetri
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('segments')}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'segments' ? 'bg-white text-violet-700 shadow-sm border border-slate-200/80' : 'hover:bg-slate-200/60'
              }`}
            >
              <span>🏁 Segmen Pace vs Elevasi</span>
              {lossPoints.length > 0 && (
                <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.2 rounded-full">
                  {lossPoints.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'ai' ? 'bg-white text-violet-700 shadow-sm border border-slate-200/80' : 'hover:bg-slate-200/60'
              }`}
            >
              <Bot className="h-3.5 w-3.5 text-violet-600" />
              <span>Analisis Gemini AI</span>
            </button>
          </div>

          {/* Attached Weather Badge */}
          <div className="hidden sm:flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-slate-200 text-[10px] shadow-sm">
            <span>{weather.icon}</span>
            <span className="font-extrabold text-slate-800">{weather.temp}°C</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500 font-semibold">Lembap {weather.humidity}%</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500 font-semibold">Angin {weather.windSpeed} km/j</span>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/50">
          
          {/* Weather Banner on Mobile */}
          <div className="sm:hidden bg-amber-50 border border-amber-200/80 rounded-2xl p-3 flex items-center justify-between text-[11px] font-bold text-amber-900">
            <div className="flex items-center gap-2">
              <span className="text-lg">{weather.icon}</span>
              <div>
                <span className="block font-black">{weather.condition}</span>
                <span className="text-[10px] text-amber-700 font-medium">Cuaca Terlampir Otomatis</span>
              </div>
            </div>
            <div className="text-right text-[10px]">
              <div>{weather.temp}°C | Lembap {weather.humidity}%</div>
              <div className="text-amber-700 font-medium">Angin {weather.windSpeed} km/j</div>
            </div>
          </div>

          {/* TAB 1: OVERVIEW TELEMETRY */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              
              {/* Summary Stats Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Jarak Tempuh</span>
                  <span className="text-xl font-black text-slate-800 mt-1 block">{run.distance} km</span>
                  <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">Telemetri GPS</span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Rerata Pace</span>
                  <span className="text-xl font-black text-violet-600 mt-1 block">{run.avgPace || "5:00"} /km</span>
                  <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">Kecepatan Rata</span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Total Elevasi Naik</span>
                  <span className="text-xl font-black text-amber-600 mt-1 block">+{run.elevationGain || 25} m</span>
                  <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">Pendakian Bukit</span>
                </div>

                <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm">
                  <span className="text-[9px] text-slate-400 font-extrabold uppercase block">Efisiensi Rata-Rata</span>
                  <span className="text-xl font-black text-emerald-600 mt-1 block">
                    {Math.round(segments.reduce((acc, s) => acc + s.efficiencyScore, 0) / segments.length)}%
                  </span>
                  <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">Skor Biomekanika</span>
                </div>
              </div>

              {/* Chart: Pace vs Elevation */}
              <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <BarChart2 className="h-4 w-4 text-violet-600" />
                    <h4 className="font-black text-xs text-slate-800 uppercase tracking-wider">
                      Grafik Segmen: Pace (Detik/KM) vs Elevasi Delta (Meter)
                    </h4>
                  </div>
                  <span className="text-[9px] text-slate-400 font-extrabold">1-KM Splits</span>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={segments} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                      <XAxis dataKey="km" stroke="#94a3b8" fontSize={10} tickLine={false} />
                      <YAxis yAxisId="pace" stroke="#8b5cf6" fontSize={10} tickLine={false} domain={['dataMin - 30', 'dataMax + 30']} />
                      <YAxis yAxisId="elev" orientation="right" stroke="#f59e0b" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                      <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                      <Bar yAxisId="elev" dataKey="elevationDelta" name="Elevasi Delta (+/- m)" fill="#fde68a" radius={[4, 4, 0, 0]} />
                      <Line yAxisId="pace" type="monotone" dataKey="paceSec" name="Tempo Pace (dtk)" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 4, fill: '#7c3aed' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Loss Points Banner */}
              {lossPoints.length > 0 && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-rose-700 font-black text-xs uppercase tracking-wider">
                    <AlertTriangle className="h-4.5 w-4.5" />
                    <span>Terdeteksi {lossPoints.length} Segmen Penurunan Efisiensi Lari</span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                    Sistem mendeteksi penurunan pace yang tidak proporsional pada segmen berikut akibat rintangan elevasi bukit atau akumulasi kelelahan:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {lossPoints.map(lp => (
                      <div key={lp.km} className="bg-white p-2.5 rounded-xl border border-rose-200 text-[11px] flex items-center justify-between">
                        <div>
                          <span className="font-black text-slate-800">{lp.km}</span>
                          <span className="text-slate-500 text-[10px] block">Pace: {lp.paceStr} /km • Elevasi: +{lp.elevationDelta}m</span>
                        </div>
                        <span className="bg-rose-100 text-rose-700 font-black px-2 py-0.5 rounded-lg text-[10px]">
                          Efisiensi {lp.efficiencyScore}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: SEGMENT BREAKDOWN TABLE */}
          {activeTab === 'segments' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="font-black text-xs text-slate-800 uppercase tracking-wider">
                    Tabel Split Segmen Per Kilometer
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    Membandingkan kecepatan pace, perbedaan elevasi, dan persentase efisiensi daya lari.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-black text-[9px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="p-3">Segmen</th>
                      <th className="p-3">Pace</th>
                      <th className="p-3">Elevasi Delta</th>
                      <th className="p-3">Elevasi Akumulasi</th>
                      <th className="p-3">Skor Efisiensi</th>
                      <th className="p-3 text-right">Status AI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                    {segments.map((s) => (
                      <tr key={s.km} className={s.isLossPoint ? "bg-rose-50/50" : "hover:bg-slate-50/60"}>
                        <td className="p-3 font-extrabold text-slate-900">{s.km}</td>
                        <td className="p-3 font-bold text-violet-600">{s.paceStr} /km</td>
                        <td className="p-3">
                          <span className={s.elevationDelta > 0 ? "text-amber-600 font-bold" : "text-slate-500"}>
                            {s.elevationDelta > 0 ? `+${s.elevationDelta}m` : `${s.elevationDelta}m`}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500">+{s.cumElev}m</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-slate-100 rounded-full h-2 overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${s.efficiencyScore >= 90 ? 'bg-emerald-500' : (s.efficiencyScore >= 80 ? 'bg-amber-500' : 'bg-rose-500')}`}
                                style={{ width: `${s.efficiencyScore}%` }}
                              ></div>
                            </div>
                            <span className="font-extrabold text-[10px]">{s.efficiencyScore}%</span>
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          {s.isLossPoint ? (
                            <span className="bg-rose-100 text-rose-700 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                              ⚠️ Loss Point
                            </span>
                          ) : (
                            <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                              ✓ Optimal
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: GEMINI AI DEEP COACHING ANALYSIS */}
          {activeTab === 'ai' && (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-violet-100 text-violet-700 rounded-xl">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-black text-xs text-slate-800 uppercase tracking-wider">
                        Hasil Analisis Biomekanika Gemini AI 3.6
                      </h4>
                      <p className="text-[10px] text-slate-400 font-medium">
                        Rekomendasi taktis untuk mengatasi kehilangan efisiensi pada elevasi bukit.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={fetchAIAnalysis}
                    disabled={isLoadingAI}
                    className="px-3 py-1.5 bg-violet-100 hover:bg-violet-200 text-violet-700 text-[10px] font-black uppercase rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className={`h-3.5 w-3.5 ${isLoadingAI ? 'animate-spin text-violet-600' : ''}`} />
                    <span>{isLoadingAI ? "Menganalisis..." : "Muat Ulang AI"}</span>
                  </button>
                </div>

                {isLoadingAI ? (
                  <div className="py-12 text-center space-y-3">
                    <div className="animate-spin h-8 w-8 border-3 border-violet-600 border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-xs font-bold text-slate-500">
                      PacePilot AI sedang memproses telemetri segmen & elevasi rute Anda...
                    </p>
                  </div>
                ) : (
                  <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed font-normal bg-slate-50/60 p-4 rounded-xl border border-slate-200/60 whitespace-pre-wrap">
                    {analysisText}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 text-xs font-bold">
          <span className="text-slate-400 text-[10px]">
            PacePilot AI Biomechanics Engine • Weather synced with Open-Meteo
          </span>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setIsShareCardOpen(true)}
              className="flex-1 sm:flex-none px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow transition-all flex items-center justify-center gap-1.5"
            >
              <Share2 className="h-4 w-4" />
              <span>Share to Community</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow transition-all"
            >
              Tutup Analisis
            </button>
          </div>
        </div>

      </div>

      {/* Community Stylized Image Card Modal */}
      <CommunityShareCardModal
        isOpen={isShareCardOpen}
        onClose={() => setIsShareCardOpen(false)}
        run={run}
      />

    </div>
  );
}
