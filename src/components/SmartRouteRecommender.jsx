import React, { useState, useMemo } from 'react';
import { Sparkles, Bot, Zap, CloudSun, Heart, ChevronDown, ChevronUp, Check, ArrowRight, Wind, Thermometer, Compass, ShieldCheck } from 'lucide-react';
import { getSmartRouteRecommendation } from '../utils/routeClassifier';
import RouteThumbnail from './RouteThumbnail';

export default function SmartRouteRecommender({
  savedRoutes = [],
  userRecovery = { score: 85, fatigue: 'Low' },
  currentWeather = { temp: 27, humidity: 75, windSpeed: 11, windDeg: 45 },
  selectedRouteId,
  onSelectRoute
}) {
  const [targetGoal, setTargetGoal] = useState('auto'); // 'auto' | 'recovery' | 'endurance' | 'hills'
  const [showAllOptions, setShowAllOptions] = useState(false);

  // Compute AI Route Analysis
  const recommendationData = useMemo(() => {
    return getSmartRouteRecommendation(savedRoutes, userRecovery, currentWeather, targetGoal);
  }, [savedRoutes, userRecovery, currentWeather, targetGoal]);

  if (!recommendationData || !recommendationData.topPick) return null;

  const { topPick, allEvaluated } = recommendationData;
  const windDirInfo = currentWeather.windDir || { code: 'TL', arrow: '↗️', label: 'Timur Laut' };

  return (
    <div className="bg-gradient-to-br from-violet-900/40 via-slate-900 to-slate-950 border border-violet-500/30 rounded-3xl p-4 sm:p-5 shadow-xl text-white relative overflow-hidden my-3">
      {/* Background Decorative Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 blur-3xl rounded-full pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-violet-500/20 pb-3.5 mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-violet-500 to-amber-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-violet-500/20">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                AI Smart Route Recommender
              </h4>
              <span className="bg-violet-500/20 text-violet-300 font-black text-[9px] px-2 py-0.5 rounded-full border border-violet-500/30 uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-400 animate-pulse" />
                <span>Live Weather AI</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              Rekomendasi rute adaptif berdasarkan suhu real-time & arah angin
            </p>
          </div>
        </div>

        {/* Target Goal Selector */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-2xl border border-slate-800 shrink-0">
          {[
            { id: 'auto', label: '🤖 Auto AI' },
            { id: 'recovery', label: '🌱 Pemulihan' },
            { id: 'endurance', label: '🚀 Endurance' },
            { id: 'hills', label: '⛰️ Tanjakan' }
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setTargetGoal(g.id)}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-black transition-all cursor-pointer ${
                targetGoal === g.id
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Context Badge Bar with Live Wind Direction & Temp */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px] font-extrabold mb-3.5">
        <div className="bg-slate-900/80 border border-slate-800 p-2 rounded-xl flex items-center gap-2">
          <Heart className="h-3.5 w-3.5 text-rose-400 shrink-0" />
          <div>
            <span className="text-slate-400 text-[8px] uppercase block">Pemulihan Tubuh</span>
            <span className="text-emerald-400 font-black">{userRecovery.score || 85}% Score • HRV Optimal</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-2 rounded-xl flex items-center gap-2">
          <CloudSun className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <div>
            <span className="text-slate-400 text-[8px] uppercase block">Cuaca & Suhu Real-Time</span>
            <span className="text-amber-300 font-black">{currentWeather.temp || 27}°C • Kelembaban {currentWeather.humidity || 75}%</span>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-slate-900/80 border border-slate-800 p-2 rounded-xl flex items-center gap-2">
          <Wind className="h-3.5 w-3.5 text-sky-400 shrink-0" />
          <div>
            <span className="text-slate-400 text-[8px] uppercase block">Kecepatan & Arah Angin</span>
            <span className="text-sky-300 font-black">
              {currentWeather.windSpeed || 11} km/h • {windDirInfo.code} {windDirInfo.arrow} ({windDirInfo.label})
            </span>
          </div>
        </div>
      </div>

      {/* Top Pick Recommendation Card */}
      <div className="bg-slate-950/90 border border-amber-500/40 rounded-2xl p-3.5 sm:p-4 relative shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <RouteThumbnail coordinates={topPick.coords} className="w-24 h-16 shrink-0 border border-amber-500/30" />

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-amber-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                  🏆 Rekomendasi Utama ({topPick.matchScore}% Match)
                </span>
                <span className={`px-2 py-0.5 rounded-md font-extrabold text-[9px] border ${topPick.classification.elevationBadgeClass}`}>
                  {topPick.classification.elevationIcon} {topPick.classification.elevationLabel}
                </span>
                <span className={`px-2 py-0.5 rounded-md font-extrabold text-[9px] border ${topPick.classification.distanceBadgeClass}`}>
                  {topPick.classification.distanceIcon} {topPick.classification.distanceLabel}
                </span>
              </div>

              <h5 className="font-black text-sm text-white truncate">{topPick.props.name}</h5>

              {/* REAL-TIME WEATHER BADGES ON SUGGESTED ROUTE */}
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-extrabold flex items-center gap-1 ${topPick.weatherBadge.tempBadgeClass}`}>
                  <Thermometer className="h-3 w-3" />
                  <span>{topPick.weatherBadge.tempLabel}</span>
                </span>

                <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-extrabold flex items-center gap-1 ${topPick.weatherBadge.windImpactClass}`}>
                  <Wind className="h-3 w-3" />
                  <span>💨 {topPick.weatherBadge.windSpeed} km/h {topPick.weatherBadge.windFullStr}</span>
                </span>

                <span className="px-2 py-0.5 rounded-lg border border-violet-500/40 bg-violet-500/10 text-violet-300 text-[10px] font-extrabold flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-violet-400" />
                  <span>Kenyamanan Cuaca {topPick.weatherBadge.overallComfortScore}%</span>
                </span>
              </div>

              {/* Aerodynamic Wind & Thermal Reasoning */}
              <p className="text-[11px] text-slate-300 font-medium leading-snug bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/80">
                💡 <strong className="text-amber-400 font-extrabold">Alasan AI & Cuaca:</strong> {topPick.reasoning}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectRoute(topPick.props.id)}
            className={`px-4 py-2.5 rounded-xl font-black text-xs transition-all shadow-lg flex items-center gap-1.5 shrink-0 self-end sm:self-center cursor-pointer ${
              selectedRouteId === topPick.props.id
                ? 'bg-emerald-600 text-white border border-emerald-400'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            {selectedRouteId === topPick.props.id ? (
              <>
                <Check className="h-4 w-4" />
                <span>Rute Aktif Saat Ini</span>
              </>
            ) : (
              <>
                <span>Gunakan Rute Ini</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Toggle option to show full route evaluation matrix */}
      <div className="mt-3 flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={() => setShowAllOptions(!showAllOptions)}
          className="text-[10px] font-extrabold text-violet-300 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <span>{showAllOptions ? 'Sembunyikan Opsi Lain' : `Lihat Semua Rute Evaluasi (${allEvaluated.length})`}</span>
          {showAllOptions ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {showAllOptions && (
        <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">
          {allEvaluated.map((item, idx) => {
            const isSelected = item.props.id === selectedRouteId;
            return (
              <div
                key={item.props.id}
                className={`p-3 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs gap-3 ${
                  isSelected ? 'bg-amber-500/10 border-amber-500/50' : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="font-black text-slate-500 text-[10px] w-5 text-center shrink-0">#{idx + 1}</span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-slate-200 truncate">{item.props.name}</span>
                      <span className="bg-slate-800 text-amber-400 text-[9px] font-black px-1.5 py-0.2 rounded">
                        {item.matchScore}% Match
                      </span>
                      <span className={`px-1.5 py-0.2 rounded text-[8px] font-black border ${item.weatherBadge.tempBadgeClass}`}>
                        {item.weatherBadge.summaryBadgeText}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-400 flex-wrap">
                      <span>{item.classification.combinedLabel} • {item.distKm} km</span>
                      <span className="text-sky-300 font-medium">🍃 {item.weatherBadge.windEffect}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectRoute(item.props.id)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-black cursor-pointer shrink-0 ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  {isSelected ? '✓ Aktif' : 'Pilih Rute'}
                </button>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
