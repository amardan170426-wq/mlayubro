import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  BedDouble, 
  Activity, 
  Flame, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  Dumbbell, 
  Heart, 
  ChevronRight, 
  RotateCcw, 
  Calendar, 
  ShieldCheck, 
  Bot, 
  Battery, 
  BatteryCharging, 
  Info,
  Clock,
  ArrowRight
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

export default function PredictiveRestAdvisor({ 
  runs = [], 
  user = { name: 'Siswa Lari' },
  onOpenActiveRecovery,
  onScheduleRestDay
}) {
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isRestScheduledToday, setIsRestScheduledToday] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Read Strength Completed Sessions & Progress from localStorage
  const { strengthSessions, strengthRepCount, recentMuscleFocus } = useMemo(() => {
    try {
      const email = user?.email || 'default';
      const savedSessionsStr = localStorage.getItem(`strength_completed_${email}`);
      const savedProgressStr = localStorage.getItem(`strength_exercise_progress_${email}`);
      
      const sessions = savedSessionsStr ? JSON.parse(savedSessionsStr) : [];
      const progress = savedProgressStr ? JSON.parse(savedProgressStr) : {};

      // Filter last 7 days
      const now = Date.now();
      const sevenDaysAgo = now - 7 * 86400000;

      let repCount = 0;
      let lowerBodyFocus = 0;
      let coreFocus = 0;
      let upperBodyFocus = 0;

      Object.entries(progress).forEach(([dateStr, exMap]) => {
        const dateTime = new Date(dateStr).getTime();
        if (dateTime >= sevenDaysAgo) {
          Object.entries(exMap).forEach(([exId, done]) => {
            if (done) {
              repCount += 36; // Average 36 reps per completed exercise
              if (exId.includes('bridge') || exId.includes('calf') || exId.includes('lunge') || exId.includes('slrdl') || exId.includes('clam')) {
                lowerBodyFocus += 1;
              } else if (exId.includes('plank') || exId.includes('dog') || exId.includes('deadbug')) {
                coreFocus += 1;
              } else {
                upperBodyFocus += 1;
              }
            }
          });
        }
      });

      return {
        strengthSessions: sessions,
        strengthRepCount: repCount,
        recentMuscleFocus: { lowerBody: lowerBodyFocus, core: coreFocus, upperBody: upperBodyFocus }
      };
    } catch (e) {
      return { strengthSessions: [], strengthRepCount: 0, recentMuscleFocus: { lowerBody: 0, core: 0, upperBody: 0 } };
    }
  }, [user]);

  // Calculate Combined Running + Strength Training Load (ATL, CTL, TSB)
  const loadMetrics = useMemo(() => {
    const now = Date.now();
    const sevenDaysMs = 7 * 86400000;
    const twentyEightDaysMs = 28 * 86400000;

    let runDist7d = 0;
    let runDurationMin7d = 0;
    let runElev7d = 0;
    let runTss7d = 0;
    let runCount7d = 0;

    let runDist28d = 0;
    let runTss28d = 0;

    runs.forEach(r => {
      const runTime = new Date(r.date || r.timestamp || Date.now()).getTime();
      const dist = parseFloat(r.distance) || 0;
      const dur = parseInt(r.duration) || (dist * 300); // sec
      const elev = parseInt(r.elevationGain) || 0;

      // Estimated TSS for running = (Duration in min) * (Pace Factor)
      const tss = (dur / 60) * 1.1 + (elev * 0.5);

      if (runTime >= now - sevenDaysMs) {
        runDist7d += dist;
        runDurationMin7d += Math.round(dur / 60);
        runElev7d += elev;
        runTss7d += tss;
        runCount7d += 1;
      }

      if (runTime >= now - twentyEightDaysMs) {
        runDist28d += dist;
        runTss28d += tss;
      }
    });

    // Strength TSS (Each session ~ 30 TSS, each completed exercise ~ 10 TSS)
    const strengthTss7d = (recentMuscleFocus.lowerBody * 12) + (recentMuscleFocus.core * 8) + (recentMuscleFocus.upperBody * 8);
    const totalATL7d = Math.round(runTss7d + strengthTss7d);

    // Chronic Training Load (CTL - 28d baseline per week)
    const strengthTss28d = strengthTss7d * 3.5;
    const totalCTL28d = Math.round((runTss28d + strengthTss28d) / 4);

    // Training Stress Balance (TSB) = Fitness (CTL) - Fatigue (ATL)
    const tsb = totalCTL28d - totalATL7d;

    // Muscle Fatigue Gauge (0 - 100%)
    const lowerBodyFatigue = Math.min(100, Math.round((runDist7d * 2.2) + (recentMuscleFocus.lowerBody * 14)));
    const coreFatigue = Math.min(100, Math.round((recentMuscleFocus.core * 18) + (runDist7d * 0.8)));
    const overallFatigueScore = Math.min(100, Math.round((totalATL7d / 2.8) + (lowerBodyFatigue * 0.35)));

    // Consecutive Days Without Rest Detection
    const consecutiveActiveDays = (runCount7d + (recentMuscleFocus.lowerBody > 0 ? 2 : 0));

    return {
      runDist7d: runDist7d.toFixed(1),
      runDurationMin7d,
      runElev7d,
      runTss7d: Math.round(runTss7d),
      strengthTss7d: Math.round(strengthTss7d),
      totalATL7d,
      totalCTL28d,
      tsb,
      lowerBodyFatigue,
      coreFatigue,
      overallFatigueScore,
      consecutiveActiveDays
    };
  }, [runs, recentMuscleFocus]);

  // Determine AI Rest Recommendation Category
  const recommendation = useMemo(() => {
    const { overallFatigueScore, tsb, lowerBodyFatigue, consecutiveActiveDays } = loadMetrics;

    if (overallFatigueScore >= 72 || tsb < -18 || (lowerBodyFatigue >= 80 && consecutiveActiveDays >= 4)) {
      return {
        type: 'REST',
        title: '🛌 ISTIRAHAT TOTAL DIBUTUHKAN HARI INI',
        badge: 'Rest Day Recommended',
        color: 'from-rose-950/80 via-slate-900 to-slate-950 border-rose-500/50',
        textColor: 'text-rose-400',
        badgeBg: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        icon: BedDouble,
        statusLabel: 'Kelelahan Akut Tinggi (ATL Overload)',
        summary: `Beban akumulasi lari ${loadMetrics.runDist7d} km + latihan kekuatan (${loadMetrics.strengthTss7d} TSS) menciptakan stres otot & tendon tinggi. Hari ini disarankan istirahat total untuk pemulihan glikogen dan serat mikroskopis otot.`,
        suggestedAction: 'REST'
      };
    }

    if (overallFatigueScore >= 45 || tsb < -5 || lowerBodyFatigue >= 55) {
      return {
        type: 'ACTIVE_RECOVERY',
        title: '🧘 SESI ACTIVE RECOVERY & PEMULIHAN FLEKSIBEL',
        badge: 'Active Recovery Preferred',
        color: 'from-amber-950/80 via-slate-900 to-slate-950 border-amber-500/50',
        textColor: 'text-amber-400',
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        icon: Activity,
        statusLabel: 'Beban Latihan Moderat - Pemulihan Aktif',
        summary: `Tingkat kelelahan otot berada pada zona moderat (${loadMetrics.overallFatigueScore}%). Sangat disarankan melakukan foam rolling 15 menit, jalan santai, atau peregangan mobilitas pergelangan kaki.`,
        suggestedAction: 'ACTIVE_RECOVERY'
      };
    }

    return {
      type: 'OPTIMAL_TRAINING',
      title: '⚡ KONDISI FISIK OPTIMAL UNTUK LATIHAN',
      badge: 'High Readiness (Ready to Push)',
      color: 'from-emerald-950/80 via-slate-900 to-slate-950 border-emerald-500/50',
      textColor: 'text-emerald-400',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      icon: Zap,
      statusLabel: 'Energi & Kebugaran Sempurna',
      summary: `Tingkat TSB (${loadMetrics.tsb}) positif dan kelelahan rendah (${loadMetrics.overallFatigueScore}%). Tubuh Anda dalam kondisi puncak untuk sesi lari interval, tempo run, atau latihan kekuatan.`,
      suggestedAction: 'TRAIN'
    };
  }, [loadMetrics]);

  // Check if today was marked as rest day
  useEffect(() => {
    try {
      const email = user?.email || 'default';
      const todayStr = new Date().toISOString().split('T')[0];
      const restDaysStr = localStorage.getItem(`strength_rest_days_${email}`);
      if (restDaysStr) {
        const restDays = JSON.parse(restDaysStr);
        if (Array.isArray(restDays) && restDays.includes(todayStr)) {
          setIsRestScheduledToday(true);
        }
      }
    } catch (e) {
      console.warn("Error reading rest days:", e);
    }
  }, [user]);

  // Handle Scheduling Rest Day Today
  const handleToggleRestToday = () => {
    try {
      const email = user?.email || 'default';
      const todayStr = new Date().toISOString().split('T')[0];
      const restDaysStr = localStorage.getItem(`strength_rest_days_${email}`);
      let restDays = restDaysStr ? JSON.parse(restDaysStr) : [];

      if (!Array.isArray(restDays)) restDays = [];

      if (restDays.includes(todayStr)) {
        restDays = restDays.filter(d => d !== todayStr);
        setIsRestScheduledToday(false);
      } else {
        restDays.push(todayStr);
        setIsRestScheduledToday(true);
      }

      localStorage.setItem(`strength_rest_days_${email}`, JSON.stringify(restDays));

      if (onScheduleRestDay) {
        onScheduleRestDay(!isRestScheduledToday);
      }
    } catch (e) {
      console.error("Failed to set rest day:", e);
    }
  };

  // Generate Deep AI Gemini Synthesis Rationale
  const handleGenerateGeminiAdvisor = async () => {
    setIsGeneratingAI(true);
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey) {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `Anda adalah Dokter & Sports Scientist AI Senior PacePilot.
Berikan analisis pemulihan presisi untuk atlet/pelari bernama ${user.name || 'Runner'}.

DATA BEBAN LATIHAN (LARI + STRENGTH INTEGRATED):
- Akumulasi Jarak Lari (7 Hari): ${loadMetrics.runDist7d} KM (${loadMetrics.runDurationMin7d} menit)
- Beban Lari TSS: ${loadMetrics.runTss7d}
- Beban Strength Training TSS: ${loadMetrics.strengthTss7d} (${recentMuscleFocus.lowerBody} sesi otot kaki)
- Acute Training Load (ATL - 7 Hari): ${loadMetrics.totalATL7d}
- Chronic Training Load (CTL - 28 Hari Base): ${loadMetrics.totalCTL28d}
- Training Stress Balance (TSB): ${loadMetrics.tsb}
- Skor Kelelahan Otot Kaki: ${loadMetrics.lowerBodyFatigue}%
- Skor Kelelahan Total: ${loadMetrics.overallFatigueScore}%
- Rekomendasi Sistem: ${recommendation.title}

Berikan respon dalam Bahasa Indonesia yang profesional, ramah, dan solutif (maksimal 3 paragraf ringkas + 3 poin aksi praktis). Jelaskan mengapa sistem menyarankan ${recommendation.type === 'REST' ? 'Istirahat Total' : (recommendation.type === 'ACTIVE_RECOVERY' ? 'Active Recovery' : 'Latihan Normal')} berdasarkan integrasi beban lari dan kekuatan.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt
        });

        if (response.text) {
          setAiAnalysis(response.text);
        } else {
          throw new Error('Empty AI response');
        }
      } else {
        // High quality offline AI rationale synthesis fallback
        setTimeout(() => {
          setAiAnalysis(`🤖 **Analisis AI Prediktif PacePilot**:
Berdasarkan data integrasi latihan 7 hari terakhir, total beban latihan Anda berada pada angka **${loadMetrics.totalATL7d} TSS** (${loadMetrics.runTss7d} TSS dari lari outdoor + ${loadMetrics.strengthTss7d} TSS dari strength).

Tingkat kelelahan otot tungkai bawah (Quadriceps, Hamstrings, & Achilles) tercatat sebesar **${loadMetrics.lowerBodyFatigue}%**. ${loadMetrics.overallFatigueScore > 60 ? 'Tekanan akumulatif dari lari jarak jauh ditambah beban latihan beban memerlukan jeda pemulihan agar tidak memicu micro-tear berlebih pada tendon.' : 'Stres fisik terkontrol dengan baik dan siap mendukung adaptasi latihan lanjutan.'}

💡 **3 Langkah Aksi Direkomendasikan**:
1. ${recommendation.type === 'REST' ? 'Ambil hari istirahat total, fokus pada tidur 8 jam & kecukupan protein 1.6g/kg.' : 'Lakukan 15 menit foam rolling pada betis dan IT Band.'}
2. Konsumsi hidrasi elektrolit minimal 2.5 liter air untuk regenerasi sel.
3. ${recommendation.type === 'OPTIMAL_TRAINING' ? 'Siap melakukan latihan fisik atau lari tempo hari ini.' : 'Jadwalkan ulang sesi lari berat ke besok lusa.'}`);
        }, 600);
      }
    } catch (err) {
      console.warn("AI Generation failed, using local rationale:", err);
      setAiAnalysis(`🤖 **Rekomendasi Pemulihan Presisi**:
Hasil kombinasi modul lari (${loadMetrics.runDist7d} km) & strength (${loadMetrics.strengthTss7d} TSS) menunjukkan skor kelelahan **${loadMetrics.overallFatigueScore}%**.

Disarankan untuk mengambil ${recommendation.type === 'REST' ? 'Hari Istirahat Total' : 'Sesi Active Recovery'} guna mengoptimalkan penyembuhan serat otot.`);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const RecIcon = recommendation.icon;

  return (
    <div className={`bg-gradient-to-br ${recommendation.color} rounded-3xl p-5 border shadow-xl text-white relative overflow-hidden my-4 space-y-4 font-sans`}>
      
      {/* Background Decorative Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* TOP HEADER: AI BADGE & STATUS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-2xl ${recommendation.badgeBg} shadow-inner shrink-0`}>
            <RecIcon className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                PacePilot AI Rest Advisor
              </span>
              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${recommendation.badgeBg} uppercase tracking-wider`}>
                {recommendation.badge}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white tracking-tight mt-0.5">
              {recommendation.title}
            </h3>
          </div>
        </div>

        {/* Rest Day Toggle Button */}
        <button
          type="button"
          onClick={handleToggleRestToday}
          className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 border cursor-pointer shrink-0 ${
            isRestScheduledToday 
              ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-600/30' 
              : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-700'
          }`}
        >
          <BedDouble className="h-4 w-4" />
          <span>{isRestScheduledToday ? '✓ Rest Day Dijadwalkan' : 'Jadwalkan Rest Day Hari Ini'}</span>
        </button>
      </div>

      {/* SUMMARY EXPLANATION */}
      <p className="text-xs text-slate-300 font-medium leading-relaxed bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
        💡 <strong className="text-white font-bold">Ringkasan Beban Terpadu:</strong> {recommendation.summary}
      </p>

      {/* GAUGES & METRICS BREAKDOWN GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-bold">
        
        {/* Metric 1: Total 7-Day Load */}
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl space-y-1">
          <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">BEBAN 7-HARI (ATL)</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-amber-400 font-mono">{loadMetrics.totalATL7d}</span>
            <span className="text-[10px] text-slate-400">TSS</span>
          </div>
          <span className="text-[8px] text-slate-400 block truncate">
            🏃 {loadMetrics.runTss7d} TSS • 🏋️ {loadMetrics.strengthTss7d} TSS
          </span>
        </div>

        {/* Metric 2: Muscle Fatigue Gauge */}
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl space-y-1">
          <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">KELELAHAN OTOT KAKI</span>
          <div className="flex items-baseline gap-1">
            <span className={`text-xl font-black font-mono ${loadMetrics.lowerBodyFatigue > 70 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {loadMetrics.lowerBodyFatigue}%
            </span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className={`h-full ${loadMetrics.lowerBodyFatigue > 70 ? 'bg-rose-500' : (loadMetrics.lowerBodyFatigue > 45 ? 'bg-amber-500' : 'bg-emerald-500')}`}
              style={{ width: `${loadMetrics.lowerBodyFatigue}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 3: Stress Balance TSB */}
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl space-y-1">
          <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">KESEIMBANGAN (TSB)</span>
          <div className="flex items-baseline gap-1">
            <span className={`text-xl font-black font-mono ${loadMetrics.tsb < -10 ? 'text-rose-400' : 'text-sky-400'}`}>
              {loadMetrics.tsb > 0 ? `+${loadMetrics.tsb}` : loadMetrics.tsb}
            </span>
            <span className="text-[10px] text-slate-400">TSB</span>
          </div>
          <span className="text-[8px] text-slate-400 block truncate">
            {loadMetrics.tsb < -10 ? 'Zone Kelelahan Akut' : 'Zone Adaptasi Bugar'}
          </span>
        </div>

        {/* Metric 4: Consecutive Days */}
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl space-y-1">
          <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">HARI LATIHAN AKTIF</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-violet-400 font-mono">{loadMetrics.consecutiveActiveDays}</span>
            <span className="text-[10px] text-slate-400">Hari Beruntun</span>
          </div>
          <span className="text-[8px] text-slate-400 block truncate">
            {loadMetrics.consecutiveActiveDays >= 4 ? 'Waktunya Deload' : 'Frekuensi Seimbang'}
          </span>
        </div>

      </div>

      {/* GEMINI AI DEEP RATIONALE SECTION */}
      {aiAnalysis ? (
        <div className="bg-slate-900/90 border border-violet-500/30 p-4 rounded-2xl space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-black text-violet-300">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <Bot className="h-4 w-4 text-amber-400" /> Analisis AI Gemini PacePilot
            </span>
            <button
              type="button"
              onClick={() => setAiAnalysis('')}
              className="text-[10px] text-slate-400 hover:text-white"
            >
              Tutup
            </button>
          </div>
          <div className="text-xs text-slate-300 space-y-2 leading-relaxed whitespace-pre-line font-medium">
            {aiAnalysis}
          </div>
        </div>
      ) : null}

      {/* ACTION CONTROLS FOOTER */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-1 border-t border-white/10">
        
        <button
          type="button"
          onClick={handleGenerateGeminiAdvisor}
          disabled={isGeneratingAI}
          className="w-full sm:w-auto px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
        >
          {isGeneratingAI ? (
            <>
              <div className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full"></div>
              <span>Mengalisa Beban...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Dapatkan Rationale AI Gemini</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {onOpenActiveRecovery && (
            <button
              type="button"
              onClick={onOpenActiveRecovery}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
            >
              <Activity className="h-4 w-4" />
              <span>Mulai Active Recovery</span>
            </button>
          )}
        </div>

      </div>

    </div>
  );
}
