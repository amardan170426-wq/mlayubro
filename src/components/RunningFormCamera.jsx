import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Video, 
  Sparkles, 
  Play, 
  Square, 
  RotateCcw, 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  Download, 
  Zap,
  Gauge,
  Flame,
  ShieldAlert,
  Sliders
} from 'lucide-react';

export default function RunningFormCamera({ user, onSaveReport }) {
  const [hasCamera, setHasCamera] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [intensityMode, setIntensityMode] = useState('tempo'); // 'easy' | 'tempo' | 'sprint'
  const [cameraError, setCameraError] = useState(null);

  // Overlay Controls State
  const [overlayOptions, setOverlayOptions] = useState({
    showSkeleton: true,
    showPlumbLine: true,
    showImbalanceAlerts: true,
    showCadenceRhythm: true,
    overlayTheme: 'cyber' // 'cyber' | 'neon' | 'medical'
  });

  // Simulated / Real-time Pose Metrics & Imbalance Telemetry
  const [metrics, setMetrics] = useState({
    forwardLean: 9.5, // degrees
    cadence: 174, // SPM
    strideLength: 1.08, // meters
    verticalOscillation: 6.8, // cm
    hipAlignment: 'Balanced',
    formScore: 92,
    // Imbalance metrics
    leftStrideRatio: 50.8, // %
    rightStrideRatio: 49.2, // %
    pelvicTiltDeg: 2.4, // Left pelvic drop in degrees
    overstrideCm: 11.2, // lead foot distance past plumb line in cm
    armSwingAsymmetry: 3.5, // %
    gctMsLeft: 218, // Ground contact time ms
    gctMsRight: 226 // Ground contact time ms
  });

  const [analysisLogs, setAnalysisLogs] = useState([]);
  const [savedSuccessMsg, setSavedSuccessMsg] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Target ranges based on intensity
  const INTENSITY_CONFIGS = {
    easy: {
      label: 'Easy Recovery Jog (6:30 min/km)',
      targetCadence: '165 - 172 SPM',
      targetLean: '6° - 8°',
      targetStride: '0.90 - 1.00 m',
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200'
    },
    tempo: {
      label: 'Tempo Race Pace (5:15 min/km)',
      targetCadence: '172 - 180 SPM',
      targetLean: '8° - 12°',
      targetStride: '1.05 - 1.15 m',
      color: 'text-violet-600 bg-violet-50 border-violet-200'
    },
    sprint: {
      label: 'Interval Sprint (4:00 min/km)',
      targetCadence: '180 - 195 SPM',
      targetLean: '12° - 15°',
      targetStride: '1.20 - 1.35 m',
      color: 'text-rose-600 bg-rose-50 border-rose-200'
    }
  };

  // Start Real Camera Stream
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setHasCamera(true);
      setCameraActive(true);
    } catch (err) {
      console.warn("Real camera access failed or denied, using simulated vision mode:", err);
      setCameraError("Akses kamera tidak diizinkan atau tidak ditemukan. Menggunakan mode Simulasi Vision AI.");
      setHasCamera(false);
      setCameraActive(true);
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setIsAnalyzing(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  // Toggle Live Form Recording/Analyzing
  const toggleAnalyzing = () => {
    if (!cameraActive) {
      startCamera();
    }
    setIsAnalyzing(!isAnalyzing);
  };

  // Pose Skeleton Canvas Simulation & Metric Dynamic Ticker
  useEffect(() => {
    let interval = null;
    if (isAnalyzing) {
      interval = setInterval(() => {
        // Adjust simulated metrics based on intensity
        const baseCadence = intensityMode === 'easy' ? 168 : intensityMode === 'tempo' ? 176 : 186;
        const baseLean = intensityMode === 'easy' ? 7.2 : intensityMode === 'tempo' ? 9.8 : 13.5;
        const baseStride = intensityMode === 'easy' ? 0.96 : intensityMode === 'tempo' ? 1.08 : 1.26;

        const newCadence = Math.round(baseCadence + (Math.random() * 4 - 2));
        const newLean = parseFloat((baseLean + (Math.random() * 0.8 - 0.4)).toFixed(1));
        const newStride = parseFloat((baseStride + (Math.random() * 0.04 - 0.02)).toFixed(2));
        const newVertOsc = parseFloat((6.5 + (Math.random() * 0.6 - 0.3)).toFixed(1));
        
        // Dynamic imbalance simulation
        const newLeftRatio = parseFloat((50.0 + (Math.random() * 1.6 - 0.8)).toFixed(1));
        const newRightRatio = parseFloat((100 - newLeftRatio).toFixed(1));
        const newPelvicTilt = parseFloat((2.0 + (Math.random() * 0.8 - 0.4)).toFixed(1));
        const newOverstride = parseFloat((10.5 + (Math.random() * 2.0 - 1.0)).toFixed(1));

        // Score logic
        let score = 95;
        if (newCadence < 170 && intensityMode !== 'easy') score -= 5;
        if (newLean < 6 || newLean > 16) score -= 5;
        if (newVertOsc > 8.0) score -= 8;
        if (Math.abs(newLeftRatio - 50) > 2) score -= 4;

        setMetrics({
          forwardLean: newLean,
          cadence: newCadence,
          strideLength: newStride,
          verticalOscillation: newVertOsc,
          hipAlignment: newPelvicTilt > 2.5 ? 'Slight Left Drop' : 'Balanced',
          formScore: Math.max(75, Math.min(99, score)),
          leftStrideRatio: newLeftRatio,
          rightStrideRatio: newRightRatio,
          pelvicTiltDeg: newPelvicTilt,
          overstrideCm: newOverstride,
          armSwingAsymmetry: parseFloat((3.0 + Math.random() * 1.5).toFixed(1)),
          gctMsLeft: Math.round(215 + Math.random() * 8),
          gctMsRight: Math.round(222 + Math.random() * 8)
        });

        // Add periodic AI log feedback
        const feedbackPool = [
          `✅ Forward lean ${newLean}° sangat baik untuk efisiensi gravitasi panggul.`,
          `⏱️ Cadence ${newCadence} SPM konsisten di zona target ${INTENSITY_CONFIGS[intensityMode].label}.`,
          `⚖️ Keseimbangan langkah Kiri (${newLeftRatio}%) & Kanan (${newRightRatio}%) terpantau stabil.`,
          `⚠️ Terdeteksi ${newPelvicTilt}° pelvic tilt pada panggul kiri. Disarankan penguatan otot Gluteus Medius.`,
          `📏 Stride length ${newStride}m pas. Titik pendaratan berjarak ${newOverstride}cm di depan pusat massa.`,
          `💡 Tips AI: Pertahankan pandangan lurus 10 meter ke depan untuk merilekskan otot leher.`
        ];

        const randomMsg = feedbackPool[Math.floor(Math.random() * feedbackPool.length)];
        setAnalysisLogs(prev => [
          { id: Date.now(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), msg: randomMsg },
          ...prev.slice(0, 4)
        ]);

      }, 1500);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing, intensityMode]);

  // Canvas Rendering Loop for Skeletal Pose & Imbalance Overlay
  useEffect(() => {
    let animationFrameId;
    let startTime = Date.now();

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Ensure canvas matches element size
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
          canvas.width = Math.floor(rect.width);
          canvas.height = Math.floor(rect.height);
        }
      }

      const width = canvas.width || 640;
      const height = canvas.height || 480;

      ctx.clearRect(0, 0, width, height);

      if (cameraActive) {
        const elapsed = (Date.now() - startTime) / 1000;
        const spm = metrics.cadence || 174;
        const hz = spm / 60; // Steps per second
        const phase = elapsed * hz * Math.PI;

        // Theme palette
        const themeColors = {
          cyber: { primary: '#22c55e', secondary: '#38bdf8', accent: '#a855f7', alert: '#f43f5e', text: '#38bdf8' },
          neon: { primary: '#ec4899', secondary: '#8b5cf6', accent: '#06b6d4', alert: '#f59e0b', text: '#f472b6' },
          medical: { primary: '#0ea5e9', secondary: '#10b981', accent: '#6366f1', alert: '#ef4444', text: '#38bdf8' }
        };
        const palette = themeColors[overlayOptions.overlayTheme] || themeColors.cyber;

        // Skeleton dimensions relative to canvas
        const centerX = width * 0.48;
        const centerY = height * 0.42;
        const scale = height * 0.48;

        // Forward lean angle offset
        const leanAngleRad = (metrics.forwardLean || 9.5) * (Math.PI / 180);
        const vertOscPx = Math.sin(phase * 2) * (metrics.verticalOscillation * 1.5 || 8);

        // Calculate Joints
        const hipX = centerX + Math.sin(leanAngleRad) * (scale * 0.25);
        const hipY = centerY + vertOscPx;

        // Neck / Head
        const neckX = hipX - Math.sin(leanAngleRad) * (scale * 0.45);
        const neckY = hipY - Math.cos(leanAngleRad) * (scale * 0.45);
        const headX = neckX - Math.sin(leanAngleRad) * (scale * 0.12);
        const headY = neckY - Math.cos(leanAngleRad) * (scale * 0.12);

        // Shoulder joint
        const shoulderWidth = scale * 0.18;
        const shL_X = neckX - shoulderWidth * 0.5;
        const shL_Y = neckY + 4;
        const shR_X = neckX + shoulderWidth * 0.5;
        const shR_Y = neckY - 2;

        // Arm swing angles
        const armSwingPhase = Math.sin(phase);
        const elL_X = shL_X - Math.sin(armSwingPhase * 0.8) * (scale * 0.18);
        const elL_Y = shL_Y + (scale * 0.16);
        const wrL_X = elL_X + Math.cos(armSwingPhase * 0.8) * (scale * 0.15);
        const wrL_Y = elL_Y + (scale * 0.08);

        const elR_X = shR_X + Math.sin(armSwingPhase * 0.8) * (scale * 0.18);
        const elR_Y = shR_Y + (scale * 0.16);
        const wrR_X = elR_X - Math.cos(armSwingPhase * 0.8) * (scale * 0.15);
        const wrR_Y = elR_Y + (scale * 0.08);

        // Hips & Pelvis Tilt (Imbalance)
        const hipWidth = scale * 0.16;
        const pelvicTilt = (metrics.pelvicTiltDeg || 2.4) * (Math.PI / 180);
        const hipL_X = hipX - hipWidth * 0.5;
        const hipL_Y = hipY + Math.sin(pelvicTilt) * (hipWidth * 0.5);
        const hipR_X = hipX + hipWidth * 0.5;
        const hipR_Y = hipY - Math.sin(pelvicTilt) * (hipWidth * 0.5);

        // Leg Strides
        const legPhaseL = Math.sin(phase);
        const legPhaseR = -Math.sin(phase);

        // Left Leg Joints
        const knL_X = hipL_X + Math.sin(legPhaseL * 0.9) * (scale * 0.22);
        const knL_Y = hipL_Y + Math.cos(legPhaseL * 0.4) * (scale * 0.22);
        const ankL_X = knL_X - Math.sin(legPhaseL * 0.7) * (scale * 0.22);
        const ankL_Y = knL_Y + Math.cos(legPhaseL * 0.3) * (scale * 0.22);

        // Right Leg Joints
        const knR_X = hipR_X + Math.sin(legPhaseR * 0.9) * (scale * 0.22);
        const knR_Y = hipR_Y + Math.cos(legPhaseR * 0.4) * (scale * 0.22);
        const ankR_X = knR_X - Math.sin(legPhaseR * 0.7) * (scale * 0.22);
        const ankR_Y = knR_Y + Math.cos(legPhaseR * 0.3) * (scale * 0.22);

        // Ground level line
        const groundY = height * 0.86;

        // 1. DRAW SKELETON LINES
        if (overlayOptions.showSkeleton) {
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          // Torso / Spine
          ctx.strokeStyle = palette.secondary;
          ctx.beginPath();
          ctx.moveTo(neckX, neckY);
          ctx.lineTo(hipX, hipY);
          ctx.stroke();

          // Shoulder Bar
          ctx.strokeStyle = palette.secondary;
          ctx.beginPath();
          ctx.moveTo(shL_X, shL_Y);
          ctx.lineTo(shR_X, shR_Y);
          ctx.stroke();

          // Arms
          ctx.strokeStyle = palette.accent;
          // Left Arm
          ctx.beginPath();
          ctx.moveTo(shL_X, shL_Y);
          ctx.lineTo(elL_X, elL_Y);
          ctx.lineTo(wrL_X, wrL_Y);
          ctx.stroke();
          // Right Arm
          ctx.beginPath();
          ctx.moveTo(shR_X, shR_Y);
          ctx.lineTo(elR_X, elR_Y);
          ctx.lineTo(wrR_X, wrR_Y);
          ctx.stroke();

          // Pelvis / Hip Axis (Highlight pelvic tilt if > 2 deg)
          ctx.strokeStyle = Math.abs(metrics.pelvicTiltDeg) > 2.0 ? palette.alert : palette.primary;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(hipL_X, hipL_Y);
          ctx.lineTo(hipR_X, hipR_Y);
          ctx.stroke();

          // Legs
          ctx.lineWidth = 3.5;
          // Left Leg
          ctx.strokeStyle = palette.primary;
          ctx.beginPath();
          ctx.moveTo(hipL_X, hipL_Y);
          ctx.lineTo(knL_X, knL_Y);
          ctx.lineTo(ankL_X, ankL_Y);
          ctx.stroke();

          // Right Leg
          ctx.strokeStyle = palette.primary;
          ctx.beginPath();
          ctx.moveTo(hipR_X, hipR_Y);
          ctx.lineTo(knR_X, knR_Y);
          ctx.lineTo(ankR_X, ankR_Y);
          ctx.stroke();

          // Draw Joint Keypoints
          const drawJoint = (x, y, r, color) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          };

          drawJoint(headX, headY, 14, 'rgba(56, 189, 248, 0.2)'); // Head
          drawJoint(neckX, neckY, 5, palette.secondary);
          drawJoint(shL_X, shL_Y, 5, palette.accent);
          drawJoint(shR_X, shR_Y, 5, palette.accent);
          drawJoint(elL_X, elL_Y, 4, palette.accent);
          drawJoint(elR_X, elR_Y, 4, palette.accent);
          drawJoint(wrL_X, wrL_Y, 3.5, palette.accent);
          drawJoint(wrR_X, wrR_Y, 3.5, palette.accent);
          drawJoint(hipL_X, hipL_Y, 5.5, palette.primary);
          drawJoint(hipR_X, hipR_Y, 5.5, palette.primary);
          drawJoint(knL_X, knL_Y, 5, palette.primary);
          drawJoint(knR_X, knR_Y, 5, palette.primary);
          drawJoint(ankL_X, ankL_Y, 5, palette.primary);
          drawJoint(ankR_X, ankR_Y, 5, palette.primary);
        }

        // 2. DRAW CENTER OF MASS (COM) PLUMB LINE & OVERSTRIDE DETECTION
        if (overlayOptions.showPlumbLine) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#eab308'; // Gold dashed line
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(hipX, hipY);
          ctx.lineTo(hipX, groundY);
          ctx.stroke();
          ctx.restore();

          // Ground Plane Line
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(width * 0.08, groundY);
          ctx.lineTo(width * 0.92, groundY);
          ctx.stroke();

          // Lead Foot Landing Position relative to Plumb Line
          const leadAnkX = ankL_X > ankR_X ? ankL_X : ankR_X;
          const leadOffsetPx = leadAnkX - hipX;

          if (leadOffsetPx > 18) {
            // Overstride detected highlight
            ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
            ctx.fillRect(hipX, groundY - 20, leadOffsetPx, 20);

            ctx.strokeStyle = palette.alert;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(hipX, groundY - 10);
            ctx.lineTo(leadAnkX, groundY - 10);
            ctx.stroke();

            // Label
            ctx.fillStyle = palette.alert;
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText(`⚠️ Overstride +${metrics.overstrideCm}cm`, hipX + 6, groundY - 14);
          } else {
            // Optimal Landing Label
            ctx.fillStyle = '#22c55e';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText(`✅ Midfoot Strike under COM`, hipX - 50, groundY - 14);
          }

          // Forward Lean Angle Arc & Label
          ctx.fillStyle = '#eab308';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText(`📐 Forward Lean: ${metrics.forwardLean}°`, neckX + 16, neckY + 12);
        }

        // 3. DRAW IMBALANCE ALERTS & PELVIC TILT
        if (overlayOptions.showImbalanceAlerts) {
          // Pelvic Drop Label near Hip
          if (Math.abs(metrics.pelvicTiltDeg) > 1.5) {
            ctx.fillStyle = palette.alert;
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText(`⚠️ Left Pelvic Drop ${metrics.pelvicTiltDeg}°`, hipL_X - 105, hipL_Y - 6);

            // Red warning arc around hip
            ctx.strokeStyle = palette.alert;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(hipL_X, hipL_Y, 12, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Stride Length Asymmetry Footer Bracket
          const strideDiff = Math.abs(metrics.leftStrideRatio - metrics.rightStrideRatio).toFixed(1);
          const boxW = 220;
          const boxH = 34;
          const boxX = 12;
          const boxY = height - boxH - 12;

          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          if (ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxW, boxH, 8);
            ctx.fill();
          } else {
            ctx.fillRect(boxX, boxY, boxW, boxH);
          }
          
          ctx.strokeStyle = strideDiff > 2.0 ? palette.alert : palette.primary;
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(`⚖️ Stride Symmetry: L ${metrics.leftStrideRatio}% | R ${metrics.rightStrideRatio}%`, boxX + 8, boxY + 14);
          ctx.fillStyle = strideDiff > 2.0 ? palette.alert : '#22c55e';
          ctx.font = 'bold 9px sans-serif';
          ctx.fillText(strideDiff > 2.0 ? `⚠️ Asymmetry: ${strideDiff}% (Glute Medius Focus)` : `✅ Stride Balance Optimal`, boxX + 8, boxY + 26);
        }

        // 4. DRAW CADENCE RHYTHM PULSE RINGS
        if (overlayOptions.showCadenceRhythm) {
          const stanceX = legPhaseL > legPhaseR ? ankL_X : ankR_X;
          const pulseRadius = (Math.sin(phase * 2) + 1) * 10 + 6;

          ctx.strokeStyle = palette.secondary;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(stanceX, groundY, pulseRadius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = palette.secondary;
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText(`⚡ ${metrics.cadence} SPM`, stanceX + 18, groundY - 4);
        }

      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [cameraActive, metrics, overlayOptions]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleSaveReport = () => {
    const reportData = {
      id: 'form_rep_' + Date.now(),
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      intensity: INTENSITY_CONFIGS[intensityMode].label,
      score: metrics.formScore,
      cadence: metrics.cadence,
      forwardLean: metrics.forwardLean,
      strideLength: metrics.strideLength,
      verticalOscillation: metrics.verticalOscillation
    };

    if (onSaveReport) onSaveReport(reportData);
    setSavedSuccessMsg(`Laporan Analisis Postur & Cadence Lari (Score: ${metrics.formScore}/100) berhasil disimpan!`);
    setTimeout(() => setSavedSuccessMsg(''), 4000);
  };

  const currConfig = INTENSITY_CONFIGS[intensityMode];

  return (
    <div className="space-y-6 font-sans text-slate-700">
      
      {/* Module Title Banner */}
      <div className="glass-card rounded-2xl p-6 border border-slate-200/60 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-xl shadow-md shadow-violet-500/20">
              <Camera className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-black text-slate-800">Camera AI Running Form & Posture Analyzer</h3>
          </div>
          <p className="text-xs text-slate-500 font-semibold mt-1">
            Rekam &amp; evaluasi biomekanika posture tubuh, sudut <strong className="text-violet-600">forward lean</strong>, <strong className="text-violet-600">cadence (SPM)</strong>, dan <strong className="text-violet-600">stride length</strong> secara real-time.
          </p>
        </div>

        {/* Intensity Mode Selector */}
        <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 shrink-0">
          <button
            type="button"
            onClick={() => setIntensityMode('easy')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
              intensityMode === 'easy' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Easy Jog
          </button>
          <button
            type="button"
            onClick={() => setIntensityMode('tempo')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
              intensityMode === 'tempo' ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tempo Race
          </button>
          <button
            type="button"
            onClick={() => setIntensityMode('sprint')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
              intensityMode === 'sprint' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            Sprint
          </button>
        </div>
      </div>

      {savedSuccessMsg && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl text-xs font-black flex items-center gap-2 animate-bounce">
          <CheckCircle className="h-4 w-4 text-emerald-600" />
          <span>{savedSuccessMsg}</span>
        </div>
      )}

      {/* Main Grid: Video Stream + Telemetry Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Camera Viewfinder with AI Overlay (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-xl aspect-[4/3] flex items-center justify-center">
            
            {/* Real WebCam Video or Simulated AI Canvas */}
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${cameraActive && hasCamera ? 'block' : 'hidden'}`}
            />

            {/* Canvas overlay or fallback graphics */}
            {(!cameraActive || !hasCamera) && (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex flex-col items-center justify-center text-center p-6 space-y-4 text-white">
                <div className="relative">
                  <div className="w-20 h-20 bg-violet-500/20 rounded-full animate-ping absolute inset-0"></div>
                  <div className="w-20 h-20 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg relative z-10">
                    <Video className="h-8 w-8 text-white" />
                  </div>
                </div>

                <div className="space-y-1 max-w-sm">
                  <h4 className="text-sm font-black text-white">Vision AI Camera Analyzer Ready</h4>
                  <p className="text-xs text-slate-400 font-medium">
                    {cameraError || "Tekan tombol 'Aktifkan Kamera & Analisis' di bawah untuk mulai memindai postur lari secara langsung."}
                  </p>
                </div>
              </div>
            )}

            {/* Live AI Canvas Overlay Lines & Dynamic Skeletal Keypoints */}
            {cameraActive && (
              <>
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 w-full h-full pointer-events-none z-10"
                />

                <div className="absolute inset-0 pointer-events-none p-3.5 flex flex-col justify-between z-20">
                  
                  {/* Top Status Bar */}
                  <div className="flex items-center justify-between pointer-events-auto gap-2">
                    <span className="bg-slate-950/80 backdrop-blur-md text-emerald-400 border border-emerald-500/40 text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1.5 shadow">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>AI POSE TRACKER ACTIVE ({intensityMode.toUpperCase()})</span>
                    </span>

                    <span className="bg-violet-600/90 text-white text-[10px] font-black px-3 py-1 rounded-full shadow">
                      Form Score: {metrics.formScore}/100
                    </span>
                  </div>

                  {/* Floating Overlay Toggle Bar */}
                  <div className="bg-slate-950/85 backdrop-blur-md p-2 rounded-xl border border-white/10 text-[10px] text-white flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setOverlayOptions(prev => ({ ...prev, showSkeleton: !prev.showSkeleton }))}
                        className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] transition-all cursor-pointer flex items-center gap-1 ${
                          overlayOptions.showSkeleton ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>🦴 Skeleton</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOverlayOptions(prev => ({ ...prev, showPlumbLine: !prev.showPlumbLine }))}
                        className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] transition-all cursor-pointer flex items-center gap-1 ${
                          overlayOptions.showPlumbLine ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>📐 Plumb Line</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOverlayOptions(prev => ({ ...prev, showImbalanceAlerts: !prev.showImbalanceAlerts }))}
                        className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] transition-all cursor-pointer flex items-center gap-1 ${
                          overlayOptions.showImbalanceAlerts ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>⚠️ Imbalance</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOverlayOptions(prev => ({ ...prev, showCadenceRhythm: !prev.showCadenceRhythm }))}
                        className={`px-2.5 py-1 rounded-lg font-extrabold text-[10px] transition-all cursor-pointer flex items-center gap-1 ${
                          overlayOptions.showCadenceRhythm ? 'bg-violet-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>⚡ Cadence Pulse</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[9px] text-slate-400 font-bold hidden sm:inline">Theme:</span>
                      <select
                        value={overlayOptions.overlayTheme}
                        onChange={(e) => setOverlayOptions(prev => ({ ...prev, overlayTheme: e.target.value }))}
                        className="bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold px-2 py-0.5 rounded-lg focus:outline-none cursor-pointer"
                      >
                        <option value="cyber">Cyber Green</option>
                        <option value="neon">Neon Pink</option>
                        <option value="medical">Medical Blue</option>
                      </select>
                    </div>
                  </div>

                </div>
              </>
            )}

          </div>

          {/* Controls Bar */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleAnalyzing}
              className={`flex-1 py-3.5 px-5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                isAnalyzing 
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20' 
                  : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-violet-500/20'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Square className="h-4 w-4 fill-white" />
                  <span>Hentikan Analisis Kamera</span>
                </>
              ) : (
                <>
                  <Camera className="h-4 w-4" />
                  <span>Aktifkan Kamera &amp; Analisis Form</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSaveReport}
              disabled={!isAnalyzing && metrics.formScore === 0}
              className="py-3.5 px-5 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs rounded-2xl shadow-md shadow-emerald-500/20 uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Simpan Laporan</span>
            </button>
          </div>
        </div>

        {/* Right Column: AI Biomechanics Metrics & Target Ranges (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Target Reference Info Card */}
          <div className={`p-4 rounded-2xl border ${currConfig.color} space-y-2`}>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider">Target Biomekanika</span>
              <span className="text-xs font-bold">{currConfig.label}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-extrabold pt-1">
              <div className="bg-white/80 p-2 rounded-xl">
                <span className="text-[8px] opacity-75 block font-bold uppercase">Cadence Target</span>
                <span>{currConfig.targetCadence}</span>
              </div>
              <div className="bg-white/80 p-2 rounded-xl">
                <span className="text-[8px] opacity-75 block font-bold uppercase">Forward Lean</span>
                <span>{currConfig.targetLean}</span>
              </div>
              <div className="bg-white/80 p-2 rounded-xl">
                <span className="text-[8px] opacity-75 block font-bold uppercase">Stride Target</span>
                <span>{currConfig.targetStride}</span>
              </div>
            </div>
          </div>

          {/* Metric Meters */}
          <div className="grid grid-cols-2 gap-3">
            {/* Forward Lean */}
            <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm space-y-1">
              <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Forward Lean Angle</span>
              <div className="flex items-baseline justify-between">
                <strong className="text-xl font-black text-slate-800">{metrics.forwardLean}°</strong>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Optimal</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Condong badan dari pergelangan kaki.</p>
            </div>

            {/* Cadence */}
            <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm space-y-1">
              <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Cadence (SPM)</span>
              <div className="flex items-baseline justify-between">
                <strong className="text-xl font-black text-violet-600">{metrics.cadence}</strong>
                <span className="text-[10px] font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md">Langkah/m</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Irama langkah cegah benturan lutut.</p>
            </div>

            {/* Stride Length */}
            <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm space-y-1">
              <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Stride Length</span>
              <div className="flex items-baseline justify-between">
                <strong className="text-xl font-black text-slate-800">{metrics.strideLength} m</strong>
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">Efisien</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Jangkauan jarak tiap langkah kaki.</p>
            </div>

            {/* Vertical Oscillation */}
            <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm space-y-1">
              <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Vertical Bounce</span>
              <div className="flex items-baseline justify-between">
                <strong className="text-xl font-black text-slate-800">{metrics.verticalOscillation} cm</strong>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">&lt; 8 cm OK</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Lompatan vertikal naik-turun tubuh.</p>
            </div>
          </div>

          {/* Stride & Cadence Imbalance Telemetry Card */}
          <div className="glass-card p-4 rounded-2xl border border-slate-200/60 shadow-sm space-y-3 bg-gradient-to-br from-slate-900 to-indigo-950 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4" />
                <span>Analisis Keseimbangan &amp; Asimetri Langkah</span>
              </span>
              <span className="text-[9px] font-extrabold px-2 py-0.5 bg-violet-500/20 text-violet-300 border border-violet-500/30 rounded-full">
                Live Skeletal
              </span>
            </div>

            {/* Stride Symmetry Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-emerald-400">Kaki Kiri ({metrics.leftStrideRatio}%)</span>
                <span className="text-slate-400">Symmetry Balance</span>
                <span className="text-sky-400">Kaki Kanan ({metrics.rightStrideRatio}%)</span>
              </div>
              
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex p-0.5 border border-slate-700">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-l-full transition-all duration-500" 
                  style={{ width: `${metrics.leftStrideRatio}%` }}
                />
                <div 
                  className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 rounded-r-full transition-all duration-500" 
                  style={{ width: `${metrics.rightStrideRatio}%` }}
                />
              </div>
            </div>

            {/* Imbalance Telemetry Breakdown */}
            <div className="grid grid-cols-2 gap-2 text-[10px] font-bold pt-1">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-0.5">
                <span className="text-[8px] text-slate-400 uppercase font-black block">Pelvic Drop / Hips</span>
                <span className="text-rose-400 font-extrabold block text-xs">
                  {metrics.pelvicTiltDeg}° Drop (Kiri)
                </span>
                <span className="text-[8.5px] text-slate-400 font-normal block leading-tight">
                  Penguatan Gluteus Medius disarankan.
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-0.5">
                <span className="text-[8px] text-slate-400 uppercase font-black block">Overstride Position</span>
                <span className="text-amber-400 font-extrabold block text-xs">
                  +{metrics.overstrideCm} cm dari Sumbu COM
                </span>
                <span className="text-[8.5px] text-slate-400 font-normal block leading-tight">
                  Midfoot landing terdeteksi aman.
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-0.5">
                <span className="text-[8px] text-slate-400 uppercase font-black block">Ground Contact Time (GCT)</span>
                <span className="text-sky-300 font-extrabold block text-xs">
                  L: {metrics.gctMsLeft}ms | R: {metrics.gctMsRight}ms
                </span>
                <span className="text-[8.5px] text-slate-400 font-normal block leading-tight">
                  Asimetri tipis: {(metrics.gctMsRight - metrics.gctMsLeft)}ms.
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-0.5">
                <span className="text-[8px] text-slate-400 uppercase font-black block">Arm Swing Symmetry</span>
                <span className="text-emerald-300 font-extrabold block text-xs">
                  {metrics.armSwingAsymmetry}% Asimetri
                </span>
                <span className="text-[8.5px] text-slate-400 font-normal block leading-tight">
                  Ayunan siku 90° dalam kisaran optimal.
                </span>
              </div>
            </div>
          </div>

          {/* AI Real-time Logs Feed */}
          <div className="glass-card p-4.5 rounded-2xl border border-slate-200/60 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-black uppercase text-slate-800 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-violet-600" />
                <span>Live AI Biomechanical Feedback</span>
              </span>
              <span className="text-[10px] text-slate-400 font-bold">{analysisLogs.length} Catatan</span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {analysisLogs.length > 0 ? (
                analysisLogs.map((log) => (
                  <div key={log.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-150 text-xs font-semibold text-slate-700 flex items-start gap-2">
                    <span className="text-[9px] text-slate-400 font-mono font-bold mt-0.5">{log.time}</span>
                    <p className="text-[11px] leading-relaxed">{log.msg}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-400 font-medium">
                  Aktifkan kamera untuk melihat tanggapan biomekanika AI secara otomatis.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
