import React, { useState, useEffect } from 'react';
import { 
  Dumbbell, 
  Calendar as CalendarIcon, 
  CheckCircle, 
  Plus, 
  Trash2, 
  Play, 
  Sparkles, 
  Search, 
  Flame, 
  Award, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Target, 
  Youtube,
  Zap,
  Tag,
  ShieldCheck,
  Check,
  BarChart3,
  TrendingUp,
  Activity,
  Layers,
  Moon,
  Coffee,
  Edit3,
  RotateCcw,
  Minus
} from 'lucide-react';
import PredictiveRestAdvisor from './PredictiveRestAdvisor';

// Master Visual Library of Strength Exercises for Runners
const EXERCISE_LIBRARY = [
  // LOWER BODY
  {
    id: 'ex_single_leg_bridge',
    name: 'Single-Leg Glute Bridges',
    category: 'lower body',
    muscle: 'Gluteus Maximus & Hamstrings',
    equipment: 'Bodyweight',
    difficulty: 'Menengah',
    setsReps: '3 Set x 12 Reps',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&auto=format&fit=crop&q=80',
    description: 'Berbaring telentang, angkat satu kaki lurus dan dorong tumit kaki lainnya ke lantai untuk mengangkat panggul. Sangat bagus untuk daya dorong lari.'
  },
  {
    id: 'ex_clamshells',
    name: 'Side-Lying Clamshells',
    category: 'lower body',
    muscle: 'Gluteus Medius & Hips',
    equipment: 'Bodyweight / Resistance Band',
    difficulty: 'Pemula',
    setsReps: '3 Set x 15 Reps',
    image: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=500&auto=format&fit=crop&q=80',
    description: 'Menguatkan otot gluteus medius kunci penyeimbang lutut agar tidak melipat ke dalam (valgus collapse) saat kaki mendarat di jalan.'
  },
  {
    id: 'ex_eccentric_calf',
    name: 'Eccentric Single-Leg Calf Raises',
    category: 'lower body',
    muscle: 'Gastrocnemius & Achilles Tendon',
    equipment: 'Anjit Tangga / Floor',
    difficulty: 'Menengah',
    setsReps: '3 Set x 15 Reps',
    image: 'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?w=500&auto=format&fit=crop&q=80',
    description: 'Berdiri Jinjit dengan 2 kaki lalu turunkan tumit perlahan 3-4 detik dengan 1 kaki. Mencegah cedera Achilles Tendonitis dan Shin Splints.'
  },
  {
    id: 'ex_walking_lunges',
    name: 'Walking Lunges with Torso Twist',
    category: 'lower body',
    muscle: 'Quadriceps, Hips & Core',
    equipment: 'Bodyweight',
    difficulty: 'Menengah',
    setsReps: '3 Set x 12 Langkah',
    image: 'https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=500&auto=format&fit=crop&q=80',
    description: 'Langkah lebar ke depan, turunkan lutut belakang hampir menyentuh lantai lalu putar batang tubuh ke arah kaki depan untuk melatih stabilitas panggul.'
  },
  {
    id: 'ex_slrdl',
    name: 'Single-Leg Romanian Deadlift (SLRDL)',
    category: 'lower body',
    muscle: 'Hamstrings & Ankle Stabilizers',
    equipment: 'Bodyweight / Dumbbell',
    difficulty: 'Lanjutan',
    setsReps: '3 Set x 10 Reps',
    image: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=500&auto=format&fit=crop&q=80',
    description: 'Berdiri di atas 1 kaki, bungkukkan pinggang lurus sambil membungkukkan dada ke depan dan merentangkan kaki belakang untuk keseimbangan tungkai.'
  },

  // CORE
  {
    id: 'ex_plank_leg_lift',
    name: 'Forearm Plank with Leg Lifts',
    category: 'core',
    muscle: 'Transverse Abdominis & Lower Back',
    equipment: 'Bodyweight',
    difficulty: 'Menengah',
    setsReps: '3 Set x 45 Detik',
    image: 'https://images.unsplash.com/photo-1566241142559-40e1dab266c6?w=500&auto=format&fit=crop&q=80',
    description: 'Posisi plank siku rendah, tahan dada dan panggul sejajar, angkat satu kaki bergantian tanpa memutar pinggul untuk mengunci postur badan saat lari.'
  },
  {
    id: 'ex_bird_dog',
    name: 'Bird-Dog Stability Holds',
    category: 'core',
    muscle: 'Core, Glutes & Upper Back',
    equipment: 'Bodyweight',
    difficulty: 'Pemula',
    setsReps: '3 Set x 10 Reps per Sisi',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500&auto=format&fit=crop&q=80',
    description: 'Posisi merangkak, rentangkan tangan kanan dan kaki kiri sejajar lantai. Tahan 2 detik untuk menyelaraskan rantai kinetik diagonal lari.'
  },
  {
    id: 'ex_deadbug',
    name: 'Deadbug Core Anti-Extension',
    category: 'core',
    muscle: 'Deep Abdominals & Pelvic Stability',
    equipment: 'Bodyweight',
    difficulty: 'Pemula',
    setsReps: '3 Set x 12 Reps',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&auto=format&fit=crop&q=80',
    description: 'Terlentang dengan tangan lurus ke atas dan lutut ditekuk 90 derajat, turunkan tangan kanan dan kaki kiri mendekati lantai secara bergantian.'
  },
  {
    id: 'ex_side_plank_hips',
    name: 'Side Plank with Hip Dips',
    category: 'core',
    muscle: 'Obliques & Hip Abductors',
    equipment: 'Bodyweight',
    difficulty: 'Lanjutan',
    setsReps: '3 Set x 10 Reps per Sisi',
    image: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=500&auto=format&fit=crop&q=80',
    description: 'Side plank siku, turunkan dan naikkan pinggul perlahan untuk melatih otot obliques perut samping agar tubuh tidak goyang saat lari.'
  },

  // UPPER BODY
  {
    id: 'ex_pushups',
    name: 'Tempo Push-Ups',
    category: 'upper body',
    muscle: 'Pectoralis, Triceps & Anterior Deltoids',
    equipment: 'Bodyweight',
    difficulty: 'Pemula - Menengah',
    setsReps: '3 Set x 12 Reps',
    image: 'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=500&auto=format&fit=crop&q=80',
    description: 'Push-up dengan tempo 2 detik turun dan 1 detik naik. Menjaga kekuatan dada dan bahu agar irama dorongan ayunan tangan (arm drive) tetap bertenaga.'
  },
  {
    id: 'ex_superman_back',
    name: 'Supermans / Back Extensions',
    category: 'upper body',
    muscle: 'Erector Spinae & Rhomboids',
    equipment: 'Bodyweight',
    difficulty: 'Pemula',
    setsReps: '3 Set x 12 Reps',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500&auto=format&fit=crop&q=80',
    description: 'Tengkurap di lantai, angkat dada, tangan, dan paha beberapa sentimeter ke atas. Mencegah kebiasaan membungkuk saat lelah lari jarak jauh.'
  },
  {
    id: 'ex_thoracic_opener',
    name: 'Thoracic Spine Openers',
    category: 'upper body',
    muscle: 'Upper Back & Chest Mobility',
    equipment: 'Bodyweight',
    difficulty: 'Pemula',
    setsReps: '3 Set x 10 Reps',
    image: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=500&auto=format&fit=crop&q=80',
    description: 'Membuka rongga dada dan tulang belakang atas untuk meluaskan kapasitas ekspansi paru-paru dan melonggarkan leher.'
  }
];

// Sample Weekly Schedule Presets
const DEFAULT_WEEKLY_SCHEDULE = [
  { day: 'Senin', title: 'Rest & Active Recovery', focus: 'Recovery', icon: '🍃', color: 'border-slate-200 bg-slate-50' },
  { day: 'Selasa', title: 'Glutes & Core Stability', focus: 'lower body & core', icon: '🦵', color: 'border-amber-200 bg-amber-50/50', duration: '20 Min', exercises: ['ex_single_leg_bridge', 'ex_clamshells', 'ex_plank_leg_lift'] },
  { day: 'Rabu', title: 'Calf, Ankle & Achilles', focus: 'lower body', icon: '🦶', color: 'border-emerald-200 bg-emerald-50/50', duration: '15 Min', exercises: ['ex_eccentric_calf', 'ex_bird_dog'] },
  { day: 'Kamis', title: 'Easy Jog / Mobility', focus: 'upper body', icon: '🏃', color: 'border-blue-200 bg-blue-50/50', duration: '15 Min', exercises: ['ex_superman_back', 'ex_thoracic_opener'] },
  { day: 'Jumat', title: 'Full Body Power & Quads', focus: 'lower body & upper body', icon: '💥', color: 'border-violet-200 bg-violet-50/50', duration: '25 Min', exercises: ['ex_walking_lunges', 'ex_slrdl', 'ex_pushups'] },
  { day: 'Sabtu', title: 'Long Run Day', focus: 'Cardio', icon: '⚡', color: 'border-rose-200 bg-rose-50/50' },
  { day: 'Minggu', title: 'Core & Posture Reset', focus: 'core', icon: '🧘', color: 'border-teal-200 bg-teal-50/50', duration: '15 Min', exercises: ['ex_deadbug', 'ex_side_plank_hips'] }
];

export default function StrengthTrainingModule({ user, setUser, onUpdateStreak, runs = [] }) {
  const [activeTab, setActiveTab] = useState('schedule'); // 'schedule' | 'calendar' | 'library' | 'custom'
  
  // Library filters & search
  const [selectedTag, setSelectedTag] = useState('all'); // 'all' | 'upper body' | 'lower body' | 'core'
  const [searchQuery, setSearchQuery] = useState('');

  // Calendar States
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(null);

  const [completedSessions, setCompletedSessions] = useState(() => {
    const saved = localStorage.getItem(`strength_completed_${user?.email || 'default'}`);
    return saved ? JSON.parse(saved) : [
      new Date().toISOString().split('T')[0], // Today marked
      new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0], // 2 days ago
      new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0]  // 4 days ago
    ];
  });

  // Daily Individual Exercise Progress State: { [dateStr]: { [exerciseId]: boolean } }
  const [dailyExerciseProgress, setDailyExerciseProgress] = useState(() => {
    const saved = localStorage.getItem(`strength_exercise_progress_${user?.email || 'default'}`);
    if (saved) return JSON.parse(saved);
    const today = new Date().toISOString().split('T')[0];
    const twoDaysAgo = new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0];
    const fourDaysAgo = new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0];
    return {
      [today]: { ex_single_leg_bridge: true, ex_clamshells: true, ex_plank_leg_lift: true },
      [twoDaysAgo]: { ex_eccentric_calf: true, ex_bird_dog: true },
      [fourDaysAgo]: { ex_walking_lunges: true, ex_slrdl: true, ex_pushups: false }
    };
  });

  // Retroactive Quick-Edit Custom Reps Override: { [dateStr]: { [exerciseId]: number } }
  const [customRepsOverride, setCustomRepsOverride] = useState(() => {
    const saved = localStorage.getItem(`strength_custom_reps_${user?.email || 'default'}`);
    return saved ? JSON.parse(saved) : {};
  });

  // Rest Days State: string[] (dates marked explicitly as rest/recovery day)
  const [restDays, setRestDays] = useState(() => {
    const saved = localStorage.getItem(`strength_rest_days_${user?.email || 'default'}`);
    return saved ? JSON.parse(saved) : [];
  });

  // Weekly Repetition Goal state (default 500 reps/week)
  const [weeklyRepGoal, setWeeklyRepGoal] = useState(() => {
    const saved = localStorage.getItem(`strength_weekly_goal_${user?.email || 'default'}`);
    return saved ? JSON.parse(saved) : 500;
  });

  // Confetti / Celebration Animation State
  const [showConfetti, setShowConfetti] = useState(false);

  const triggerConfetti = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2800);
  };

  // Custom Routine Builder state
  const [customRoutine, setCustomRoutine] = useState(() => {
    const saved = localStorage.getItem(`custom_routine_${user?.email || 'default'}`);
    return saved ? JSON.parse(saved) : [EXERCISE_LIBRARY[0], EXERCISE_LIBRARY[2], EXERCISE_LIBRARY[5]];
  });

  const [routineName, setRoutineName] = useState('Sesi Strength Lari Kustom Saya');
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Save completion history to local storage
  useEffect(() => {
    if (user && user.email) {
      localStorage.setItem(`strength_completed_${user.email}`, JSON.stringify(completedSessions));
    }
  }, [completedSessions, user]);

  useEffect(() => {
    if (user && user.email) {
      localStorage.setItem(`strength_exercise_progress_${user.email}`, JSON.stringify(dailyExerciseProgress));
    }
  }, [dailyExerciseProgress, user]);

  useEffect(() => {
    if (user && user.email) {
      localStorage.setItem(`strength_custom_reps_${user.email}`, JSON.stringify(customRepsOverride));
    }
  }, [customRepsOverride, user]);

  useEffect(() => {
    if (user && user.email) {
      localStorage.setItem(`strength_rest_days_${user.email}`, JSON.stringify(restDays));
    }
  }, [restDays, user]);

  useEffect(() => {
    if (user && user.email) {
      localStorage.setItem(`strength_weekly_goal_${user.email}`, JSON.stringify(weeklyRepGoal));
    }
  }, [weeklyRepGoal, user]);

  useEffect(() => {
    if (user && user.email) {
      localStorage.setItem(`custom_routine_${user.email}`, JSON.stringify(customRoutine));
    }
  }, [customRoutine, user]);

  // Helper: Parse numerical reps from string like "3 Set x 12 Reps"
  const parseRepsFromSetsReps = (setsRepsStr) => {
    if (!setsRepsStr) return 24;
    if (setsRepsStr.includes('Min')) {
      const mins = parseInt(setsRepsStr) || 10;
      return mins * 3; // 10 min stretch ~ 30 reps equiv
    }
    const setMatch = setsRepsStr.match(/(\d+)\s*Set/i);
    const repMatch = setsRepsStr.match(/x\s*(\d+)/i) || setsRepsStr.match(/(\d+)\s*(Reps|Langkah|Detik)/i);
    const isPerSide = /per\s*sisi/i.test(setsRepsStr);

    const sets = setMatch ? parseInt(setMatch[1]) : 3;
    let reps = repMatch ? parseInt(repMatch[1]) : 12;

    if (isPerSide) reps *= 2;
    return sets * reps;
  };

  // Helper: Get volume stats for a specific date
  const getDailyVolumeStatsForDate = (dateStr) => {
    if (restDays.includes(dateStr)) {
      return { totalScheduledReps: 0, completedReps: 0, completedSets: 0, isRestDay: true };
    }
    const exercises = getScheduledExercisesForDate(dateStr);
    const dateProgress = dailyExerciseProgress[dateStr] || {};
    const isFullDateSession = completedSessions.includes(dateStr);
    const dateOverrides = customRepsOverride[dateStr] || {};

    let totalScheduledReps = 0;
    let completedReps = 0;
    let completedSets = 0;

    exercises.forEach(ex => {
      const baseReps = parseRepsFromSetsReps(ex.setsReps);
      const actualReps = dateOverrides[ex.id] !== undefined ? dateOverrides[ex.id] : baseReps;

      totalScheduledReps += baseReps;
      if (isFullDateSession || dateProgress[ex.id]) {
        completedReps += actualReps;
        const setMatch = ex.setsReps?.match(/(\d+)\s*Set/i);
        completedSets += setMatch ? parseInt(setMatch[1]) : 3;
      }
    });

    return { totalScheduledReps, completedReps, completedSets, isRestDay: false };
  };

  // Toggle Rest Day for a date
  const toggleRestDay = (dateStr) => {
    if (restDays.includes(dateStr)) {
      setRestDays(restDays.filter(d => d !== dateStr));
      triggerToast(`Batal menandai Rest Day untuk tanggal ${dateStr}`);
    } else {
      setRestDays([...restDays, dateStr]);
      triggerToast(`🛌 Tanggal ${dateStr} ditandai sebagai Hari Istirahat (Rest Day). Recovery terjamin!`);
    }
  };

  // Quick-edit custom reps override retroactively
  const updateCustomExerciseReps = (dateStr, exerciseId, deltaOrValue) => {
    const exercises = getScheduledExercisesForDate(dateStr);
    const ex = exercises.find(item => item.id === exerciseId);
    const baseReps = parseRepsFromSetsReps(ex?.setsReps);
    const currentCustom = customRepsOverride[dateStr]?.[exerciseId];
    const currentReps = currentCustom !== undefined ? currentCustom : baseReps;

    let updatedReps;
    if (typeof deltaOrValue === 'number') {
      updatedReps = Math.max(0, currentReps + deltaOrValue);
    } else {
      updatedReps = Math.max(0, parseInt(deltaOrValue) || 0);
    }

    const dateOverrides = customRepsOverride[dateStr] || {};
    const updatedDateOverrides = { ...dateOverrides, [exerciseId]: updatedReps };
    const updatedAll = { ...customRepsOverride, [dateStr]: updatedDateOverrides };

    setCustomRepsOverride(updatedAll);
    triggerToast(`✏️ Retroaktif Reps diperbarui: ${updatedReps} Reps`);
  };

  // Helper: Get current week (Mon-Sun) dates and volume info
  const getCurrentWeekDates = () => {
    const now = new Date();
    const day = now.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMon);

    const week = [];
    const dayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Ming'];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const volStats = getDailyVolumeStatsForDate(dateStr);
      const compStats = getCompletionStatsForDate(dateStr);
      week.push({
        dateStr,
        dayLabel: dayLabels[i],
        dayNum: d.getDate(),
        isToday: dateStr === now.toISOString().split('T')[0],
        completedReps: volStats.completedReps,
        totalScheduledReps: volStats.totalScheduledReps,
        percent: compStats.percent,
        completedSets: volStats.completedSets,
        isRestDay: volStats.isRestDay
      });
    }
    return week;
  };

  // Helper: Get 4-week breakdown for the current active month
  const getMonthlyWeeksVolume = (monthDate) => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const weeks = [
      { name: 'Mgg 1', range: '1-7', reps: 0, sets: 0, sessions: 0 },
      { name: 'Mgg 2', range: '8-14', reps: 0, sets: 0, sessions: 0 },
      { name: 'Mgg 3', range: '15-21', reps: 0, sets: 0, sessions: 0 },
      { name: 'Mgg 4', range: `22-${daysInMonth}`, reps: 0, sets: 0, sessions: 0 }
    ];

    for (let i = 1; i <= daysInMonth; i++) {
      const monthStr = String(month + 1).padStart(2, '0');
      const dayStr = String(i).padStart(2, '0');
      const dateStr = `${year}-${monthStr}-${dayStr}`;

      const volStats = getDailyVolumeStatsForDate(dateStr);
      const compStats = getCompletionStatsForDate(dateStr);

      let weekIdx = 0;
      if (i > 7 && i <= 14) weekIdx = 1;
      else if (i > 14 && i <= 21) weekIdx = 2;
      else if (i > 21) weekIdx = 3;

      weeks[weekIdx].reps += volStats.completedReps;
      weeks[weekIdx].sets += volStats.completedSets;
      if (compStats.percent > 0 || volStats.isRestDay) weeks[weekIdx].sessions += 1;
    }

    return weeks;
  };

  // Helper: Get scheduled exercises for a specific date based on weekly schedule
  const getScheduledExercisesForDate = (dateStr) => {
    if (!dateStr) return [];
    const dateObj = new Date(dateStr + 'T00:00:00');
    const dayOfWeek = dateObj.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    const scheduleIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const scheduleItem = DEFAULT_WEEKLY_SCHEDULE[scheduleIndex];
    if (!scheduleItem || !scheduleItem.exercises || scheduleItem.exercises.length === 0) {
      return [
        { id: `rec_${dateStr}_1`, name: 'Recovery Stretch & Active Mobility', category: 'core', setsReps: '10 Min' },
        { id: `rec_${dateStr}_2`, name: 'Post-Run Foam Rolling', category: 'lower body', setsReps: '10 Min' }
      ];
    }
    return EXERCISE_LIBRARY.filter(ex => scheduleItem.exercises.includes(ex.id));
  };

  // Helper: Get completion statistics for a date
  const getCompletionStatsForDate = (dateStr) => {
    if (restDays.includes(dateStr)) {
      return { total: 0, checked: 0, percent: 100, isFull: true, isRestDay: true };
    }
    const exercises = getScheduledExercisesForDate(dateStr);
    if (exercises.length === 0) return { total: 0, checked: 0, percent: 0, isFull: false, isRestDay: false };

    const dateProgress = dailyExerciseProgress[dateStr] || {};
    const isFullDateSession = completedSessions.includes(dateStr);

    let checkedCount = 0;
    exercises.forEach(ex => {
      if (isFullDateSession || dateProgress[ex.id]) {
        checkedCount++;
      }
    });

    const total = exercises.length;
    const percent = isFullDateSession ? 100 : Math.round((checkedCount / total) * 100);
    return {
      total,
      checked: isFullDateSession ? total : checkedCount,
      percent,
      isFull: isFullDateSession || (checkedCount === total && total > 0),
      isRestDay: false
    };
  };

  // Checkbox toggle for individual exercise in a date
  const toggleExerciseCheck = (dateStr, exerciseId) => {
    const dateProgress = dailyExerciseProgress[dateStr] || {};
    const newStatus = !dateProgress[exerciseId];
    const updatedDateProgress = { ...dateProgress, [exerciseId]: newStatus };

    const updatedAll = { ...dailyExerciseProgress, [dateStr]: updatedDateProgress };
    setDailyExerciseProgress(updatedAll);

    // Check if all exercises are checked
    const exercises = getScheduledExercisesForDate(dateStr);
    const allDone = exercises.length > 0 && exercises.every(ex => updatedDateProgress[ex.id]);

    if (allDone && !completedSessions.includes(dateStr)) {
      setCompletedSessions([...completedSessions, dateStr]);
      triggerConfetti();
      triggerToast(`🎉 Semua gerakan tanggal ${dateStr} selesai (100%)! Streak bertambah.`);
      if (setUser && user) {
        setUser({ ...user, streak: (user.streak || 3) + 1 });
      }
    } else if (!allDone && completedSessions.includes(dateStr)) {
      setCompletedSessions(completedSessions.filter(d => d !== dateStr));
    }
  };

  // Mark session as completed in Calendar & Update Dashboard Streak
  const toggleCompleteDate = (dateStr) => {
    let updated;
    if (completedSessions.includes(dateStr)) {
      updated = completedSessions.filter(d => d !== dateStr);
      triggerToast(`Batal menandai sesi tanggal ${dateStr}`);
    } else {
      updated = [...completedSessions, dateStr];
      triggerConfetti();
      triggerToast(`🎉 Selamat! Sesi Strength Training tanggal ${dateStr} berhasil dicatat (100%). Streak bertambah!`);
      
      // Update streak in user state if provided
      if (setUser && user) {
        const newStreak = (user.streak || 3) + 1;
        const updatedUser = { ...user, streak: newStreak };
        setUser(updatedUser);
      }
    }
    setCompletedSessions(updated);
  };

  // Filter exercise library cards
  const filteredExercises = EXERCISE_LIBRARY.filter(ex => {
    const matchesTag = selectedTag === 'all' || ex.category === selectedTag;
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          ex.muscle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ex.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTag && matchesSearch;
  });

  // Add exercise to custom routine
  const addToCustomRoutine = (exercise) => {
    if (customRoutine.some(item => item.id === exercise.id)) {
      triggerToast(`Gerakan "${exercise.name}" sudah ada dalam Routine Kustom Anda.`);
      return;
    }
    const updated = [...customRoutine, exercise];
    setCustomRoutine(updated);
    triggerToast(`✔️ "${exercise.name}" ditambahkan ke Routine Kustom.`);
  };

  const removeFromCustomRoutine = (id) => {
    const updated = customRoutine.filter(item => item.id !== id);
    setCustomRoutine(updated);
  };

  // Calendar Days Calculation
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();

    const days = [];
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const monthStr = String(month + 1).padStart(2, '0');
      const dayStr = String(i).padStart(2, '0');
      days.push({
        dayNumber: i,
        dateStr: `${year}-${monthStr}-${dayStr}`
      });
    }
    return days;
  };

  const calendarDays = getDaysInMonth(currentMonth);
  const monthName = currentMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 space-y-6 glass-mesh-bg h-full font-sans text-slate-700">
      
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[1000] bg-slate-900 text-white text-xs font-black px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-2 animate-bounce">
          <Zap className="h-4 w-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Confetti Celebration Overlay */}
      {showConfetti && (
        <div className="fixed inset-0 z-[1200] pointer-events-none flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-amber-500/10 backdrop-blur-[2px]"></div>
          {Array.from({ length: 35 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 rounded-full animate-bounce"
              style={{
                backgroundColor: ['#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#8b5cf6'][i % 5],
                left: `${(i * 2.8) % 100}%`,
                top: `${(i * 3.1) % 100}%`,
                transform: `scale(${0.7 + (i % 3) * 0.4}) rotate(${i * 20}deg)`,
                animationDuration: `${0.8 + (i % 3) * 0.4}s`,
                animationIterationCount: 'infinite'
              }}
            />
          ))}
          <div className="bg-slate-900/95 text-white border-2 border-amber-400 px-8 py-5 rounded-3xl shadow-2xl animate-in zoom-in-95 duration-300 text-center flex flex-col items-center gap-2.5 z-10">
            <Sparkles className="h-10 w-10 text-amber-400 animate-spin" />
            <h3 className="text-xl font-black text-amber-400">LUAR BIASA! 100% TUNTAS! 🎉</h3>
            <p className="text-xs font-bold text-slate-200">Sesi Strength Berhasil Dicatat. Total Repetisi &amp; Streak Bertambah!</p>
          </div>
        </div>
      )}

      {/* Main Module Header & Sub-Tabs */}
      <div className="glass-card rounded-2xl p-6 border border-slate-200/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-xl shadow-md shadow-amber-500/20">
              <Dumbbell className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-xl font-black text-slate-800">Runner's Strength Training &amp; Routine Builder</h2>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">
                Modul terpadu: Jadwal mingguan, pustaka gerakan terstruktur, kalender streak, dan pembuat routine kustom.
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'schedule' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            📅 Jadwal Mingguan
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'calendar' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            🗓️ Kalender Streak ({completedSessions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'library' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            📚 Library Visual Cards
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === 'custom' ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            ⚙️ Routine Kustom ({customRoutine.length})
          </button>
        </div>
      </div>

      {/* AI PREDICTIVE REST ADVISOR (Combined Strength & Running Load) */}
      <PredictiveRestAdvisor runs={runs} user={user} />

      {/* VIEW 1: WEEKLY SCHEDULE OF BODYWEIGHT EXERCISES */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {DEFAULT_WEEKLY_SCHEDULE.map((sch, idx) => {
              const matchedExercises = EXERCISE_LIBRARY.filter(ex => sch.exercises?.includes(ex.id));
              const todayStr = new Date().toISOString().split('T')[0];
              const isDone = completedSessions.includes(todayStr) && idx === (new Date().getDay() || 7) - 1;

              return (
                <div key={idx} className={`glass-card rounded-2xl p-5 border ${sch.color} shadow-sm space-y-4 flex flex-col justify-between hover:scale-[1.01] transition-transform`}>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                      <div>
                        <span className="text-[10px] text-amber-700 font-black uppercase tracking-wider block">
                          {sch.day}
                        </span>
                        <h4 className="text-base font-black text-slate-800 mt-0.5">{sch.title}</h4>
                      </div>
                      <span className="text-xl p-2 bg-white rounded-xl shadow-sm border border-slate-100">{sch.icon}</span>
                    </div>

                    <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                      <span className="bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full text-[10px] uppercase font-black">
                        Fokus: {sch.focus}
                      </span>
                      {sch.duration && (
                        <span className="flex items-center gap-1 text-[10px] text-slate-500">
                          <Clock className="h-3 w-3" />
                          <span>{sch.duration}</span>
                        </span>
                      )}
                    </div>

                    {/* Exercises list */}
                    {matchedExercises.length > 0 ? (
                      <div className="space-y-2 pt-2">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Menu Gerakan Sesi:</span>
                        <div className="space-y-1.5">
                          {matchedExercises.map((ex) => (
                            <div key={ex.id} className="p-2.5 bg-white/80 rounded-xl border border-slate-200/70 flex items-center justify-between text-xs font-semibold">
                              <span className="text-slate-800 font-extrabold">{ex.name}</span>
                              <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">{ex.setsReps}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic font-medium py-4">Hari pemulihan aktif / Lari jarak jauh utama.</p>
                    )}
                  </div>

                  {/* Actions */}
                  {matchedExercises.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleCompleteDate(new Date().toISOString().split('T')[0])}
                      className={`w-full py-2.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
                        isDone 
                          ? 'bg-emerald-500 text-white shadow-emerald-500/20' 
                          : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/15'
                      }`}
                    >
                      <CheckCircle className="h-4 w-4" />
                      <span>{isDone ? 'Selesai Dicatat ✔️' : 'Tandai Sesi Selesai'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: INTERACTIVE CALENDAR INTERFACE TRACKING COMPLETED SESSIONS */}
      {activeTab === 'calendar' && (() => {
        const validDaysInMonth = calendarDays.filter(Boolean);
        const completedInMonthCount = validDaysInMonth.filter(d => getCompletionStatsForDate(d.dateStr).percent > 0).length;
        const monthCompletionPercentage = validDaysInMonth.length > 0 ? Math.round((completedInMonthCount / validDaysInMonth.length) * 100) : 0;

        // Volume & Reps Weekly Data
        const currentWeek = getCurrentWeekDates();
        const totalWeeklyReps = currentWeek.reduce((acc, d) => acc + d.completedReps, 0);
        const totalWeeklySets = currentWeek.reduce((acc, d) => acc + d.completedSets, 0);
        const weeklyCompletedSessions = currentWeek.filter(d => d.percent > 0).length;
        const maxDayScheduledReps = Math.max(...currentWeek.map(d => Math.max(d.totalScheduledReps, d.completedReps)), 60);

        // Volume & Reps Monthly Weeks Data
        const monthlyWeeks = getMonthlyWeeksVolume(currentMonth);
        const maxWeekReps = Math.max(...monthlyWeeks.map(w => w.reps), 100);

        return (
          <div className="space-y-6">

            {/* SUMMARY VIEW: WEEKLY VOLUME & TOTAL REPS MINI BAR CHART PANEL */}
            <div className="glass-card rounded-2xl p-6 border border-slate-200/60 shadow-sm space-y-6">
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-xl shadow-sm">
                    <BarChart3 className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-slate-800">Ringkasan Volume Latihan &amp; Total Reps</h3>
                    <p className="text-xs text-slate-500 font-semibold">Visualisasi volume beban &amp; total repetisi harian/mingguan untuk mencegah injury.</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                  <TrendingUp className="h-4 w-4 text-amber-600" />
                  <span className="text-xs font-black text-amber-800">Progressive Overload Active</span>
                </div>
              </div>

              {/* Circular Progress Ring for Weekly Repetition Goal */}
              <div className="p-5 bg-gradient-to-br from-slate-900 via-slate-850 to-slate-800 text-white rounded-2xl shadow-lg border border-slate-700/80 flex flex-col md:flex-row items-center gap-6">
                
                {/* Circular SVG Progress Ring */}
                <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                  <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 36 36">
                    {/* Background Track */}
                    <path
                      className="text-slate-800"
                      strokeWidth="3.6"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    {/* Progress Arc */}
                    <path
                      className="text-amber-400 transition-all duration-1000 ease-out"
                      strokeDasharray={`${Math.min(100, Math.round((totalWeeklyReps / weeklyRepGoal) * 100))}, 100`}
                      strokeWidth="3.8"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-base font-black text-amber-400">
                      {Math.min(100, Math.round((totalWeeklyReps / weeklyRepGoal) * 100))}%
                    </span>
                    <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Goal Ring</span>
                  </div>
                </div>

                {/* Info & Goal Selector */}
                <div className="space-y-2 flex-1 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-amber-400" />
                      <span className="text-xs text-amber-400 font-black uppercase tracking-wider">Target Repetisi Mingguan</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 font-bold">Ubah Target:</span>
                      <select
                        value={weeklyRepGoal}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setWeeklyRepGoal(val);
                          triggerToast(`🎯 Target Repetisi Mingguan diset ke ${val} Reps`);
                        }}
                        className="bg-slate-800 text-amber-300 text-xs font-black px-2.5 py-1 rounded-xl border border-slate-700 focus:outline-none cursor-pointer"
                      >
                        <option value={300}>300 Reps / Mgg</option>
                        <option value={500}>500 Reps / Mgg</option>
                        <option value={750}>750 Reps / Mgg</option>
                        <option value={1000}>1000 Reps / Mgg</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-white">{totalWeeklyReps}</span>
                    <span className="text-sm text-slate-400 font-bold">/ {weeklyRepGoal} Reps Tuntas</span>
                  </div>

                  {/* Horizontal Bar */}
                  <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-700/60">
                    <div
                      className="bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-400 h-full transition-all duration-500 rounded-full"
                      style={{ width: `${Math.min(100, Math.round((totalWeeklyReps / weeklyRepGoal) * 100))}%` }}
                    ></div>
                  </div>

                  <span className="text-[10px] text-slate-300 font-semibold block pt-0.5">
                    {totalWeeklyReps >= weeklyRepGoal
                      ? "🎉 Luar Biasa! Target Repetisi Mingguan Anda Sudah Terpenuhi!"
                      : `Sisa ${weeklyRepGoal - totalWeeklyReps} reps lagi untuk mencapai target mingguan.`}
                  </span>
                </div>
              </div>

              {/* KPI Stat Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Total Reps Minggu Ini</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black text-slate-800">{totalWeeklyReps}</span>
                    <span className="text-xs font-extrabold text-amber-600">Reps</span>
                  </div>
                  <span className="text-[9px] text-slate-500 block font-semibold">Dari target {weeklyRepGoal} Reps</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Total Set Selesai</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black text-emerald-600">{totalWeeklySets}</span>
                    <span className="text-xs font-extrabold text-emerald-700">Set</span>
                  </div>
                  <span className="text-[9px] text-slate-500 block font-semibold">Set kekuatan otot aktif</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Sesi Tuntas / Mgg</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black text-amber-600">{weeklyCompletedSessions} / 7</span>
                    <span className="text-xs font-extrabold text-slate-600">Hari</span>
                  </div>
                  <span className="text-[9px] text-slate-500 block font-semibold">
                    {Math.round((weeklyCompletedSessions / 7) * 100)}% Konsistensi
                  </span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Status Volume Strength</span>
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs font-black text-slate-800">Optimal Runner Load</span>
                  </div>
                  <span className="text-[9px] text-slate-500 block font-semibold">Seimbang dengan volume lari</span>
                </div>
              </div>

              {/* MINI BAR CHART: DAILY REPS FOR CURRENT WEEK */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs font-black text-slate-700">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-amber-500" />
                    <span>Bar Chart Repetisi Harian (Senin - Minggu)</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold">Klik bar untuk melihat/mengisi detail hari</span>
                </div>

                {/* Bar Chart Container */}
                <div className="p-5 bg-slate-900 text-white rounded-2xl shadow-inner space-y-4">
                  <div className="h-36 flex items-end justify-between gap-2 pt-6">
                    {currentWeek.map((d) => {
                      const barHeightPercent = Math.max(10, Math.round((d.completedReps / maxDayScheduledReps) * 100));
                      const isFull = d.percent === 100;
                      const hasPartial = d.percent > 0 && !isFull;

                      return (
                        <div 
                          key={d.dateStr}
                          onClick={() => setSelectedCalendarDay(d.dateStr)}
                          className="flex-1 flex flex-col items-center gap-1.5 group cursor-pointer h-full justify-end"
                        >
                          {/* Reps Tooltip Badge Above Bar */}
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded transition-all transform group-hover:-translate-y-1 ${
                            isFull 
                              ? 'bg-emerald-500 text-white shadow' 
                              : hasPartial 
                              ? 'bg-amber-400 text-slate-900 shadow' 
                              : 'bg-slate-800 text-slate-400'
                          }`}>
                            {d.completedReps}
                          </span>

                          {/* The Bar */}
                          <div className="w-full bg-slate-800/80 rounded-xl p-1 h-28 flex items-end justify-center border border-slate-800">
                            <div 
                              className={`w-full rounded-lg transition-all duration-500 ${
                                isFull 
                                  ? 'bg-gradient-to-t from-emerald-600 to-teal-400 shadow-lg shadow-emerald-500/20 group-hover:from-emerald-500 group-hover:to-teal-300' 
                                  : hasPartial 
                                  ? 'bg-gradient-to-t from-amber-600 to-orange-400 shadow-lg shadow-amber-500/20 group-hover:from-amber-500 group-hover:to-orange-300' 
                                  : 'bg-slate-700/50 group-hover:bg-slate-700'
                              }`}
                              style={{ height: `${barHeightPercent}%` }}
                            ></div>
                          </div>

                          {/* Day Label & Date */}
                          <div className="text-center">
                            <span className={`text-[10px] font-black block ${d.isToday ? 'text-amber-400' : 'text-slate-300'}`}>
                              {d.dayLabel}
                            </span>
                            <span className="text-[8px] text-slate-500 font-bold block">{d.dayNum}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Chart Legend */}
                  <div className="flex items-center justify-center gap-6 text-[10px] font-extrabold text-slate-400 pt-2 border-t border-slate-800">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400"></span>
                      <span>Sesi 100% Selesai</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-amber-400"></span>
                      <span>Sesi Sebagian (Partial)</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-slate-700"></span>
                      <span>Rest / Belum Diisi</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* MONTHLY 4-WEEK TREND CHART */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between text-xs font-black text-slate-700">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-amber-600" />
                    <span>Trend Volume Mingguan Bulan Ini ({monthName})</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-bold">Total Reps Sebulan: {monthlyWeeks.reduce((a, b) => a + b.reps, 0)} Reps</span>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {monthlyWeeks.map((wk, idx) => {
                    const heightPercent = Math.max(12, Math.round((wk.reps / maxWeekReps) * 100));

                    return (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-black text-slate-700">
                          <span>{wk.name} ({wk.range})</span>
                          <span className="text-amber-600">{wk.reps} Reps</span>
                        </div>

                        <div className="w-full bg-slate-100 rounded-lg h-2.5 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-lg transition-all duration-500"
                            style={{ width: `${heightPercent}%` }}
                          ></div>
                        </div>

                        <div className="flex items-center justify-between text-[9px] text-slate-400 font-bold">
                          <span>{wk.sets} Set</span>
                          <span>{wk.sessions} Sesi Tuntas</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* CALENDAR MONTH GRID */}
            <div className="glass-card rounded-2xl p-6 border border-slate-200/60 shadow-sm space-y-6">
              
              {/* Calendar Controls */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-amber-500" />
                  <h3 className="text-lg font-black text-slate-800">{monthName}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevMonth}
                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextMonth}
                    className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Overall Monthly Completion Progress Bar */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-md space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-emerald-400" />
                    <span>Tingkat Penyelesaian Sesi Strength Bulan Ini ({monthName})</span>
                  </div>
                  <span className="text-emerald-400 font-black text-sm">{monthCompletionPercentage}% Selesai</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden p-0.5 border border-slate-700">
                  <div 
                    className="bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-400 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${monthCompletionPercentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Streak Counter Link Badge */}
              <div className="p-4 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent rounded-2xl border border-amber-200/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-500 text-white rounded-xl shadow-md shadow-amber-500/20">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-700 font-black uppercase tracking-wider block">Dashboard Streak Synchronized</span>
                    <h4 className="text-sm font-black text-slate-800">Total Sesi Strength Tuntas: {completedSessions.length} Hari</h4>
                  </div>
                </div>
                <span className="text-xs bg-amber-100 text-amber-800 border border-amber-200 px-3 py-1 rounded-full font-black">
                  🔥 Streak Aktif: {user?.streak || 3} Hari
                </span>
              </div>

              {/* Calendar Grid */}
              <div>
                <div className="grid grid-cols-7 gap-2 text-center text-xs font-black uppercase text-slate-400 tracking-wider mb-2">
                  <span>Ming</span>
                  <span>Sen</span>
                  <span>Sel</span>
                  <span>Rab</span>
                  <span>Kam</span>
                  <span>Jum</span>
                  <span>Sab</span>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {calendarDays.map((day, idx) => {
                    if (!day) {
                      return <div key={idx} className="h-28 bg-slate-50/40 rounded-2xl border border-slate-100/50 opacity-30"></div>;
                    }

                    const isToday = day.dateStr === new Date().toISOString().split('T')[0];
                    const isRestDay = restDays.includes(day.dateStr);
                    const stats = getCompletionStatsForDate(day.dateStr);
                    const isCompleted = stats.isFull || stats.percent === 100;

                    return (
                      <div
                        key={day.dateStr}
                        onClick={() => setSelectedCalendarDay(day.dateStr)}
                        className={`h-28 rounded-2xl p-2.5 border transition-all cursor-pointer flex flex-col justify-between select-none group hover:shadow-md ${
                          isRestDay
                            ? 'bg-slate-100/90 border-slate-300 text-slate-700 shadow-sm'
                            : isCompleted 
                            ? 'bg-emerald-50/90 border-emerald-300 text-emerald-900 shadow-sm' 
                            : stats.percent > 0
                            ? 'bg-amber-50/80 border-amber-300 text-amber-900'
                            : isToday 
                            ? 'bg-white border-amber-400 ring-2 ring-amber-400/50 text-slate-800' 
                            : 'bg-white hover:bg-slate-50 border-slate-200/80 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-black ${isToday ? 'bg-amber-500 text-white px-1.5 py-0.5 rounded-md' : ''}`}>
                            {day.dayNumber}
                          </span>
                          
                          {isRestDay ? (
                            <span className="flex items-center gap-1 text-[9px] font-black text-indigo-700 bg-indigo-100 px-1.5 py-0.5 rounded-full border border-indigo-200">
                              <Moon className="h-3 w-3 text-indigo-600" />
                              <span>Rest Day</span>
                            </span>
                          ) : isCompleted ? (
                            <span className="flex items-center gap-0.5 text-[9px] font-black text-emerald-700 bg-emerald-200/80 px-1.5 py-0.5 rounded-full">
                              <CheckCircle className="h-3 w-3 fill-emerald-600 text-white" />
                              <span>100%</span>
                            </span>
                          ) : stats.percent > 0 ? (
                            <span className="text-[9px] font-black text-amber-800 bg-amber-200/80 px-1.5 py-0.5 rounded-full">
                              {stats.percent}%
                            </span>
                          ) : (
                            <span className="text-[8px] text-slate-400 font-bold group-hover:text-amber-600 transition-colors">
                              + Isi Sesi
                            </span>
                          )}
                        </div>

                        {/* Checkboxes Visual Progress System */}
                        {isRestDay ? (
                          <div className="flex flex-col items-center justify-center py-1 text-center">
                            <Coffee className="h-4 w-4 text-slate-500" />
                            <span className="text-[8px] font-extrabold text-slate-500 uppercase mt-0.5">Pemulihan Otot</span>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 justify-center">
                              {Array.from({ length: Math.min(stats.total, 4) }).map((_, cIdx) => {
                                const isItemChecked = cIdx < stats.checked;
                                return (
                                  <span 
                                    key={cIdx} 
                                    className={`w-2.5 h-2.5 rounded-md border flex items-center justify-center text-[7px] font-black transition-all ${
                                      isItemChecked 
                                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                                        : 'bg-white border-slate-300 text-transparent'
                                    }`}
                                  >
                                    ✓
                                  </span>
                                );
                              })}
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-300 ${
                                  isCompleted ? 'bg-emerald-500' : stats.percent > 0 ? 'bg-amber-500' : 'bg-transparent'
                                }`}
                                style={{ width: `${stats.percent}%` }}
                              ></div>
                            </div>
                          </div>
                        )}

                        {/* Footer Text */}
                        <div className="text-[9px] font-extrabold text-center">
                          {isRestDay ? (
                            <span className="text-indigo-600 font-bold">💤 Hari Istirahat</span>
                          ) : stats.total > 0 ? (
                            <span className={isCompleted ? 'text-emerald-700' : stats.percent > 0 ? 'text-amber-700' : 'text-slate-400'}>
                              {stats.checked}/{stats.total} Gerakan
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[8px]">Rest / Recovery</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Interactive Checkbox Modal for Selected Date */}
            {selectedCalendarDay && (
              <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[1000] flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col font-sans text-slate-700 max-h-[90vh]">
                  
                  {/* Modal Header */}
                  <div className="p-5 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between shrink-0 shadow-md">
                    <div>
                      <span className="text-[9px] bg-white/20 backdrop-blur px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">
                        Detail &amp; Checkbox Progress Routine
                      </span>
                      <h3 className="text-base font-black mt-1">
                        {new Date(selectedCalendarDay + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </h3>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setSelectedCalendarDay(null)} 
                      className="text-white/80 hover:text-white font-black text-base p-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-6 space-y-5 overflow-y-auto max-h-[520px]">
                    {(() => {
                      const isRest = restDays.includes(selectedCalendarDay);
                      const stats = getCompletionStatsForDate(selectedCalendarDay);
                      const exercises = getScheduledExercisesForDate(selectedCalendarDay);
                      const dateProgress = dailyExerciseProgress[selectedCalendarDay] || {};
                      const dateOverrides = customRepsOverride[selectedCalendarDay] || {};

                      return (
                        <div className="space-y-4">

                          {/* Rest Day Toggle Button Banner */}
                          <div className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                            isRest ? 'bg-indigo-50 border-indigo-200 text-indigo-900' : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}>
                            <div className="flex items-center gap-3">
                              <div className={`p-2.5 rounded-xl text-white ${isRest ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                                <Moon className="h-5 w-5" />
                              </div>
                              <div>
                                <h4 className="text-xs font-black">
                                  {isRest ? '🛌 Hari Istirahat (Rest Day) Aktif' : 'Tandai Tanggal Ini Sebagai Rest Day?'}
                                </h4>
                                <p className="text-[10px] text-slate-500 font-semibold">
                                  {isRest ? 'Istirahat dan pemulihan otot sangat penting untuk pelari.' : 'Menandai rest day agar konsistensi pemulihan tercatat.'}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleRestDay(selectedCalendarDay)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                                isRest 
                                  ? 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-700' 
                                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {isRest ? '✕ Batal Rest Day' : '🛌 Tandai Rest Day'}
                            </button>
                          </div>

                          {!isRest && (
                            <>
                              {/* Visual Progress Bar Box */}
                              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2">
                                <div className="flex items-center justify-between text-xs font-black">
                                  <span className="text-slate-700 uppercase tracking-wider">Progress Routine Hari Ini</span>
                                  <span className={stats.percent === 100 ? 'text-emerald-600 font-extrabold' : 'text-amber-600'}>
                                    {stats.percent}% Selesai ({stats.checked}/{stats.total} Gerakan)
                                  </span>
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden p-0.5 border border-slate-300">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-300 ${stats.percent === 100 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                    style={{ width: `${stats.percent}%` }}
                                  ></div>
                                </div>
                              </div>

                              {/* Exercises Interactive Checkboxes & Retroactive Quick-Edit Reps */}
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-black uppercase text-slate-700 tracking-wider">
                                    Checklist &amp; Quick-Edit Reps Retroaktif:
                                  </span>
                                  <span className="text-[10px] text-amber-600 font-bold">✏️ Klik +/- untuk ubah jumlah reps</span>
                                </div>

                                {exercises.map((ex, idx) => {
                                  const isChecked = completedSessions.includes(selectedCalendarDay) || !!dateProgress[ex.id];
                                  const baseReps = parseRepsFromSetsReps(ex.setsReps);
                                  const currentReps = dateOverrides[ex.id] !== undefined ? dateOverrides[ex.id] : baseReps;

                                  return (
                                    <div 
                                      key={ex.id}
                                      className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                        isChecked 
                                          ? 'bg-emerald-50/90 border-emerald-300 text-emerald-900 shadow-sm' 
                                          : 'bg-slate-50 border-slate-200/80 text-slate-700'
                                      }`}
                                    >
                                      <div 
                                        onClick={() => toggleExerciseCheck(selectedCalendarDay, ex.id)}
                                        className="flex items-center gap-3 cursor-pointer flex-1"
                                      >
                                        <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                                          isChecked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'
                                        }`}>
                                          {isChecked && <CheckCircle className="h-3.5 w-3.5" />}
                                        </div>

                                        <div>
                                          <strong className={`font-extrabold text-xs block ${isChecked ? 'line-through text-emerald-800' : 'text-slate-800'}`}>
                                            {idx + 1}. {ex.name}
                                          </strong>
                                          <span className="text-[10px] text-slate-500 font-medium">Jadwal: {ex.setsReps || ex.category}</span>
                                        </div>
                                      </div>

                                      {/* Quick Edit Reps Retroactively */}
                                      <div className="flex items-center gap-2 self-end sm:self-center bg-white/90 p-1.5 rounded-xl border border-slate-200 shadow-xs">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            updateCustomExerciseReps(selectedCalendarDay, ex.id, -2);
                                          }}
                                          className="p-1 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
                                          title="-2 Reps"
                                        >
                                          <Minus className="h-3.5 w-3.5" />
                                        </button>

                                        <span className="text-xs font-black text-amber-600 min-w-[50px] text-center">
                                          {currentReps} Reps
                                        </span>

                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            updateCustomExerciseReps(selectedCalendarDay, ex.id, 2);
                                          }}
                                          className="p-1 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
                                          title="+2 Reps"
                                        >
                                          <Plus className="h-3.5 w-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Modal Footer */}
                  <div className="p-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        toggleCompleteDate(selectedCalendarDay);
                        setSelectedCalendarDay(null);
                      }}
                      className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      {completedSessions.includes(selectedCalendarDay) ? 'Reset Status Tanggal' : 'Tandai 100% Selesai'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedCalendarDay(null)}
                      className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs rounded-xl shadow-md shadow-amber-500/20 uppercase tracking-wider cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>

                </div>
              </div>
            )}

          </div>
        );
      })()}

      {/* VIEW 3: VISUAL CARD-BASED LIBRARY OF STRENGTH EXERCISES */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          
          {/* Tag Filter Buttons & Search Bar */}
          <div className="glass-card rounded-2xl p-5 border border-slate-200/60 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            
            {/* Tags: 'all', 'upper body', 'lower body', 'core' */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
              {[
                { id: 'all', label: 'Semua Kategori' },
                { id: 'upper body', label: '💪 Upper Body' },
                { id: 'lower body', label: '🦵 Lower Body' },
                { id: 'core', label: '🧘 Core' }
              ].map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setSelectedTag(tag.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                    selectedTag === tag.id
                      ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari gerakan atau otot..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExercises.map((ex) => {
              const isInCustom = customRoutine.some(item => item.id === ex.id);

              return (
                <div 
                  key={ex.id}
                  className="glass-card rounded-2xl overflow-hidden border border-slate-200/60 shadow-sm flex flex-col justify-between hover:border-amber-300 transition-all group"
                >
                  <div>
                    {/* Visual Card Image */}
                    <div className="relative h-44 overflow-hidden bg-slate-100">
                      <img 
                        src={ex.image} 
                        alt={ex.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                      <span className="absolute top-3 left-3 bg-amber-500 text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-full shadow">
                        Tag: {ex.category}
                      </span>

                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <h4 className="text-base font-black leading-snug">{ex.name}</h4>
                        <span className="text-[10px] text-amber-300 font-bold block mt-0.5">
                          🎯 Target: {ex.muscle}
                        </span>
                      </div>
                    </div>

                    {/* Card Content & Description */}
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 border-b border-slate-100 pb-2">
                        <span>Alat: <strong className="text-slate-800">{ex.equipment}</strong></span>
                        <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">{ex.setsReps}</span>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                        {ex.description}
                      </p>
                    </div>
                  </div>

                  {/* Add to Custom Routine Action Button */}
                  <div className="p-5 pt-0">
                    <button
                      type="button"
                      onClick={() => addToCustomRoutine(ex)}
                      className={`w-full py-2.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
                        isInCustom 
                          ? 'bg-slate-200 text-slate-500 cursor-default' 
                          : 'bg-slate-900 hover:bg-amber-600 text-white shadow-slate-900/10'
                      }`}
                    >
                      {isInCustom ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Sudah Dalam Routine</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          <span>+ Tambah ke Custom Routine</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 4: CUSTOM ROUTINE BUILDER */}
      {activeTab === 'custom' && (
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-slate-200/60 shadow-sm space-y-5">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] text-amber-600 font-black uppercase tracking-wider block">Personalized Builder</span>
                <input
                  type="text"
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                  className="text-lg font-black text-slate-800 bg-transparent border-b border-slate-300 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs rounded-xl shadow-md shadow-amber-500/20 uppercase tracking-wider flex items-center gap-2 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Gerakan Dari Library</span>
              </button>
            </div>

            {/* List of Exercises in Custom Routine */}
            <div className="space-y-3">
              {customRoutine.length > 0 ? (
                customRoutine.map((item, idx) => (
                  <div key={item.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-4 font-semibold text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <strong className="text-slate-800 text-sm block">{item.name}</strong>
                        <span className="text-[10px] text-slate-500 block">Target: {item.muscle} • Tag: {item.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="bg-amber-100 text-amber-800 font-extrabold px-3 py-1 rounded-lg">
                        {item.setsReps}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCustomRoutine(item.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-xs text-slate-400 font-medium">
                  Routine Kustom masih kosong. Buka tab "Library Visual Cards" untuk menambahkan gerakan pilihan Anda!
                </div>
              )}
            </div>

            {customRoutine.length > 0 && (
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    toggleCompleteDate(new Date().toISOString().split('T')[0]);
                    triggerToast(`Sesi "${routineName}" berhasil dijalankan dan disimpan!`);
                  }}
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>Jalankan &amp; Catat Sesi Routine Kustom</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
