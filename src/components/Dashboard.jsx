import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Legend,
  ReferenceLine,
  ComposedChart,
  CartesianGrid
} from 'recharts';
import { 
  Flame, 
  Timer, 
  Compass, 
  Heart, 
  Moon, 
  TrendingUp, 
  Calendar as CalendarIcon, 
  Play, 
  Pause, 
  RotateCcw,
  Sparkles,
  Zap,
  Bot,
  Target,
  Sun,
  AlertTriangle,
  Volume2,
  Trophy,
  Users,
  Bell,
  CheckCircle2,
  PlusCircle,
  BarChart2,
  FolderKanban,
  Edit3,
  Trash2,
  Plus,
  Download,
  Check,
  X,
  Search,
  Folder
} from 'lucide-react';
import { 
  SLEEP_DATA, 
  HEART_RATE_HOURLY,
  COMMUNITY_CHALLENGES,
  ACHIEVEMENT_BADGES
} from '../data/mockData';
import AIRunAnalysisModal from './AIRunAnalysisModal';
import ActiveRecoveryModule from './ActiveRecoveryModule';
import PreRunWarmupModule from './PreRunWarmupModule';
import RouteThumbnail from './RouteThumbnail';
import SmartRouteRecommender from './SmartRouteRecommender';
import WaypointAnnotationModal from './WaypointAnnotationModal';
import LeafletMap from './LeafletMap';
import PredictiveRestAdvisor from './PredictiveRestAdvisor';
import { fetchWeatherForLocation } from '../utils/weatherFetcher';
import { classifyRoute } from '../utils/routeClassifier';

// Framer Motion Staggered Variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04
    }
  }
};

const widgetVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.45, 
      ease: [0.25, 0.1, 0.25, 1.0] 
    } 
  }
};

export default function Dashboard({ runs, user, progressMetrics, setActiveTab, onOpenLiveRun }) {
  const latestRun = runs && runs.length > 0 ? runs[0] : null;

  // 1. Core States for Upgrades
  const [useGhostRunner, setUseGhostRunner] = useState(false);
  const [isAudioCoachingPlaying, setIsAudioCoachingPlaying] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false); 
  const [currentTheme, setCurrentTheme] = useState('morning'); 

  // AI Analysis Modal State
  const [isAIAnalysisOpen, setIsAIAnalysisOpen] = useState(false);
  const [liveWeather, setLiveWeather] = useState({
    temp: 30,
    humidity: 78,
    windSpeed: 11,
    condition: "Cerah Berawan",
    icon: "⛅"
  });

  useEffect(() => {
    fetchWeatherForLocation(-7.7956, 110.3695).then((w) => {
      if (w) setLiveWeather(w);
    });
  }, []); 

  // Item 13: Route Drawing & Saved Routes State
  const [drawnPoints, setDrawnPoints] = useState([]);
  const [isDrawing, setIsRecordingDraw] = useState(false);
  const [routeTab, setRouteTab] = useState('playback'); // 'playback' | 'builder' | 'saved'
  const [newRouteNameInput, setNewRouteNameInput] = useState('');
  const [editingRouteId, setEditingRouteId] = useState(null);
  const [editingRouteName, setEditingRouteName] = useState('');
  const [routeSearchQuery, setRouteSearchQuery] = useState('');

  const [savedGeoJsonRoutes, setSavedGeoJsonRoutes] = useState(() => {
    try {
      const saved = localStorage.getItem('geojson_saved_routes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Failed to parse saved geojson routes:", e);
    }
    return [
      {
        type: "FeatureCollection",
        generator: "PacePilot GPS Engine",
        features: [{
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: [
              [110.3695, -7.7956, 110], [110.3680, -7.7920, 112], [110.3660, -7.7880, 115],
              [110.3650, -7.7850, 118], [110.3670, -7.7820, 120], [110.3700, -7.7850, 118],
              [110.3700, -7.8000, 115], [110.3690, -7.7980, 112], [110.3695, -7.7956, 110]
            ]
          },
          properties: {
            id: 'route_sample_malioboro',
            name: '🏃 Rute Lari Malioboro Loop (3.5 km)',
            date: '2026-07-22T18:00:00.000Z',
            distanceKm: 3.5,
            durationSec: 1050,
            avgPace: '5:00',
            elevationGain: 28,
            pointCount: 9,
            creator: 'PacePilot Master Engine',
            annotations: [
              { id: 'ann_1', pointIndex: 2, title: 'Pos Air Minum Malioboro', icon: '💧', note: 'Kran air minum siap saji di dekat Titik Nol', photoUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', difficulty: 1 },
              { id: 'ann_2', pointIndex: 5, title: 'Tanjakan Alun-Alun', icon: '⛰️', note: 'Sedikit peningkatan elevasi halus di area Alun-Alun', difficulty: 2 }
            ]
          }
        }]
      },
      {
        type: "FeatureCollection",
        generator: "PacePilot GPS Engine",
        features: [{
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: [
              [110.3760, -7.7700, 140], [110.3775, -7.7720, 142], [110.3790, -7.7740, 145],
              [110.3810, -7.7755, 148], [110.3800, -7.7770, 146], [110.3780, -7.7760, 143],
              [110.3760, -7.7700, 140]
            ]
          },
          properties: {
            id: 'route_sample_ugm',
            name: '🏃 Rute Lari Boulevard UGM (5.0 km)',
            date: '2026-07-21T06:30:00.000Z',
            distanceKm: 5.0,
            durationSec: 1440,
            avgPace: '4:48',
            elevationGain: 35,
            pointCount: 7,
            creator: 'PacePilot Master Engine',
            annotations: [
              { id: 'ann_3', pointIndex: 3, title: 'Spot Foto Rektorat UGM', icon: '🌄', note: 'Pemandangan sejuk dengan pepohonan rindang', photoUrl: 'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&w=600&q=80', difficulty: 1 }
            ]
          }
        }]
      }
    ];
  });

  const [selectedRouteId, setSelectedRouteId] = useState(() => {
    return savedGeoJsonRoutes[0]?.features?.[0]?.properties?.id || 'route_sample_malioboro';
  });

  // Annotation Modal State
  const [isAnnotationModalOpen, setIsAnnotationModalOpen] = useState(false);
  const [editingAnnotation, setEditingAnnotation] = useState(null);
  const [activeAnnotationRouteId, setActiveAnnotationRouteId] = useState(null);

  const handleOpenAddAnnotation = (routeId) => {
    setActiveAnnotationRouteId(routeId);
    setEditingAnnotation(null);
    setIsAnnotationModalOpen(true);
  };

  const handleOpenEditAnnotation = (routeId, ann) => {
    setActiveAnnotationRouteId(routeId);
    setEditingAnnotation(ann);
    setIsAnnotationModalOpen(true);
  };

  const handleSaveAnnotation = (annData) => {
    setSavedGeoJsonRoutes(prev => prev.map(r => {
      const feature = r.features?.[0];
      if (!feature) return r;
      if (feature.properties?.id !== activeAnnotationRouteId) return r;

      const currentAnn = feature.properties.annotations || [];
      const existsIndex = currentAnn.findIndex(a => a.id === annData.id);
      let updatedAnn = [];

      if (existsIndex >= 0) {
        updatedAnn = [...currentAnn];
        updatedAnn[existsIndex] = annData;
      } else {
        updatedAnn = [...currentAnn, annData];
      }

      return {
        ...r,
        features: [{
          ...feature,
          properties: {
            ...feature.properties,
            annotations: updatedAnn
          }
        }]
      };
    }));
  };

  const handleDeleteAnnotation = (annId) => {
    setSavedGeoJsonRoutes(prev => prev.map(r => {
      const feature = r.features?.[0];
      if (!feature) return r;
      if (feature.properties?.id !== activeAnnotationRouteId) return r;

      const currentAnn = feature.properties.annotations || [];
      return {
        ...r,
        features: [{
          ...feature,
          properties: {
            ...feature.properties,
            annotations: currentAnn.filter(a => a.id !== annId)
          }
        }]
      };
    }));
  };

  // Sync savedGeoJsonRoutes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('geojson_saved_routes', JSON.stringify(savedGeoJsonRoutes));
    } catch (e) {
      console.warn("LocalStorage save error:", e);
    }
  }, [savedGeoJsonRoutes]);

  // Save new drawn route to Saved Routes
  const handleSaveDrawnRouteToLocalStorage = () => {
    const distKm = parseFloat(calculateDrawnDistance());
    const eleGain = calculateDrawnElevation();
    const routeName = newRouteNameInput.trim() || `🏃 Rute Kustom (${distKm} km)`;

    const baseLat = -7.7956;
    const baseLon = 110.3695;
    const ptsCount = Math.max(drawnPoints.length, 4);
    const mockCoords = [];

    for (let i = 0; i < ptsCount; i++) {
      const angle = (i / ptsCount) * 2 * Math.PI;
      const radius = 0.005 + (distKm * 0.002);
      const lat = baseLat + Math.sin(angle) * radius;
      const lon = baseLon + Math.cos(angle) * radius * 1.2;
      const ele = Math.round(110 + Math.sin(angle) * 15);
      mockCoords.push([lon, lat, ele]);
    }
    mockCoords.push([...mockCoords[0]]);

    const newId = 'route_custom_' + Date.now();
    const newGeoJson = {
      type: "FeatureCollection",
      generator: "PacePilot Route Builder",
      features: [{
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: mockCoords
        },
        properties: {
          id: newId,
          name: routeName,
          date: new Date().toISOString(),
          distanceKm: distKm,
          durationSec: Math.round(distKm * 310),
          avgPace: '5:10',
          elevationGain: eleGain,
          pointCount: mockCoords.length,
          creator: 'PacePilot Custom Builder'
        }
      }]
    };

    const updated = [newGeoJson, ...savedGeoJsonRoutes];
    setSavedGeoJsonRoutes(updated);
    setSelectedRouteId(newId);
    setNewRouteNameInput('');
    setIsRecordingDraw(false);
    setRouteTab('saved');
    alert(`✨ Rute "${routeName}" (${distKm} km) berhasil disimpan ke Saved Routes!`);
  };

  // Rename route in Dashboard
  const handleDashboardSaveRename = (routeId) => {
    if (!editingRouteName || !editingRouteName.trim()) return;
    const newName = editingRouteName.trim();
    const updated = savedGeoJsonRoutes.map(r => {
      if (r.features?.[0]?.properties?.id === routeId) {
        return {
          ...r,
          features: [{
            ...r.features[0],
            properties: {
              ...r.features[0].properties,
              name: newName
            }
          }]
        };
      }
      return r;
    });
    setSavedGeoJsonRoutes(updated);
    setEditingRouteId(null);
    setEditingRouteName('');
  };

  // Delete route in Dashboard
  const handleDashboardDeleteRoute = (routeId) => {
    if (savedGeoJsonRoutes.length <= 1) {
      alert("Minimal harus ada 1 rute tersimpan.");
      return;
    }
    const targetObj = savedGeoJsonRoutes.find(r => r.features?.[0]?.properties?.id === routeId);
    const targetName = targetObj?.features?.[0]?.properties?.name || "Rute";

    if (window.confirm(`Hapus rute "${targetName}" dari Saved Routes?`)) {
      const updated = savedGeoJsonRoutes.filter(r => r.features?.[0]?.properties?.id !== routeId);
      setSavedGeoJsonRoutes(updated);
      if (selectedRouteId === routeId && updated.length > 0) {
        setSelectedRouteId(updated[0].features[0].properties.id);
      }
    }
  };

  // Download GeoJSON
  const handleDownloadGeoJsonFile = (geoJsonObj) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(geoJsonObj, null, 2));
    const downloadAnchor = document.createElement('a');
    const name = geoJsonObj?.features?.[0]?.properties?.name || "Route_PacePilot";
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.geojson`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Item 4: Training Reminder States
  const [reminders, setReminders] = useState(() => {
    const local = localStorage.getItem('plans_reminders');
    return local ? JSON.parse(local) : [
      { id: 'rem_1', day: 'Kamis', time: '06:00', title: 'Interval Run 5x400m' },
      { id: 'rem_2', day: 'Sabtu', time: '05:30', title: 'Long Run Aerobik' }
    ];
  });
  const [newReminder, setNewReminder] = useState({ day: 'Senin', time: '06:00', title: '' });

  // --- ITEM 2: MANUAL WORKOUT LOGGER ---
  const [showManualLogForm, setShowManualLogForm] = useState(false);
  const [manualLog, setManualLog] = useState({ distance: '', duration: '', date: new Date().toISOString().split('T')[0] });
  const [logSuccessMsg, setLogSuccessMsg] = useState('');

  // Calculate total stats from user-isolated runs list
  const totalDistance = runs.reduce((acc, r) => acc + r.distance, 0);
  const totalDurationMin = runs.reduce((acc, r) => acc + Math.round(r.duration / 60), 0);
  const totalDurationHrs = (totalDurationMin / 60).toFixed(1);
  const totalRuns = runs.length;
  const userVo2Max = user.vo2maxHistory[user.vo2maxHistory.length - 1]?.value || 0;

  // Current active shoe metrics
  const activeShoe = user.shoes?.find(s => s.active);
  const shoeMileage = activeShoe ? activeShoe.mileage : 0;
  const shoeLimit = activeShoe ? activeShoe.limit : 500;

  // Playback States
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackIndex, setPlaybackIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(2); 
  const playbackTimer = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    return () => {
      if (playbackTimer.current) clearInterval(playbackTimer.current);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (isPlaying && latestRun && latestRun.points && latestRun.points.length > 0) {
      playbackTimer.current = setInterval(() => {
        setPlaybackIndex((prevIndex) => {
          if (prevIndex >= latestRun.points.length - 1) {
            setIsPlaying(false);
            return 0; 
          }
          return prevIndex + 1;
        });
      }, 300 / playbackSpeed);
    } else {
      if (playbackTimer.current) {
        clearInterval(playbackTimer.current);
      }
    }
    return () => {
      if (playbackTimer.current) clearInterval(playbackTimer.current);
    };
  }, [isPlaying, latestRun, playbackSpeed]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setPlaybackIndex(0);
  };

  // Dynamic AI TTS Coaching Speech
  const speakCoachingIndonesian = (textToSpeak) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'id-ID'; 
      utterance.rate = 1.05; 
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find(v => v.lang.includes('id') || v.lang.includes('ID'));
      if (idVoice) utterance.voice = idVoice;

      utterance.onend = () => setIsAudioCoachingPlaying(false);
      utterance.onerror = () => setIsAudioCoachingPlaying(false);

      setIsAudioCoachingPlaying(true);
      window.speechSynthesis.speak(utterance);
    } else {
      if (audioRef.current) {
        audioRef.current.play();
        setIsAudioCoachingPlaying(true);
      }
    }
  };

  const playCoachingFeedback = () => {
    if (isAudioCoachingPlaying) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      } else if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsAudioCoachingPlaying(false);
      return;
    }

    if (!latestRun) {
      speakCoachingIndonesian(
        `Halo ${user.name}! Anda belum menyelesaikan sesi lari harian. Silakan lakukan lari pertama Anda!`
      );
      return;
    }

    const distanceText = latestRun.distance.toFixed(1).replace('.', ',');
    const paceParts = latestRun.avgPace.split(':');
    const paceMins = paceParts[0];
    const paceSecs = paceParts[1] || 'nol';
    const hrValue = latestRun.avgHr;

    const dynamicText = `Halo ${user.name}! Saya Coach AI Anda. Anda telah menempuh lari sejauh ${distanceText} kilometer, dengan rata-rata pace ${paceMins} menit ${paceSecs} detik per kilometer. Detak jantung rata-rata terpantau sangat stabil di angka ${hrValue} kali per menit. Jaga konsistensi berlatih bersama PacePilot AI!`;

    speakCoachingIndonesian(dynamicText);
  };

  // --- ITEM 1 & 21: RECHARTS WEEKLY MILEAGE, PACE PROGRESS & TREND PROJECTION ---
  const getWeeklyProgressData = () => {
    const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
    const baseData = days.map((day, idx) => {
      let lariDistance = 0;
      let avgPaceNum = 0;
      
      if (user.email === 'rio@run.com') {
        const seededDists = [4.2, 0, 6.0, 0, 5.0, 8.0, 0];
        const seededPaces = [5.2, 0, 5.6, 0, 5.4, 5.1, 0];
        lariDistance = seededDists[idx];
        avgPaceNum = seededPaces[idx];
      }

      runs.forEach(run => {
        const d = new Date(run.date);
        let dayIdx = d.getDay() - 1;
        if (dayIdx < 0) dayIdx = 6; 
        if (dayIdx === idx && run.type !== 'Strength') {
          lariDistance += run.distance;
          const parts = run.avgPace.split(':');
          avgPaceNum = parseFloat(parts[0]) + (parseFloat(parts[1] || 0) / 60);
        }
      });

      const trendProy = lariDistance > 0 ? lariDistance * 1.15 : (user.level === 'pro' ? 8.5 : (user.level === 'intermediate' ? 5.2 : 3.0));

      return {
        day,
        "Jarak (KM)": parseFloat(lariDistance.toFixed(1)),
        "Pace (Min/KM)": parseFloat(avgPaceNum.toFixed(2)),
        "Proyeksi (Trend)": parseFloat(trendProy.toFixed(1))
      };
    });
    return baseData;
  };

  const getWeeklyTarget = () => {
    if (user.level === 'pro') return 40;
    if (user.level === 'intermediate') return 20;
    return 10; 
  };

  const weeklyTarget = getWeeklyTarget();
  const completedPercent = Math.min(Math.round((totalDistance / weeklyTarget) * 100), 100);

  // --- UPGRADE #2: AI RUNNING INJURY PREDICTOR ---
  const currentTsb = progressMetrics.length > 0 ? progressMetrics[progressMetrics.length - 1].TSB : 0;
  const currentAtl = progressMetrics.length > 0 ? (progressMetrics[progressMetrics.length - 1].ATL || 35) : 35;
  const currentCtl = progressMetrics.length > 0 ? (progressMetrics[progressMetrics.length - 1].CTL || 40) : 40;
  const isOvertraining = currentTsb < -20;
  const isShoeWorn = activeShoe && shoeMileage >= shoeLimit - 50;
  const showInjuryAlert = isOvertraining || isShoeWorn;

  // Replay calculations
  const activePoint = latestRun && latestRun.points && latestRun.points[playbackIndex] 
    ? latestRun.points[playbackIndex] 
    : (latestRun && latestRun.points ? latestRun.points[0] : null);

  const ghostIndex = latestRun && latestRun.points 
    ? Math.min(Math.round(playbackIndex * 1.08), latestRun.points.length - 1)
    : 0;
  const ghostPoint = latestRun && latestRun.points ? latestRun.points[ghostIndex] : null;

  const getGhostGap = () => {
    if (!latestRun || !activePoint || !ghostPoint || !useGhostRunner) return { text: "Gap: --", isAhead: false };
    const gapDistance = activePoint.dist - ghostPoint.dist; 
    const gapMeters = Math.round(gapDistance * 1000);
    
    if (gapMeters > 0) return { text: `+ ${gapMeters}m Ahead of Ghost 🏃‍♂️`, isAhead: true };
    if (gapMeters < 0) return { text: `${gapMeters}m Behind Ghost 👻`, isAhead: false };
    return { text: "0m Tied with Ghost 🤝", isAhead: true };
  };

  const ghostGapInfo = getGhostGap();

  // --- ITEM 13: SIMULATE ROAD DRAWING AND ESTIMATE STATS ---
  const handleMapClickSimulateDraw = () => {
    if (!isDrawing) {
      setIsRecordingDraw(true);
      setDrawnPoints([{ x: 50, y: 80 }]);
    } else {
      setIsRecordingDraw(false);
    }
  };

  const addDrawnPointSimulate = () => {
    if (drawnPoints.length >= 10) return;
    const last = drawnPoints[drawnPoints.length - 1];
    const newPt = {
      x: last.x + 25 + Math.floor(Math.random() * 15),
      y: last.y + (Math.random() > 0.5 ? 15 : -15) + Math.floor(Math.random() * 10)
    };
    setDrawnPoints([...drawnPoints, newPt]);
  };

  const calculateDrawnDistance = () => {
    return (drawnPoints.length * 1.2).toFixed(1);
  };

  const calculateDrawnElevation = () => {
    return drawnPoints.length * 15;
  };

  // --- ITEM 2: SUBMIT INLINE MANUAL WORKOUT LOG ---
  const handleManualWorkoutSubmit = (e) => {
    e.preventDefault();
    const distanceKm = parseFloat(manualLog.distance);
    const durationMin = parseInt(manualLog.duration);
    if (!distanceKm || !durationMin) return;

    const speedKmh = distanceKm / (durationMin / 60);
    const paceMin = Math.floor(60 / speedKmh);
    const paceSec = Math.floor(((60 / speedKmh) - paceMin) * 60);
    const paceString = `${paceMin}:${paceSec < 10 ? '0' : ''}${paceSec}`;

    const manualRun = {
      id: 'activity_manual_' + Date.now(),
      name: "✍️ Lari Catat Manual Dashboard",
      date: manualLog.date,
      distance: distanceKm,
      duration: durationMin * 60,
      avgPace: paceString,
      avgHr: 140,
      maxHr: 160,
      calories: Math.round(distanceKm * 70),
      elevationGain: 15,
      vo2Max: user.level === 'pro' ? 56 : (user.level === 'intermediate' ? 48 : 41),
      points: [
        { lat: -6.9189, lon: 110.2031, ele: 15, dist: 0 },
        { lat: -6.9189 + 0.005, lon: 110.2031 + 0.005, ele: 20, dist: distanceKm }
      ]
    };

    // Update parent list
    runs.unshift(manualRun);
    localStorage.setItem(`runs_${user.email.toLowerCase()}`, JSON.stringify(runs));

    setLogSuccessMsg("Berhasil Mencatat Lari Manual! 🎉");
    setManualLog({ distance: '', duration: '', date: new Date().toISOString().split('T')[0] });
    setTimeout(() => {
      setLogSuccessMsg('');
      setShowManualLogForm(false);
    }, 2000);
  };

  // SVG route drawing with preserved geographic aspect ratio
  const renderSVGRoute = () => {
    if (isDrawing && drawnPoints.length > 0) {
      let pathD = `M ${drawnPoints[0].x} ${drawnPoints[0].y}`;
      drawnPoints.forEach((pt, idx) => {
        if (idx > 0) pathD += ` L ${pt.x} ${pt.y}`;
      });

      return (
        <svg className="w-full h-full text-orange-500 overflow-visible" viewBox="0 0 300 160">
          <path d={pathD} fill="none" stroke="#f97316" strokeWidth="3.5" strokeDasharray="4 4" className="animate-pulse" />
          {drawnPoints.map((pt, idx) => (
            <circle key={idx} cx={pt.x} cy={pt.y} r="3.5" fill="#f97316" stroke="#ffffff" strokeWidth="1" />
          ))}
        </svg>
      );
    }

    if (!latestRun || !latestRun.points || latestRun.points.length === 0) return null;

    const pts = latestRun.points;
    const lats = pts.map(p => p.lat);
    const lons = pts.map(p => p.lon);

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);

    const meanLat = (minLat + maxLat) / 2;
    const cosMean = Math.cos((meanLat * Math.PI) / 180) || 1;

    // Convert lat/lon delta to relative km distances
    const maxDxKm = Math.max(0.0001, (maxLon - minLon) * 111.32 * cosMean);
    const maxDyKm = Math.max(0.0001, (maxLat - minLat) * 110.57);

    const width = 300;
    const height = 160;
    const padding = 20;
    const availWidth = width - 2 * padding;
    const availHeight = height - 2 * padding;

    // Uniform scale preserves exact geographic shape without squishing/stretching
    const scale = Math.min(availWidth / maxDxKm, availHeight / maxDyKm);
    const xOffset = padding + (availWidth - maxDxKm * scale) / 2;
    const yOffset = padding + (availHeight - maxDyKm * scale) / 2;

    const project = (lat, lon) => {
      const dxKm = (lon - minLon) * 111.32 * cosMean;
      const dyKm = (lat - minLat) * 110.57;
      const x = xOffset + dxKm * scale;
      const y = height - (yOffset + dyKm * scale);
      return { x, y };
    };

    let pathD = "";
    pts.forEach((pt, idx) => {
      const { x, y } = project(pt.lat, pt.lon);
      if (idx === 0) pathD += `M ${x} ${y}`;
      else pathD += ` L ${x} ${y}`;
    });

    const runnerPoint = activePoint ? project(activePoint.lat, activePoint.lon) : project(pts[0].lat, pts[0].lon);
    const startPoint = project(pts[0].lat, pts[0].lon);
    const endPoint = project(pts[pts.length - 1].lat, pts[pts.length - 1].lon);
    const projectedGhost = ghostPoint ? project(ghostPoint.lat, ghostPoint.lon) : null;

    return (
      <svg className="w-full h-full text-violet-600 overflow-visible" viewBox={`0 0 ${width} ${height}`}>
        {showHeatmap && (
          <path d={pathD} fill="none" stroke="#a78bfa" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" className="opacity-20 blur-md" />
        )}
        <path d={pathD} fill="none" stroke="#8b5cf6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="opacity-10 blur-sm" />
        <path d={pathD} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={startPoint.x} cy={startPoint.y} r="4" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
        <circle cx={endPoint.x} cy={endPoint.y} r="4" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
        
        {useGhostRunner && projectedGhost && (
          <g transform={`translate(${projectedGhost.x}, ${projectedGhost.y})`}>
            <circle cx="0" cy="0" r="8" fill="#f59e0b" className="ring-pulse opacity-35" />
            <circle cx="0" cy="0" r="4" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
          </g>
        )}

        <g transform={`translate(${runnerPoint.x}, ${runnerPoint.y})`}>
          <circle cx="0" cy="0" r="9" fill="#8b5cf6" className="ring-pulse opacity-30" />
          <circle cx="0" cy="0" r="4.5" fill="#ffffff" stroke="#7c3aed" strokeWidth="2.5" />
        </g>
      </svg>
    );
  };

  const renderCalendar = () => {
    const daysInMonth = 31;
    const startingDayOfWeek = 3; 
    const runDates = runs.map(r => new Date(r.date).getDate());
    const calendarCells = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      calendarCells.push(<div key={`empty-${i}`} className="h-6 w-6"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const hasRun = runDates.includes(day);
      calendarCells.push(
        <div 
          key={`day-${day}`} 
          className={`h-7 w-7 text-[10px] font-bold flex items-center justify-center rounded-full transition-all relative ${
            hasRun 
              ? 'bg-violet-600 text-white shadow shadow-violet-500/20 scale-105 animate-pulse' 
              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
          }`}
          title={hasRun ? "Latihan Selesai! ✔️" : `Hari ke-${day}`}
        >
          {day}
          {hasRun && (
            <span className="absolute bottom-0 w-1 h-1 rounded-full bg-amber-300"></span>
          )}
        </div>
      );
    }

    return (
      <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-[190px] shadow-sm border border-slate-200/50">
        <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 mb-1 shrink-0">
          <div className="flex items-center gap-1.5 text-slate-700 font-extrabold text-[10px] uppercase tracking-wider">
            <CalendarIcon className="h-4 w-4 text-violet-500" />
            <span>Kalender Latihan</span>
          </div>
          <span className="text-[9px] bg-violet-50 text-violet-600 px-2 py-0.5 rounded-full font-extrabold uppercase">Juli 2026</span>
        </div>
        
        <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-extrabold text-slate-400 uppercase tracking-widest shrink-0 mb-1">
          <span>Sn</span><span>Sl</span><span>Rb</span><span>Km</span><span>Jm</span><span>Sb</span><span>Mg</span>
        </div>

        <div className="grid grid-cols-7 gap-1 justify-items-center flex-1">
          {calendarCells}
        </div>
      </div>
    );
  };

  const getLineData = () => {
    if (runs.length > 0) return progressMetrics;
    return progressMetrics.map(d => ({
      ...d,
      CTL: user.level === 'pro' ? 50 : (user.level === 'intermediate' ? 40 : 30),
      ATL: user.level === 'pro' ? 45 : (user.level === 'intermediate' ? 35 : 25),
      TSB: 5
    }));
  };

  // Safe checks for empty arrays
  if (!progressMetrics || progressMetrics.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 glass-mesh-bg text-slate-400 font-bold text-xs">
        <div className="text-center space-y-2">
          <div className="animate-spin h-6 w-6 border-2 border-violet-500 border-t-transparent rounded-full mx-auto"></div>
          <p>Memuat Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="show"
      className={`flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden transition-all duration-700 ${
        currentTheme === 'dusk' 
          ? 'bg-gradient-to-br from-slate-900 via-indigo-950/90 to-purple-950/80 text-purple-100' 
          : 'glass-mesh-bg text-slate-800'
      }`}
    >
      
      {/* Fallback Audio element */}
      <audio ref={audioRef} src="audio/coach_sample.mp3" onEnded={() => setIsAudioCoachingPlaying(false)} />

      {/* Top Header Row & Theme Switcher (Item 14) */}
      <motion.div variants={widgetVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <span className="text-[10px] text-violet-500 font-bold uppercase tracking-widest block">Dashboard Atlet</span>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
            Hi, {user.name} <span className="inline-block animate-bounce">👋</span>
          </h1>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Selamat datang kembali! Mari kita tinjau perkembangan latihan lari Anda hari ini.</p>
        </div>

        {/* Item 14: Theme switcher */}
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-extrabold uppercase text-slate-400">Pilih Tema:</span>
          <div className="bg-white/60 border border-slate-200 p-1 rounded-xl flex gap-1 shadow-sm shrink-0">
            <button
              onClick={() => setCurrentTheme('morning')}
              className={`px-3 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${currentTheme === 'morning' ? 'bg-violet-600 text-white shadow' : 'text-slate-500'}`}
            >
              🌅 Morning
            </button>
            <button
              onClick={() => setCurrentTheme('dusk')}
              className={`px-3 py-1 text-[9px] font-black uppercase rounded-lg transition-all ${currentTheme === 'dusk' ? 'bg-indigo-950 text-white shadow font-semibold' : 'text-slate-500'}`}
            >
              🌌 Dusk
            </button>
          </div>
        </div>
      </motion.div>

      {/* QUICK ACCESS ACTION CARDS - Direct navigation to live lari, challenges & coaching */}
      <motion.div variants={widgetVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
        <button 
          onClick={() => {
            if (onOpenLiveRun) onOpenLiveRun();
            else if (setActiveTab) setActiveTab('plans');
          }}
          className="p-3.5 bg-gradient-to-br from-[#ff5722] via-orange-500 to-amber-500 hover:from-orange-600 hover:to-red-600 text-white rounded-2xl shadow-md shadow-orange-500/15 text-left transition-all hover:scale-[1.02] group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 bg-white/20 rounded-xl">
              <Play className="h-4 w-4 text-white fill-white" />
            </div>
            <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full font-extrabold uppercase">LIVE GPS</span>
          </div>
          <h4 className="text-xs font-extrabold mt-2 tracking-tight">Mulai Live Lari</h4>
          <p className="text-[10px] text-violet-100 mt-0.5 opacity-90">Rekam HP & Voice Pacing</p>
        </button>

        <button 
          onClick={() => setActiveTab && setActiveTab('social')}
          className="p-3.5 bg-white/80 hover:bg-white text-slate-800 rounded-2xl border border-slate-200/60 shadow-sm text-left transition-all hover:scale-[1.02] group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 bg-amber-500/10 rounded-xl text-amber-600">
              <Trophy className="h-4 w-4" />
            </div>
            <span className="text-[9px] bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full font-bold uppercase">4 AKTIF</span>
          </div>
          <h4 className="text-xs font-extrabold mt-2 tracking-tight text-slate-800">Komunitas & Challenge</h4>
          <p className="text-[10px] text-slate-500 mt-0.5">Tantangan Lari & Feed Strava</p>
        </button>

        <button 
          onClick={() => setActiveTab && setActiveTab('coaching')}
          className="p-3.5 bg-white/80 hover:bg-white text-slate-800 rounded-2xl border border-slate-200/60 shadow-sm text-left transition-all hover:scale-[1.02] group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 bg-fuchsia-500/10 rounded-xl text-fuchsia-600">
              <Bot className="h-4 w-4" />
            </div>
            <span className="text-[9px] bg-fuchsia-500/10 text-fuchsia-600 px-2 py-0.5 rounded-full font-bold uppercase">GEMINI 3.6</span>
          </div>
          <h4 className="text-xs font-extrabold mt-2 tracking-tight text-slate-800">Coaching AI & Quick Tips</h4>
          <p className="text-[10px] text-slate-500 mt-0.5">Saran Nutrisi & Warm-Up 5-Min</p>
        </button>

        <button 
          onClick={() => setIsAIAnalysisOpen(true)}
          className="p-3.5 bg-gradient-to-br from-violet-600 to-indigo-700 hover:from-violet-700 hover:to-indigo-800 text-white rounded-2xl shadow-md text-left transition-all hover:scale-[1.02] group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 bg-white/20 rounded-xl">
              <Sparkles className="h-4 w-4 text-amber-300" />
            </div>
            <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full font-bold uppercase">SEGMENT AI</span>
          </div>
          <h4 className="text-xs font-extrabold mt-2 tracking-tight">Analisis AI Segmen & Elevasi</h4>
          <p className="text-[10px] text-violet-100 mt-0.5 opacity-90">Evaluasi Efisiensi Lari & Bukit</p>
        </button>
      </motion.div>

      {/* --- ITEM 20: STREAK COUNTER & ACHIEVEMENT BADGES --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0 font-semibold">
        <div className="glass-card rounded-2xl p-4.5 border border-slate-200/50 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-5 group-hover:scale-110 transition-transform">
            <Zap className="h-20 w-20 text-orange-500" />
          </div>
          <div className="p-3.5 rounded-xl bg-orange-100 text-orange-600 border border-orange-200/20 glow-pulse">
            <Zap className="h-6 w-6 fill-orange-500 animate-pulse" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Streak Konsistensi</span>
            <span className="text-2xl font-black text-slate-800 tracking-tight">4 Hari Berturut</span>
            <span className="text-[9px] text-orange-600 font-extrabold block mt-0.5">Pertahankan konsistensi berlatih! 🔥</span>
          </div>
        </div>

        <div className="md:col-span-2 glass-card rounded-2xl p-4.5 border border-slate-200/50 shadow-sm space-y-3">
          <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
            <Trophy className="h-4 w-4 text-violet-500 animate-bounce" />
            <span className="text-[10px] text-slate-700 font-extrabold uppercase tracking-widest">Penghargaan & Badges ({ACHIEVEMENT_BADGES.filter(b => b.unlocked).length}/4)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ACHIEVEMENT_BADGES.map((b) => (
              <div 
                key={b.id} 
                className={`p-2 rounded-xl border text-center transition-all ${
                  b.unlocked 
                    ? 'bg-violet-50/50 border-violet-200/30' 
                    : 'opacity-40 bg-slate-100 border-slate-200'
                }`}
                title={b.desc}
              >
                <span className="text-xl block mb-1">{b.icon}</span>
                <span className="font-extrabold text-[9px] text-slate-700 block truncate">{b.title}</span>
                <span className="text-[8px] text-slate-400 block truncate font-medium">{b.unlocked ? "Unlocked" : "Locked"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI PREDICTIVE REST ADVISOR (Combined Strength & Running Load) */}
      <PredictiveRestAdvisor 
        runs={runs} 
        user={user} 
        onOpenActiveRecovery={() => {
          const elem = document.getElementById('active-recovery-section');
          if (elem) {
            elem.scrollIntoView({ behavior: 'smooth' });
          } else if (setActiveTab) {
            setActiveTab('plans');
          }
        }} 
      />

      {/* --- UPGRADE #2: AI RUNNING INJURY PREDICTOR WARNING BAR --- */}
      {showInjuryAlert && (
        <div className="bg-rose-50 border border-rose-200/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm font-semibold">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-rose-100 text-rose-600 border border-rose-200/30 rounded-xl shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] bg-rose-200 text-rose-800 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">AI Injury Predictor Alert</span>
              <h5 className="font-extrabold text-xs text-slate-800 mt-1">Sinyal Bahaya Cedera Sendi/Otot Terdeteksi!</h5>
              <p className="text-[11px] text-slate-500 font-semibold leading-relaxed mt-0.5">
                {isOvertraining && "Kondisi Fatigue (ATL) Anda terlalu mendominasi daripada kesegaran Form (TSB: " + currentTsb + "). Tubuh Anda butuh istirahat total. "}
                {isShoeWorn && `Odometer sol sepatu utama Anda (${activeShoe?.model}) telah menyentuh ${Math.round(shoeMileage)} km (hampir aus). Penyerapan benturan berkurang drastis!`}
              </p>
            </div>
          </div>
          <div className="text-[10px] font-bold bg-white text-rose-600 border border-rose-200 px-3 py-1.5 rounded-xl text-center shrink-0 shadow-sm">
            AI Rekomendasi: Lari Easy Recovery / Istirahat
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 shrink-0 font-semibold">
        
        {/* Durasi Total Card */}
        <div className="glass-card glass-card-hover p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="p-3.5 rounded-xl bg-violet-100 text-violet-600 border border-violet-200/20">
            <Timer className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Durasi Total</span>
            <span className="text-xl font-black text-slate-800 tracking-tight mt-0.5 block">{totalDurationHrs} jam</span>
            <span className="text-[9px] text-slate-500 block mt-0.5">{totalDurationMin} menit lari</span>
          </div>
        </div>

        {/* Jarak Total Card */}
        <div className="glass-card glass-card-hover p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="p-3.5 rounded-xl bg-violet-100 text-violet-600 border border-violet-200/20">
            <Compass className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Jarak Tempuh</span>
            <span className="text-xl font-black text-slate-800 tracking-tight mt-0.5 block">{totalDistance.toFixed(1)} km</span>
            <span className="text-[9px] text-slate-500 block mt-0.5">Rute terpetakan</span>
          </div>
        </div>

        {/* Total Runs Card */}
        <div className="glass-card glass-card-hover p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="p-3.5 rounded-xl bg-violet-100 text-violet-600 border border-violet-200/20">
            <Zap className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Total Latihan</span>
            <span className="text-xl font-black text-slate-800 tracking-tight mt-0.5 block">{totalRuns} Sesi</span>
            <span className="text-[9px] text-slate-500 block mt-0.5">Jadwal terekam</span>
          </div>
        </div>

        {/* VO2Max speedometer card */}
        <div className="glass-card glass-card-hover p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="p-3.5 rounded-xl bg-violet-100 text-violet-600 border border-violet-200/20">
            <Flame className="h-5.5 w-5.5" />
          </div>
          <div>
            <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">Kapasitas VO2Max</span>
            <span className="text-xl font-black text-slate-800 tracking-tight mt-0.5 block">
              {userVo2Max > 0 ? `${userVo2Max} ml/kg` : "--"}
            </span>
            <span className="text-[9px] text-violet-600 font-extrabold block mt-0.5 animate-pulse">
              {userVo2Max > 0 ? "⚡ Sinkron otomatis" : "⏱️ Belum sinkron"}
            </span>
          </div>
        </div>
      </div>

      {/* --- ITEM 1: RECHARTS WEEKLY MILEAGE PROGRESS CARD --- */}
      <div className="glass-card rounded-2xl p-5 border border-slate-200/50 shadow-sm space-y-4 font-semibold">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
          <div>
            <h4 className="font-black text-slate-800 text-xs uppercase tracking-widest flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-violet-500" />
              <span>Analisis Volume Mingguan & Proyeksi Tren 4 Minggu</span>
            </h4>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5">Memetakan volume lari harian Anda dan memproyeksikan target performa lari (Item 21).</p>
          </div>
          <div className="flex gap-4 text-[9px] font-black uppercase tracking-wider">
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-violet-500 rounded-full"></span><span>Jarak (KM)</span></div>
            <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-amber-400 rounded-full"></span><span>Tren Proyeksi</span></div>
          </div>
        </div>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={getWeeklyProgressData()}>
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
              <Bar dataKey="Jarak (KM)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="Proyeksi (Trend)" stroke="#fbbf24" strokeWidth={2} strokeDasharray="4 4" dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Middle Row: Playback Map, Calendar, Weather, and Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 shrink-0">
        
        {/* Playback & Saved Routes Map Widget */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-5 flex flex-col h-[440px] shadow-sm border border-slate-200/50">
          <div className="flex flex-wrap items-center justify-between border-b border-slate-100 pb-3 mb-2 shrink-0 gap-2">
            <div>
              <div className="flex items-center gap-2 text-slate-700 font-extrabold text-[10px] uppercase tracking-wider">
                <Compass className="h-4 w-4 text-violet-500" />
                <span>Modul Perencana & Koleksi Rute (Saved Routes Engine)</span>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                {latestRun ? latestRun.name : 'Rute Lari Terekam'} • Persistensi LocalStorage
              </p>
            </div>
            
            {/* Tab Navigation Controls */}
            <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70 font-black text-[9px] uppercase">
              <button
                type="button"
                onClick={() => { setRouteTab('playback'); setIsRecordingDraw(false); }}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  routeTab === 'playback' ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                🗺️ Playback
              </button>

              <button
                type="button"
                onClick={() => { 
                  setRouteTab('builder'); 
                  setIsRecordingDraw(true); 
                  if (drawnPoints.length === 0) setDrawnPoints([{ x: 50, y: 80 }, { x: 120, y: 40 }]); 
                }}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  routeTab === 'builder' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                ✏️ Buat Rute
              </button>

              <button
                type="button"
                onClick={() => { setRouteTab('saved'); setIsRecordingDraw(false); }}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  routeTab === 'saved' ? 'bg-amber-500 text-slate-950 font-black shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>📁 Saved Routes</span>
                <span className="bg-slate-800/10 text-slate-900 px-1 rounded-full font-black text-[8px]">{savedGeoJsonRoutes.length}</span>
              </button>
            </div>
          </div>

          {/* TAB 1: SAVED ROUTES */}
          {routeTab === 'saved' ? (
            <div className="flex-1 flex flex-col min-h-0 space-y-3 overflow-hidden pt-1">
              {/* AI Smart Route Recommender Header Banner */}
              <SmartRouteRecommender
                savedRoutes={savedGeoJsonRoutes}
                userRecoveryScore={user?.recoveryScore || 85}
                weather={liveWeather}
                onSelectRoute={(route) => {
                  const rId = route.features?.[0]?.properties?.id;
                  if (rId) {
                    setSelectedRouteId(rId);
                    setRouteTab('playback');
                  }
                }}
              />

              {/* Search & Add New Header Bar */}
              <div className="flex items-center justify-between gap-2 shrink-0 bg-slate-50 p-2 rounded-xl border border-slate-200/60">
                <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 flex-1">
                  <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Cari rute tersimpan..."
                    value={routeSearchQuery}
                    onChange={(e) => setRouteSearchQuery(e.target.value)}
                    className="bg-transparent border-none focus:outline-none text-[11px] w-full text-slate-800 font-bold"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => { 
                    setRouteTab('builder'); 
                    setIsRecordingDraw(true); 
                    if (drawnPoints.length === 0) setDrawnPoints([{ x: 50, y: 80 }, { x: 120, y: 40 }]); 
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm shrink-0 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>+ Rute Baru</span>
                </button>
              </div>

              {/* Scrollable list of saved routes */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {savedGeoJsonRoutes
                  .filter(r => {
                    const name = r.features?.[0]?.properties?.name || '';
                    return name.toLowerCase().includes(routeSearchQuery.toLowerCase());
                  })
                  .map((routeObj) => {
                    const props = routeObj.features?.[0]?.properties || {};
                    const coords = routeObj.features?.[0]?.geometry?.coordinates || [];
                    const isSelected = props.id === selectedRouteId;
                    const isEditing = editingRouteId === props.id;
                    const classification = classifyRoute(props.distanceKm || 3.0, props.elevationGain || 20);
                    const annotationsList = props.annotations || [];

                    return (
                      <div
                        key={props.id}
                        className={`p-3 rounded-2xl border transition-all flex flex-col gap-2.5 ${
                          isSelected ? 'bg-amber-500/10 border-amber-500/60 shadow-sm' : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {/* SVG Route Thumbnail */}
                            <RouteThumbnail coordinates={coords} className="w-24 h-16 shrink-0" />

                            <div className="min-w-0 flex-1 space-y-1">
                              {isEditing ? (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={editingRouteName}
                                    onChange={(e) => setEditingRouteName(e.target.value)}
                                    className="bg-white text-slate-800 border border-amber-500 rounded-lg px-2 py-0.5 text-xs font-bold focus:outline-none flex-1"
                                    autoFocus
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleDashboardSaveRename(props.id)}
                                    className="p-1 bg-emerald-600 text-white rounded-lg text-xs font-black cursor-pointer hover:bg-emerald-700"
                                    title="Simpan Nama Baru"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingRouteId(null)}
                                    className="p-1 bg-slate-200 text-slate-600 rounded-lg text-xs cursor-pointer hover:bg-slate-300"
                                    title="Batal"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h5 className="font-extrabold text-xs text-slate-800 truncate">{props.name || "Rute Lari"}</h5>
                                  {isSelected && (
                                    <span className="bg-amber-500 text-slate-950 font-black text-[8px] px-1.5 py-0.2 rounded-full uppercase shrink-0">
                                      Aktif
                                    </span>
                                  )}
                                </div>
                              )}

                              {/* Distance & Elevation & Classification Badges */}
                              <div className="flex items-center gap-1.5 text-[9px] font-extrabold flex-wrap">
                                <span className={`px-2 py-0.5 rounded-md border ${classification.elevationBadgeClass}`}>
                                  {classification.elevationIcon} {classification.elevationLabel}
                                </span>
                                <span className={`px-2 py-0.5 rounded-md border ${classification.distanceBadgeClass}`}>
                                  {classification.distanceIcon} {classification.distanceLabel}
                                </span>
                                <span className="bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded-md border border-sky-200/60">📏 {props.distanceKm} km</span>
                                <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md border border-emerald-200/60">⛰️ +{props.elevationGain} m</span>
                                {annotationsList.length > 0 && (
                                  <span className="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-md border border-amber-300/80 font-black">
                                    📌 {annotationsList.length} Waypoints
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Action buttons */}
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRouteId(props.id);
                                setRouteTab('playback');
                              }}
                              className={`px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition-all ${
                                isSelected ? 'bg-amber-500 text-slate-950 shadow-xs' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                              }`}
                            >
                              {isSelected ? '✓ Aktif' : 'Gunakan'}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenAddAnnotation(props.id)}
                              className="px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-extrabold rounded-xl border border-amber-300/80 cursor-pointer flex items-center gap-1"
                              title="Tambah Anotasi Catatan / Foto / Rating di Titik Rute"
                            >
                              <span>+ 📌 Waypoint</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingRouteId(props.id);
                                setEditingRouteName(props.name || '');
                              }}
                              className="p-1.5 bg-white hover:bg-slate-100 text-slate-600 rounded-xl border border-slate-200 cursor-pointer"
                              title="Rename (Ubah Nama)"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadGeoJsonFile(routeObj)}
                              className="p-1.5 bg-white hover:bg-slate-100 text-amber-600 rounded-xl border border-slate-200 cursor-pointer"
                              title="Download GeoJSON"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDashboardDeleteRoute(props.id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-600 text-rose-500 hover:text-white rounded-xl border border-rose-200 cursor-pointer transition-all"
                              title="Delete (Hapus Rute)"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Annotations Sub-Pills List */}
                        {annotationsList.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5 flex-wrap">
                            <span className="text-[9px] font-black text-amber-700 uppercase tracking-widest mr-1">Anotasi Titik:</span>
                            {annotationsList.map((ann) => (
                              <button
                                key={ann.id}
                                type="button"
                                onClick={() => handleOpenEditAnnotation(props.id, ann)}
                                className="px-2 py-0.5 bg-white hover:bg-amber-50 text-slate-800 border border-amber-300/80 rounded-full text-[9px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                              >
                                <span>{ann.icon || '📌'}</span>
                                <span className="font-extrabold">{ann.title}</span>
                                <span className="text-amber-600 font-extrabold">{'★'.repeat(ann.difficulty || 1)}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : routeTab === 'builder' ? (
            /* TAB 2: ROUTE BUILDER */
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3 min-h-0 pt-1">
              <div className="md:col-span-2 bg-slate-50 border border-slate-200/60 rounded-2xl p-3 relative flex flex-col justify-between overflow-hidden shadow-inner">
                <div className="flex items-center justify-between bg-white/90 backdrop-blur-sm p-2 rounded-xl border border-slate-200 text-[10px] font-bold text-slate-700">
                  <span>✏️ Kanvas Perencana Rute Interaktif</span>
                  <span className="text-orange-500 font-black">{drawnPoints.length} Titik Terpasang</span>
                </div>

                <div className="flex-1 my-2 relative flex items-center justify-center min-h-[140px] bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
                  {renderSVGRoute()}
                  <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur px-2 py-1 rounded text-[9px] text-amber-400 font-extrabold">
                    Live GPS Route Simulator
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={addDrawnPointSimulate}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white py-2 rounded-xl text-[10px] font-black uppercase tracking-wider shadow-sm cursor-pointer"
                  >
                    + Tambah Titik Jalan
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawnPoints([{ x: 50, y: 80 }])}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-[10px] font-extrabold cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/60 flex flex-col justify-between text-xs space-y-3">
                <div>
                  <span className="text-[9px] font-black text-orange-500 uppercase tracking-widest block border-b border-slate-200 pb-1 mb-2">
                    Ringkasan Rencana Rute
                  </span>
                  <div className="space-y-2 text-[11px] font-extrabold text-slate-700">
                    <div className="flex justify-between p-2 bg-white rounded-xl border border-slate-200">
                      <span className="text-slate-400 font-semibold">Estimasi Jarak:</span>
                      <span className="text-sky-600">{calculateDrawnDistance()} km</span>
                    </div>
                    <div className="flex justify-between p-2 bg-white rounded-lg border border-slate-200">
                      <span className="text-slate-400 font-semibold">Elevasi Bukit:</span>
                      <span className="text-emerald-600">+{calculateDrawnElevation()} m</span>
                    </div>
                    <div className="flex justify-between p-2 bg-white rounded-lg border border-slate-200">
                      <span className="text-slate-400 font-semibold">Perkiraan Waktu:</span>
                      <span className="text-violet-600">{Math.round(parseFloat(calculateDrawnDistance()) * 5.2)} Menit</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <label className="text-[9px] font-black text-slate-500 uppercase block">Nama Rute Baru:</label>
                  <input
                    type="text"
                    placeholder="e.g. Jogja Heritage Run 5K"
                    value={newRouteNameInput}
                    onChange={(e) => setNewRouteNameInput(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-extrabold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                  />
                  <button
                    type="button"
                    onClick={handleSaveDrawnRouteToLocalStorage}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs py-2.5 rounded-xl uppercase tracking-wider shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5"
                  >
                    <FolderKanban className="h-4 w-4" />
                    <span>Simpan Ke Saved Routes</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* TAB 3: PLAYBACK & ELEVATION PROFILE */
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 min-h-0 pt-1">
              {latestRun || isDrawing ? (
                <>
                  <div className="md:col-span-2 flex flex-col justify-between h-full space-y-2 min-h-0">
                    <div className="flex-1 bg-slate-50 border border-slate-200/50 rounded-xl p-2 relative flex items-center justify-center overflow-hidden shadow-inner min-h-[140px]">
                      {renderSVGRoute()}
                      <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                        <span className="px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200/30">START</span>
                        <span className="px-1.5 py-0.5 text-[8px] font-extrabold uppercase rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200/30">FINISH</span>
                      </div>
                    </div>

                    {/* Elevation Profile Area */}
                    <div className="h-[90px] bg-slate-50 border border-slate-200/50 rounded-xl p-1.5 shadow-inner shrink-0">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block ml-2 mb-0.5">Sloped Elevation Profile (KM vs m)</span>
                      <div className="w-full h-14">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={getElevationData()} margin={{ top: 2, right: 5, left: -25, bottom: 0 }}>
                            <XAxis dataKey="dist" hide />
                            <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                            <Area type="monotone" dataKey="elevation" stroke="#8b5cf6" strokeWidth={1.5} fillOpacity={0.15} fill="#a78bfa" />
                            {latestRun && latestRun.points && (
                              <ReferenceLine x={parseFloat((activePoint ? activePoint.dist : 0).toFixed(2))} stroke="#7c3aed" strokeWidth={2} strokeDasharray="3 3" />
                            )}
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50/40 p-3 rounded-xl border border-slate-200/50 flex flex-col justify-between text-xs space-y-2 h-full">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block border-b border-slate-200 pb-1">
                      Telemetry Live-Stats
                    </span>
                    
                    {/* GHOST GAP TRACKER */}
                    {useGhostRunner && (
                      <div className={`p-2 rounded-lg border text-center font-black text-[10px] uppercase shadow-sm ${
                        ghostGapInfo.isAhead 
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200' 
                          : 'bg-amber-100 text-amber-700 border-amber-200 animate-pulse'
                      }`}>
                        {ghostGapInfo.text}
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Jarak:</span>
                      <span className="font-extrabold text-slate-800">
                        {activePoint ? activePoint.dist.toFixed(2) : "0.00"} km
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Pace:</span>
                      <span className="font-extrabold text-violet-600">
                        {activePoint ? activePoint.pace : "--:--"} /km
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Detak Jantung:</span>
                      <span className="font-extrabold text-red-500 flex items-center gap-1.5">
                        <Heart className="h-3 w-3 fill-red-500 animate-pulse" />
                        {activePoint && activePoint.hr ? `${activePoint.hr} BPM` : "142 BPM"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-semibold">Ketinggian:</span>
                      <span className="font-extrabold text-amber-500">
                        {activePoint ? `${Math.round(activePoint.ele)} m` : "0 m"}
                      </span>
                    </div>

                    {latestRun && latestRun.points && (
                      <div className="pt-2 border-t border-slate-200">
                        <div className="flex items-center justify-between text-[8px] text-slate-400 font-bold mb-1">
                          <span>SLIDER JALUR</span>
                          <span>{Math.round((playbackIndex / (latestRun.points.length - 1)) * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max={latestRun.points.length - 1}
                          value={playbackIndex}
                          onChange={(e) => {
                            setIsPlaying(false);
                            setPlaybackIndex(parseInt(e.target.value, 10));
                          }}
                          className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-violet-500"
                        />
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="col-span-3 flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <div className="w-16 h-16 rounded-full metallic-orb flex items-center justify-center text-white font-extrabold animate-pulse">
                    <Bot className="h-6 w-6" />
                  </div>
                  <div>
                    <h5 className="font-extrabold text-slate-700 text-sm">Belum ada rute terpetakan</h5>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Balanced Column */}
        <div className="h-[420px] flex flex-col gap-4 justify-between shrink-0 font-semibold text-xs text-slate-600">
          
          {/* Card 1: Calendar Grid */}
          {renderCalendar()}

          {/* AI Weather Pacing Card */}
          <div className="glass-card rounded-2xl p-3 flex items-start gap-3 h-[100px] shadow-sm border border-slate-200/50">
            <div className="p-2 bg-amber-100 text-amber-600 border border-amber-200/20 rounded-xl shrink-0 text-xl flex items-center justify-center">
              <span>{liveWeather.icon}</span>
            </div>
            <div className="min-w-0 flex-1 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between">
                <span className="text-[8px] text-amber-600 font-extrabold uppercase tracking-widest block">AI Weather Pacing</span>
                <span className="text-[8px] text-slate-700 font-black">{liveWeather.temp}°C • Lembap {liveWeather.humidity}%</span>
              </div>
              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed line-clamp-2">
                {liveWeather.temp > 28 
                  ? `Suhu panas (${liveWeather.temp}°C) & kelembapan ${liveWeather.humidity}%. Kurangi target pace Zona 2 Anda sebesar 15 dtk/km untuk cegah dehidrasi.`
                  : `Cuaca sejuk & kondusif (${liveWeather.temp}°C, angin ${liveWeather.windSpeed} km/j). Target pace lari berada di zona efisiensi maksimal!`}
              </p>
            </div>
          </div>

          {/* Card 3: Weekly Progress Progress & Collapsible Manual Workout Logger (Item 2) */}
          <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-[110px] shadow-sm border border-slate-200/50 relative overflow-hidden group">
            
            {showManualLogForm ? (
              // Inline Manual Workout Logger Form (Item 2)
              <form onSubmit={handleManualWorkoutSubmit} className="flex-1 flex flex-col justify-between gap-1 text-[10px] font-bold">
                <div className="flex items-center justify-between">
                  <span className="text-[8px] text-violet-500 uppercase tracking-widest">Catat Lari Manual</span>
                  <button type="button" onClick={() => setShowManualLogForm(false)} className="text-red-500 font-black">Batal</button>
                </div>
                {logSuccessMsg ? (
                  <p className="text-emerald-600 text-center animate-bounce">{logSuccessMsg}</p>
                ) : (
                  <div className="flex gap-1">
                    <input 
                      type="number" 
                      placeholder="Jarak (km)" 
                      required 
                      value={manualLog.distance}
                      onChange={(e) => setManualLog({ ...manualLog, distance: e.target.value })}
                      className="bg-slate-50 border border-slate-200 rounded w-16 p-1 text-slate-700" 
                    />
                    <input 
                      type="number" 
                      placeholder="Durasi (m)" 
                      required 
                      value={manualLog.duration}
                      onChange={(e) => setManualLog({ ...manualLog, duration: e.target.value })}
                      className="bg-slate-50 border border-slate-200 rounded w-16 p-1 text-slate-700" 
                    />
                    <button type="submit" className="bg-violet-600 text-white px-2 py-1 rounded text-[8px] font-black uppercase">Simpan</button>
                  </div>
                )}
              </form>
            ) : (
              // Goal progress bar
              <div className="flex-1 flex flex-col justify-between h-full">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1 shrink-0">
                  <div className="flex items-center gap-1.5 text-slate-700 font-extrabold text-[10px] uppercase tracking-wider">
                    <Target className="h-4 w-4 text-violet-500" />
                    <span>Target Jarak Mingguan</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setShowManualLogForm(true)} 
                    className="text-[8px] text-violet-600 hover:underline uppercase font-extrabold shrink-0"
                  >
                    ✏️ Catat Manual
                  </button>
                </div>

                <div className="flex-1 flex flex-col justify-end gap-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">Tercapai: <strong className="text-slate-800 font-black">{totalDistance.toFixed(1)} / {weeklyTarget} KM</strong></span>
                    <span className="text-violet-600 font-black text-[11px]">{completedPercent}%</span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/50 shadow-inner">
                    <div className="bg-gradient-to-r from-violet-400 to-indigo-500 h-full transition-all duration-500 shadow" style={{ width: `${completedPercent}%` }}></div>
                  </div>

                  <span className="text-[9px] text-slate-400 font-bold block leading-none">
                    {totalDistance > 0 
                      ? `Sisa ${Math.max(0, weeklyTarget - totalDistance).toFixed(1)} km lagi!` 
                      : "⏱️ Lakukan lari pertama untuk progres."}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* AI Pre-Run Dynamic Warm-Up Module */}
      <PreRunWarmupModule 
        runs={runs} 
        onStartRun={onOpenLiveRun} 
        userLevel={user.level} 
      />

      {/* 3. Bottom Row: Precision Metrics & Interactive Hover Animations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch shrink-0">
        
        {/* CTL/ATL Fitness Progress Widget */}
        <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col h-full min-h-[320px] shadow-sm border border-slate-200/60 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-violet-300/80 hover:bg-white group">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3 shrink-0">
            <div className="flex items-center gap-2 text-slate-800 font-black text-xs uppercase tracking-wider">
              <div className="p-1.5 rounded-lg bg-violet-100 text-violet-600 group-hover:scale-110 transition-transform">
                <TrendingUp className="h-4 w-4" />
              </div>
              <span>Metrik Progres (CTL/ATL/TSB)</span>
            </div>
            <div className="flex items-center gap-1.5 bg-violet-50 text-violet-700 px-2.5 py-1 rounded-full text-[9px] font-extrabold border border-violet-200/60 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
              <span>OPTIMAL</span>
            </div>
          </div>

          <div className="flex-1 min-h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getLineData().slice(-15)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={9} tickLine={false} tickFormatter={(str) => str.slice(8,10)} />
                <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} width={25} />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-xl shadow-xl border border-slate-700/80 text-xs space-y-1.5">
                          <div className="text-[10px] font-bold text-slate-400 border-b border-slate-800 pb-1 flex items-center justify-between gap-4">
                            <span>TANGGAL: {label}</span>
                            <span className="text-emerald-400 font-black text-[9px] bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/80">● LIVE</span>
                          </div>
                          <div className="space-y-1 pt-0.5">
                            {payload.map((entry, index) => (
                              <div key={`item-${index}`} className="flex items-center justify-between gap-3 text-[11px] font-semibold">
                                <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                                  {entry.name}:
                                </span>
                                <span className="font-extrabold font-mono text-white">{entry.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend iconSize={6} iconType="circle" wrapperStyle={{ fontSize: '9px', paddingTop: '8px' }} />
                <Line 
                  type="monotone" 
                  dataKey="CTL" 
                  stroke="#8b5cf6" 
                  strokeWidth={2.5} 
                  name="Fitness (CTL)" 
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 2, fill: '#8b5cf6', stroke: '#ffffff' }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="ATL" 
                  stroke="#3b82f6" 
                  strokeWidth={1.5} 
                  name="Fatigue (ATL)" 
                  dot={false} 
                  strokeDasharray="3 3"
                  activeDot={{ r: 5, strokeWidth: 2, fill: '#3b82f6', stroke: '#ffffff' }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="TSB" 
                  stroke="#f59e0b" 
                  strokeWidth={1.5} 
                  name="Form (TSB)" 
                  dot={false} 
                  activeDot={{ r: 5, strokeWidth: 2, fill: '#f59e0b', stroke: '#ffffff' }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Active Recovery & Mobility Recommender */}
        <div id="active-recovery-section" className="flex flex-col h-full scroll-mt-20">
          <ActiveRecoveryModule userLevel={user.level} metrics={{ ATL: currentAtl, CTL: currentCtl, TSB: currentTsb }} />
        </div>

        {/* Daily Heart Rate Widget */}
        <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col h-full min-h-[320px] shadow-sm border border-slate-200/60 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-violet-300/80 hover:bg-white group">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3 shrink-0">
            <div className="flex items-center gap-2 text-slate-800 font-black text-xs uppercase tracking-wider">
              <div className="p-1.5 rounded-lg bg-rose-100 text-rose-500 group-hover:scale-110 transition-transform">
                <Heart className="h-4 w-4 animate-pulse fill-rose-500/20" />
              </div>
              <span>Heart Rate Harian</span>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-[9px] font-extrabold border border-emerald-200/60 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span>RHR: 48 BPM</span>
            </div>
          </div>

          <div className="flex-1 min-h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HEART_RATE_HOURLY} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHrPrecision" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.45}/>
                    <stop offset="60%" stopColor="#c084fc" stopOpacity={0.15}/>
                    <stop offset="100%" stopColor="#c084fc" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="hour" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} width={25} domain={[40, 120]} />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const bpm = payload[0].value;
                      let zoneLabel = "Zona Rest (Pemulihan)";
                      let zoneColor = "text-emerald-400 bg-emerald-950/80 border-emerald-800";
                      if (bpm > 100) {
                        zoneLabel = "Zona Anaerobik / Latihan";
                        zoneColor = "text-rose-400 bg-rose-950/80 border-rose-800";
                      } else if (bpm > 75) {
                        zoneLabel = "Zona Aktivitas Ringan";
                        zoneColor = "text-amber-400 bg-amber-950/80 border-amber-800";
                      }

                      return (
                        <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-xl shadow-xl border border-slate-700/80 text-xs space-y-1.5">
                          <div className="text-[10px] font-bold text-slate-400 border-b border-slate-800 pb-1 flex items-center justify-between gap-3">
                            <span>JAM: {label}</span>
                            <span className="text-rose-400 font-extrabold flex items-center gap-1">
                              <Heart className="h-3 w-3 animate-ping text-rose-500 fill-rose-500" /> SYNC
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between gap-3 pt-0.5">
                            <span className="text-slate-300 font-medium text-[11px]">Detak Jantung:</span>
                            <span className="text-lg font-black text-white font-mono">{bpm} <span className="text-xs text-rose-400 font-bold">BPM</span></span>
                          </div>
                          <div className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${zoneColor} text-center`}>
                            {zoneLabel}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="bpm" 
                  name="Detak Jantung" 
                  stroke="#9333ea" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorHrPrecision)" 
                  activeDot={{ r: 6, strokeWidth: 2.5, fill: '#9333ea', stroke: '#ffffff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* AI Segment & Elevation Post-Run Analysis Modal */}
      <AIRunAnalysisModal
        isOpen={isAIAnalysisOpen}
        onClose={() => setIsAIAnalysisOpen(false)}
        run={latestRun || { name: "Sesi Lari Outdoor", distance: 5.2, duration: 1560, avgPace: "5:00", elevationGain: 28, date: "Hari Ini" }}
        userLevel={user.level}
      />

      {/* Click-Interactive Waypoint Annotation Modal */}
      <WaypointAnnotationModal
        isOpen={isAnnotationModalOpen}
        onClose={() => setIsAnnotationModalOpen(false)}
        annotation={editingAnnotation}
        routePoints={
          savedGeoJsonRoutes.find(r => r.features?.[0]?.properties?.id === activeAnnotationRouteId)
            ?.features?.[0]?.geometry?.coordinates?.map(([lon, lat, ele]) => ({ lat, lon, ele })) || []
        }
        onSave={handleSaveAnnotation}
        onDelete={handleDeleteAnnotation}
      />

    </motion.div>
  );
}
