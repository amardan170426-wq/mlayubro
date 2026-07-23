import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  Clock, 
  Flame, 
  ChevronRight, 
  Activity, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award
} from 'lucide-react';

export default function PreRunWarmupModule({ 
  runs = [], 
  feed = [], 
  onStartRun = null,
  userLevel = 'intermediate' 
}) {
  const [selectedRoutineKey, setSelectedRoutineKey] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [autoSuggestedIntensity, setAutoSuggestedIntensity] = useState('HIGH');

  // Analyze recent workout intensity from feed/runs
  useEffect(() => {
    let recentWorkout = null;
    if (Array.isArray(runs) && runs.length > 0) {
      recentWorkout = runs[0];
    } else if (Array.isArray(feed) && feed.length > 0) {
      recentWorkout = feed[0];
    }

    let detectedIntensity = 'MEDIUM';
    if (recentWorkout) {
      const dist = parseFloat(recentWorkout.distance || 5);
      const paceStr = recentWorkout.avgPace || "5:00";
      const paceSec = parseInt(paceStr.split(':')[0]) * 60 + parseInt(paceStr.split(':')[1] || 0);

      if (dist >= 10 || paceSec <= 280) { // < 4:40/km or >= 10km
        detectedIntensity = 'HIGH';
      } else if (dist <= 4 && paceSec >= 360) { // > 6:00/km or short
        detectedIntensity = 'LIGHT';
      } else {
        detectedIntensity = 'MEDIUM';
      }
    }

    setAutoSuggestedIntensity(detectedIntensity);
    
    // Default selected routine based on intensity
    if (detectedIntensity === 'HIGH') {
      setSelectedRoutineKey('explosive');
    } else if (detectedIntensity === 'MEDIUM') {
      setSelectedRoutineKey('tempo_mobility');
    } else {
      setSelectedRoutineKey('gentle_activation');
    }
  }, [runs, feed]);

  // Routines data (5 minutes total = 5 x 60s steps)
  const WARMUP_ROUTINES = {
    explosive: {
      id: 'explosive',
      title: '5-Min Pre-Run Aktivasi Saraf & Otot Cepat',
      intensityTag: 'Tinggi (Interval & Sprint)',
      badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
      icon: '⚡',
      desc: 'Optimasi rekruitmen serat otot cepat (fast-twitch) & refleks elastis tendon sebelum lari intensitas tinggi.',
      exercises: [
        { id: 'ex1', name: 'A-Skips & Arm Drives', durationSec: 60, target: 'Panggul & Kadensi', tip: 'Lakukan lompatan kecil berirama, angkat lutut sebaris panggul dengan dorongan lengan tegak lurus 90°.' },
        { id: 'ex2', name: 'Dynamic High Knees', durationSec: 60, target: 'Fleksor Paha', tip: 'Pertahankan postur dada tegak, ketuk tanah cepat menggunakan bagian depan telapak kaki.' },
        { id: 'ex3', name: 'Ankle Bounces & Elastic Recoil', durationSec: 60, target: 'Tendon Achilles & Betis', tip: 'Lompat kecil tanpa menekuk lutut berlebihan untuk mengaktifkan daya pegal tendon betis.' },
        { id: 'ex4', name: 'Walking Lunges with Torso Twist', durationSec: 60, target: 'Panggul & Core', tip: 'Langkah lunge ke depan, putar dada ke arah kaki depan untuk mobilisasi lumbal & panggul.' },
        { id: 'ex5', name: 'Accelerations / Strides (3x20m)', durationSec: 60, target: 'Sistem Saraf Pusat', tip: 'Akselerasi bertahap dari 60% hingga 90% kecepatan maksimal, fokus pada irama kaki ringan.' }
      ]
    },
    tempo_mobility: {
      id: 'tempo_mobility',
      title: '5-Min Dynamic Warm-Up Lari Tempo',
      intensityTag: 'Sedang (Pace Mambek / Zone 3)',
      badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
      icon: '🏃‍♂️',
      desc: 'Meningkatkan sirkulasi darah & melumasi sendi panggul untuk kestabilan pace menengah.',
      exercises: [
        { id: 'tm1', name: 'Leg Swings Depan-Belakang', durationSec: 60, target: 'Hamstring & Quads', tip: 'Ayunkan satu kaki maju-mundur secara halus, pertahankan badan tetap tegak tanpa membongkok.' },
        { id: 'tm2', name: 'Lateral Leg Swings (Samping)', durationSec: 60, target: 'Adduktor & Abduktor', tip: 'Ayunkan kaki menyilang di depan tubuh untuk membuka fleksibilitas pangkal paha.' },
        { id: 'tm3', name: 'Butt Kicks & Heel Flicks', durationSec: 60, target: 'Hamstring Activation', tip: 'Sentuhkan tumit ke arah bokong dengan irama cepat, ayunkan tangan rileks.' },
        { id: 'tm4', name: 'Calf Raises to Toe Walks', durationSec: 60, target: 'Pergelangan Kaki', tip: 'Jinjitkan kaki ke atas, jalan pelan di atas jari kaki untuk menguatkan pergelangan.' },
        { id: 'tm5', name: 'Frankenstein Kicks (Straight Leg)', durationSec: 60, target: 'Paha Belakang', tip: 'Langkahkan kaki lurus ke depan, sentuh ujung jari kaki dengan tangan berlawanan.' }
      ]
    },
    gentle_activation: {
      id: 'gentle_activation',
      title: '5-Min Warm-Up Mobilisasi Lari Santai',
      intensityTag: 'Ringan / Recovery Run',
      badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      icon: '🌿',
      desc: 'Pemanasan lembut tanpa melelahkan otot, melancarkan aliran oksigen sebelum easy run.',
      exercises: [
        { id: 'ga1', name: 'Standing Hip Circles', durationSec: 60, target: 'Sendi Panggul', tip: 'Angkat lutut memutar keluar seperti melewati pagar rendah, lakukan 30 detik tiap sisi.' },
        { id: 'ga2', name: 'Torso Rotations & Arm Swings', durationSec: 60, target: 'Tulang Belakang & Dada', tip: 'Putar badan kiri-kanan dengan lengan rileks memeluk udara untuk membuka dada.' },
        { id: 'ga3', name: 'Gentle Marching in Place', durationSec: 60, target: 'Postur & Pernapasan', tip: 'Jalan di tempat dengan ayunan lengan ritmik, fokus tarik napas dalam melalui hidung.' },
        { id: 'ga4', name: 'Ankle & Foot Rollers', durationSec: 60, target: 'Sendi Tumit', tip: 'Putar pergelangan kaki searah jarum jam untuk melumasi cairan sinovial sendi.' },
        { id: 'ga5', name: 'Light Jogging with Arm Circles', durationSec: 60, target: 'Suhu Tubuh', tip: 'Jogging sangat pelan di tempat sambil memutar bahu secara rileks.' }
      ]
    }
  };

  const currentRoutine = WARMUP_ROUTINES[selectedRoutineKey] || WARMUP_ROUTINES.tempo_mobility;
  const currentExercise = currentRoutine.exercises[currentStepIndex] || currentRoutine.exercises[0];

  // Timer Effect
  useEffect(() => {
    let timer = null;
    if (isTimerRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      if (!completedSteps.includes(currentExercise.id)) {
        setCompletedSteps((prev) => [...prev, currentExercise.id]);
      }
      // Auto advance to next step if available
      if (currentStepIndex < currentRoutine.exercises.length - 1) {
        const nextIdx = currentStepIndex + 1;
        setCurrentStepIndex(nextIdx);
        setSecondsLeft(currentRoutine.exercises[nextIdx].durationSec);
      }
    }
    return () => clearInterval(timer);
  }, [isTimerRunning, secondsLeft, currentExercise.id, completedSteps, currentStepIndex, currentRoutine]);

  const handleSelectExercise = (idx) => {
    setCurrentStepIndex(idx);
    setSecondsLeft(currentRoutine.exercises[idx].durationSec);
    setIsTimerRunning(false);
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setSecondsLeft(currentExercise.durationSec);
  };

  const isAllCompleted = completedSteps.length >= currentRoutine.exercises.length;

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5 border border-slate-200/60 shadow-sm space-y-4 font-sans text-slate-800 w-full max-w-full overflow-hidden">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
        <div className="flex items-start sm:items-center gap-2.5">
          <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl shadow-sm shrink-0">
            <Zap className="h-5 w-5 text-amber-100 fill-current" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[9px] bg-amber-100 text-amber-800 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                AI Pre-Run Warm-Up Engine
              </span>
              <span className="text-[9px] text-slate-500 font-bold truncate">
                Rekomendasi: {autoSuggestedIntensity} Intensity
              </span>
            </div>
            <h4 className="font-extrabold text-xs sm:text-sm text-slate-800 tracking-tight mt-0.5 truncate">
              Pemanasan Dinamis 5 Menit Sebelum Lari
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <span className="text-[10px] font-extrabold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
            ⏱️ 5 Menit (5 Gerakan)
          </span>
        </div>
      </div>

      {/* Routine Selector Tabs - Mobile Responsive Scroll/Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-extrabold">
        {Object.keys(WARMUP_ROUTINES).map((key) => {
          const r = WARMUP_ROUTINES[key];
          const isActive = selectedRoutineKey === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSelectedRoutineKey(key);
                setCurrentStepIndex(0);
                setSecondsLeft(r.exercises[0].durationSec);
                setIsTimerRunning(false);
              }}
              className={`p-3 rounded-xl border transition-all text-left flex flex-col justify-between cursor-pointer ${
                isActive 
                  ? 'bg-amber-600 text-white border-amber-600 shadow-md scale-[1.01]' 
                  : 'bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-base">{r.icon}</span>
                <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full border ${
                  isActive ? 'bg-white/20 text-white border-white/30' : r.badgeColor
                }`}>
                  {r.intensityTag.split(' ')[0]}
                </span>
              </div>
              <div className="mt-2">
                <span className="font-extrabold text-[11px] leading-tight block truncate">{r.title}</span>
                <span className={`text-[9px] font-normal block line-clamp-1 mt-0.5 ${isActive ? 'text-amber-100' : 'text-slate-400'}`}>
                  {r.desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Step Interactive Timer Box */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 text-white p-4 sm:p-5 rounded-2xl shadow-inner space-y-3.5 border border-amber-500/20">
        <div className="flex items-center justify-between text-xs font-extrabold border-b border-slate-700/80 pb-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <span className="text-amber-400 uppercase tracking-widest text-[10px]">
              Gerakan {currentStepIndex + 1} dari {currentRoutine.exercises.length}
            </span>
          </div>
          <span className="text-[10px] text-slate-300 font-bold bg-slate-800/80 px-2 py-0.5 rounded-lg border border-slate-700">
            Target: {currentExercise.target}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h5 className="font-black text-sm text-white flex items-center gap-2">
              <span>{currentExercise.name}</span>
              {completedSteps.includes(currentExercise.id) && (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              )}
            </h5>
            <p className="text-[11px] text-slate-300 font-normal leading-relaxed max-w-lg">
              💡 {currentExercise.tip}
            </p>
          </div>

          {/* Big Timer display */}
          <div className="flex items-center gap-2.5 shrink-0 self-stretch sm:self-auto justify-between sm:justify-start">
            <div className="text-center bg-slate-950/90 px-4 py-2 rounded-xl border border-slate-700">
              <span className="text-2xl font-black text-amber-400 font-mono tracking-wider">
                {Math.floor(secondsLeft / 60)}:{secondsLeft % 60 < 10 ? '0' : ''}{secondsLeft % 60}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTimer}
                className={`p-2.5 rounded-xl transition-all cursor-pointer shadow font-bold text-xs flex items-center gap-1 ${
                  isTimerRunning 
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400' 
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                }`}
              >
                {isTimerRunning ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all cursor-pointer border border-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Readiness Bar & Start Run Trigger */}
        <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[10px] text-slate-300 font-bold w-full sm:w-auto">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Kesiapan Otot: {completedSteps.length * 20}% Siap Lari</span>
            <div className="flex-1 sm:w-24 bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-700">
              <div 
                className="bg-gradient-to-r from-amber-400 to-emerald-400 h-full transition-all duration-300"
                style={{ width: `${completedSteps.length * 20}%` }}
              />
            </div>
          </div>

          {onStartRun && (
            <button
              type="button"
              onClick={onStartRun}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs px-4 py-2 rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-1.5"
            >
              <span>Mulai Lari Sekarang</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Exercise Step Checklist */}
      <div className="space-y-2">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
          Daftar 5 Gerakan Dynamic Warm-Up ({completedSteps.length}/5 Selesai)
        </span>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {currentRoutine.exercises.map((ex, idx) => {
            const isDone = completedSteps.includes(ex.id);
            const isCurrent = currentStepIndex === idx;

            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleSelectExercise(idx)}
                className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between text-xs cursor-pointer ${
                  isCurrent 
                    ? 'bg-amber-50 border-amber-300 font-black text-amber-900 shadow-sm' 
                    : 'bg-white border-slate-200/80 hover:bg-slate-50 font-semibold text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`p-1 rounded-full shrink-0 ${isDone ? 'text-emerald-600' : 'text-slate-300'}`}>
                    <CheckCircle2 className="h-4 w-4" fill={isDone ? 'currentColor' : 'none'} />
                  </div>
                  <div className="min-w-0">
                    <span className="block truncate">{ex.name}</span>
                    <span className="text-[9px] text-slate-400 font-normal block">{ex.durationSec}s • {ex.target}</span>
                  </div>
                </div>

                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
