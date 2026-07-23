import React, { useState } from 'react';
import { 
  Sparkles, 
  Activity, 
  Flame, 
  CheckCircle2, 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  Heart, 
  ShieldCheck,
  ChevronRight,
  Zap
} from 'lucide-react';

export default function ActiveRecoveryModule({ userLevel = 'intermediate', metrics = { ATL: 30, CTL: 35, TSB: 5 } }) {
  const [activeRoutine, setActiveRoutine] = useState('foam_rolling'); // 'foam_rolling' | 'mobility' | 'stretching'
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [completedSteps, setCompletedSteps] = useState([]);

  // Calculate Fatigue Intensity Level
  const fatigueLevel = metrics.ATL > 35 ? 'TINGGI' : (metrics.ATL > 25 ? 'SEDANG' : 'RINGAN');
  const recommendedMinutes = fatigueLevel === 'TINGGI' ? 20 : (fatigueLevel === 'SEDANG' ? 15 : 10);

  const ROUTINES = {
    foam_rolling: {
      title: "Rangkaian Foam Rolling Otot Bawah",
      icon: "🧘‍♂️",
      desc: "Melepaskan ketegangan Myofascial pada paha, betis, dan IT Band pasca-latihan.",
      duration: "15 Menit",
      exercises: [
        { id: 'fr1', name: 'Foam Roll Betis (Gastrocnemius)', durationSec: 60, target: 'Betis Bawah', tip: 'Gulir perlahan dari atas pergelangan kaki hingga bawah lutut. Berhenti di area sensitif selama 20 detik.' },
        { id: 'fr2', name: 'Foam Roll IT Band & Paha Samping', durationSec: 60, target: 'IT Band', tip: 'Posisikan tubuh miring, gulir paha bagian luar. Hindari menekan tulang panggul atau lutut.' },
        { id: 'fr3', name: 'Foam Roll Quads (Paha Depan)', durationSec: 60, target: 'Paha Depan', tip: 'Tengkurap bertumpu pada siku. Gulir dari lipatan paha hingga tepat di atas tempurung lutut.' },
        { id: 'fr4', name: 'Foam Roll Glutes & Otot Pinggul', durationSec: 60, target: 'Bokong & Pinggul', tip: 'Duduk di atas foam roller dengan satu kaki disilangkan. Condongkan badan ke sisi yang disilangkan.' }
      ]
    },
    mobility: {
      title: "Peregangan Mobilitas Sendi & Pergelangan Kaki",
      icon: "🦵",
      desc: "Meningkatkan jangkauan gerak (ROM) pergelangan kaki dan sendi panggul.",
      duration: "12 Menit",
      exercises: [
        { id: 'mb1', name: 'Ankle Dorsiflexion Wall Mobilization', durationSec: 45, target: 'Pergelangan Kaki', tip: 'Dorong lutut mendekati dinding tanpa mengangkat tumit dari lantai.' },
        { id: 'mb2', name: 'Dynamic Hip Flexor Lunge with Reach', durationSec: 45, target: 'Sendi Panggul', tip: 'Posisi lunge berlutut, dorong panggul ke depan sambil merentangkan tangan ke atas.' },
        { id: 'mb3', name: '90/90 Hip Switch Rotations', durationSec: 60, target: 'Rotasi Panggul', tip: 'Duduk di lantai dengan posisi kaki 90/90, rotasikan panggul bergantian ke kiri dan kanan.' }
      ]
    },
    stretching: {
      title: "Peregangan Statis Pasca-Lari",
      icon: "🧘",
      desc: "Memperpanjang serat otot yang memendek setelah aktivitas kecepatan tinggi.",
      duration: "10 Menit",
      exercises: [
        { id: 'st1', name: 'Standing Hamstring Stretch', durationSec: 45, target: 'Paha Belakang', tip: 'Luruskan satu kaki ke depan, tekuk pinggul ke belakang dengan punggung tetap lurus.' },
        { id: 'st2', name: 'Standing Quad Stretch', durationSec: 45, target: 'Paha Depan', tip: 'Tarik pergelangan kaki ke arah bokong, pertahankan posisi lutut sejajar.' },
        { id: 'st3', name: 'Pigeon Pose for Deep Glutes', durationSec: 60, target: 'Gluteus Medius', tip: 'Tengkurap dengan satu kaki ditekuk di depan, tahan napas dalam secara ritmik.' }
      ]
    }
  };

  const currentRoutine = ROUTINES[activeRoutine];
  const currentExercise = currentRoutine.exercises[currentStepIndex] || currentRoutine.exercises[0];

  // Timer Effect
  React.useEffect(() => {
    let timer = null;
    if (isTimerRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      if (!completedSteps.includes(currentExercise.id)) {
        setCompletedSteps([...completedSteps, currentExercise.id]);
      }
    }
    return () => clearInterval(timer);
  }, [isTimerRunning, secondsLeft, currentExercise.id, completedSteps]);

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

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-200/50 shadow-sm space-y-4 font-sans text-slate-800">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl shadow-sm">
            <Sparkles className="h-5 w-5 text-amber-200 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] bg-emerald-100 text-emerald-700 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                AI Recovery Recommender
              </span>
              <span className="text-[10px] text-slate-400 font-bold">Intensitas {fatigueLevel}</span>
            </div>
            <h4 className="font-extrabold text-xs sm:text-sm text-slate-800 tracking-tight mt-0.5">
              Rekomendasi Pemulihan Aktif & Mobilitas Rest Day
            </h4>
          </div>
        </div>

        <div className="text-[10px] font-extrabold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/60 self-start sm:self-auto">
          ⏱️ Target: <strong className="text-emerald-600 font-black">{recommendedMinutes} Menit</strong>
        </div>
      </div>

      {/* Routine Selector Tabs */}
      <div className="grid grid-cols-3 gap-2 text-xs font-extrabold">
        {Object.keys(ROUTINES).map((key) => {
          const r = ROUTINES[key];
          const isActive = activeRoutine === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveRoutine(key);
                setCurrentStepIndex(0);
                setSecondsLeft(r.exercises[0].durationSec);
                setIsTimerRunning(false);
              }}
              className={`p-2 sm:p-2.5 rounded-xl border transition-all text-left flex flex-col justify-between cursor-pointer min-w-0 ${
                isActive 
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.01]' 
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between gap-1 w-full">
                <span className="text-sm sm:text-base">{r.icon}</span>
                <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {r.duration}
                </span>
              </div>
              <span className="font-extrabold text-[10px] sm:text-[11px] leading-tight mt-1.5 truncate block w-full">{r.title.split(' ')[0]} {r.title.split(' ')[1]}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Timer & Active Exercise Box */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-3.5 sm:p-4.5 rounded-2xl shadow-inner space-y-3 min-w-0 overflow-hidden">
        <div className="flex items-center justify-between text-xs font-extrabold border-b border-slate-700/80 pb-2 gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Clock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span className="text-emerald-400 uppercase tracking-widest text-[9px] sm:text-[10px] truncate">
              Langkah {currentStepIndex + 1} dari {currentRoutine.exercises.length}
            </span>
          </div>
          <span className="text-[9px] sm:text-[10px] text-slate-300 font-bold shrink-0">
            Target: {currentExercise.target}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 min-w-0">
          <div className="flex-1 min-w-0 space-y-1">
            <h5 className="font-black text-xs sm:text-sm text-white truncate">{currentExercise.name}</h5>
            <p className="text-[10px] sm:text-[11px] text-slate-300 font-normal leading-normal min-w-0 break-words">
              💡 {currentExercise.tip}
            </p>
          </div>

          {/* Big Timer display */}
          <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto pt-1 sm:pt-0">
            <div className="text-center bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-700/80">
              <span className="text-xl sm:text-2xl font-black text-emerald-400 font-mono tracking-wider">
                {Math.floor(secondsLeft / 60)}:{secondsLeft % 60 < 10 ? '0' : ''}{secondsLeft % 60}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleTimer}
                className={`p-2 rounded-xl transition-all cursor-pointer shadow ${
                  isTimerRunning ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                }`}
              >
                {isTimerRunning ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl transition-all cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Exercise Checklist List */}
      <div className="space-y-2">
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
          Daftar Gerakan Pemulihan ({currentRoutine.exercises.length} Sesi)
        </span>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {currentRoutine.exercises.map((ex, idx) => {
            const isDone = completedSteps.includes(ex.id);
            const isCurrent = currentStepIndex === idx;

            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleSelectExercise(idx)}
                className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between text-xs cursor-pointer min-w-0 ${
                  isCurrent 
                    ? 'bg-emerald-50 border-emerald-300 font-black text-emerald-900 shadow-sm' 
                    : 'bg-white border-slate-200/80 hover:bg-slate-50 font-semibold text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`p-0.5 rounded-full shrink-0 ${isDone ? 'text-emerald-600' : 'text-slate-300'}`}>
                    <CheckCircle2 className="h-4 w-4" fill={isDone ? 'currentColor' : 'none'} />
                  </div>
                  <div className="min-w-0">
                    <span className="block truncate text-[11px] font-bold leading-tight">{ex.name}</span>
                    <span className="text-[9px] text-slate-400 font-normal block truncate mt-0.5">{ex.durationSec} detik • {ex.target}</span>
                  </div>
                </div>

                <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1" />
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
