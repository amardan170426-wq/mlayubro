import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  Settings, 
  EyeOff, 
  Navigation, 
  Footprints, 
  Radio, 
  Crosshair, 
  Play, 
  Pause, 
  Square, 
  Volume2, 
  AlertCircle,
  Download,
  Upload,
  Save,
  RotateCcw,
  FileCode,
  Check,
  Layers,
  MapPin,
  FastForward,
  Share2,
  Sparkles,
  Trash2,
  Plus,
  FolderKanban,
  Edit3,
  X,
  Trophy,
  Flame,
  Award,
  ShieldCheck
} from 'lucide-react';
import LeafletMap from './LeafletMap';
import PreRunWarmupModule from './PreRunWarmupModule';
import RouteThumbnail from './RouteThumbnail';
import CommunityShareCardModal from './CommunityShareCardModal';
import { classifyRoute } from '../utils/routeClassifier';

// Initial sample seed GeoJSON routes for instant out-of-the-box replayability
const DEFAULT_GEOJSON_ROUTES = [
  {
    type: "FeatureCollection",
    generator: "PacePilot GPS Engine",
    features: [
      {
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: [
            [110.3695, -7.7956, 110],
            [110.3705, -7.7960, 112],
            [110.3715, -7.7970, 115],
            [110.3725, -7.7985, 118],
            [110.3735, -7.8000, 120],
            [110.3720, -7.8010, 119],
            [110.3700, -7.8000, 115],
            [110.3690, -7.7980, 112],
            [110.3695, -7.7956, 110]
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
          creator: 'PacePilot Master Engine'
        }
      }
    ]
  },
  {
    type: "FeatureCollection",
    generator: "PacePilot GPS Engine",
    features: [
      {
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: [
            [110.3760, -7.7700, 140],
            [110.3775, -7.7720, 142],
            [110.3790, -7.7740, 145],
            [110.3810, -7.7755, 148],
            [110.3800, -7.7770, 146],
            [110.3780, -7.7760, 143],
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
          creator: 'PacePilot Master Engine'
        }
      }
    ]
  }
];

export default function LiveRunModal({ 
  isOpen, 
  onClose, 
  onFinishRun, 
  userLevel = 'intermediate',
  triggerNotification 
}) {
  // Main Module Sub-Mode: 'live' (Active Tracking) vs 'replay' (Replay Saved GeoJSON)
  const [activeSubMode, setActiveSubMode] = useState('live');

  // Live Tracking state
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [points, setPoints] = useState([]);
  const [useRealGPS, setUseRealGPS] = useState(true);
  const [gpsError, setGpsError] = useState(null);

  // Finish Celebration & Community Share Card States
  const [showFinishCelebration, setShowFinishCelebration] = useState(false);
  const [completedRun, setCompletedRun] = useState(null);
  const [showShareCardModal, setShowShareCardModal] = useState(false);

  // GPS Precision Calibration state
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibrationResult, setCalibrationResult] = useState(null);

  // Persistent Saved GeoJSON Routes state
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
    return DEFAULT_GEOJSON_ROUTES;
  });

  // Replay Route state
  const [selectedReplayRouteId, setSelectedReplayRouteId] = useState(() => {
    return savedGeoJsonRoutes[0]?.features[0]?.properties?.id || 'route_sample_malioboro';
  });
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);
  const [replaySpeed, setReplaySpeed] = useState(2); // 1x, 2x, 5x, 10x
  const [showRouteManagerModal, setShowRouteManagerModal] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState(null);
  const [editingRouteName, setEditingRouteName] = useState('');
  const fileInputRef = useRef(null);

  const handleSaveRenameRoute = (routeId) => {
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
    if (triggerNotification) {
      triggerNotification(`✏️ Nama rute berhasil diperbarui menjadi "${newName}"`);
    }
  };

  // Sync persistent saved GeoJSON routes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('geojson_saved_routes', JSON.stringify(savedGeoJsonRoutes));
    } catch (e) {
      console.warn("LocalStorage save error:", e);
    }
  }, [savedGeoJsonRoutes]);

  // Calibrate Location Precision Handler
  const handleCalibrateLocation = () => {
    setIsCalibrating(true);
    setGpsError(null);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const accuracy = Math.round(pos.coords.accuracy || 8);
          const calibratedPt = { lat, lon, ele: pos.coords.altitude || 110, time: new Date() };

          setPoints([calibratedPt]);
          setCalibrationResult({
            calibrated: true,
            accuracy,
            lat: lat.toFixed(5),
            lon: lon.toFixed(5),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          });
          setIsCalibrating(false);

          if (triggerNotification) {
            triggerNotification(`🎯 Lokasi GPS Berhasil Dipresisikan! Akurasi ~${accuracy}m`);
          }
        },
        (err) => {
          console.warn("GPS Calibration Error:", err.message);
          setGpsError("Gagal mengunci GPS presisi - Menggunakan lokasi standar");
          setCalibrationResult({
            calibrated: true,
            accuracy: 15,
            lat: defaultCenter.lat.toFixed(5),
            lon: defaultCenter.lon.toFixed(5),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
          setIsCalibrating(false);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    } else {
      setGpsError("Browser tidak mendukung geolokasi GPS");
      setIsCalibrating(false);
    }
  };

  const startTimeRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const watchIdRef = useRef(null);

  // Default initial point (Yogyakarta or user's position)
  const defaultCenter = { lat: -7.7956, lon: 110.3695 };

  // Calculate distance between two lat/lon points in km (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // GeoJSON Generator Function
  const createGeoJSONData = (ptsArray, meta = {}) => {
    const coords = ptsArray.length > 0 
      ? ptsArray.map(p => [p.lon, p.lat, p.ele || 110])
      : [
          [110.3695, -7.7956, 110],
          [110.3705, -7.7960, 112],
          [110.3715, -7.7970, 115]
        ];

    return {
      type: "FeatureCollection",
      generator: "PacePilot GeoJSON Engine v2.0",
      features: [
        {
          type: "Feature",
          geometry: {
            type: "LineString",
            coordinates: coords
          },
          properties: {
            id: meta.id || 'route_geojson_' + Date.now(),
            name: meta.name || `Rute GPS Outdoor (${new Date().toLocaleDateString('id-ID')})`,
            date: meta.date || new Date().toISOString(),
            distanceKm: meta.distanceKm !== undefined ? meta.distanceKm : parseFloat(distanceKm.toFixed(2)),
            durationSec: meta.durationSec !== undefined ? meta.durationSec : elapsedSec,
            avgPace: meta.avgPace || paceFormatted,
            elevationGain: meta.elevationGain || Math.round((meta.distanceKm || distanceKm) * 8),
            pointCount: coords.length,
            creator: 'PacePilot GPS Live Tracker'
          }
        }
      ]
    };
  };

  // Browser Download Helper for GeoJSON File
  const triggerGeoJSONDownload = (geoJsonObject, customFilename) => {
    const nameStr = geoJsonObject?.features?.[0]?.properties?.name || "Rute_PacePilot";
    const filename = customFilename || `${nameStr.replace(/[^a-zA-Z0-9_-]/g, '_')}.geojson`;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(geoJsonObject, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export current live tracking route into persistent GeoJSON
  const handleExportLiveGeoJSON = () => {
    const meta = {
      id: 'route_exported_' + Date.now(),
      name: `Rute Live Lari GPS (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      date: new Date().toISOString(),
      distanceKm: parseFloat(distanceKm.toFixed(2)),
      durationSec: elapsedSec,
      avgPace: paceFormatted,
      elevationGain: Math.round(distanceKm * 8)
    };

    const geoJsonData = createGeoJSONData(points, meta);

    // Save to persistent localStorage array
    const updatedRoutes = [geoJsonData, ...savedGeoJsonRoutes];
    setSavedGeoJsonRoutes(updatedRoutes);

    // Trigger file download
    triggerGeoJSONDownload(geoJsonData);

    if (triggerNotification) {
      triggerNotification(`📥 Rute GeoJSON Berhasil Diexport & Disimpan secara Persisten!`);
    }
  };

  // Import custom .geojson, .gpx, or .tcx file from user computer
  const handleImportGeoJSONFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();
    const reader = new FileReader();

    reader.onload = (event) => {
      const content = event.target.result;
      try {
        let featureObj = null;

        if (fileName.endsWith('.gpx') || content.includes('<gpx')) {
          // Parse GPX XML format
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(content, 'text/xml');
          const trkpts = Array.from(xmlDoc.querySelectorAll('trkpt, wpt'));
          const coords = trkpts.map((pt) => {
            const lat = parseFloat(pt.getAttribute('lat'));
            const lon = parseFloat(pt.getAttribute('lon'));
            const eleNode = pt.querySelector('ele');
            const ele = eleNode ? parseFloat(eleNode.textContent) : 110;
            return [lon, lat, ele];
          }).filter(c => !isNaN(c[0]) && !isNaN(c[1]));

          if (coords.length > 0) {
            let distKm = 0;
            for (let i = 1; i < coords.length; i++) {
              distKm += calculateDistance(coords[i-1][1], coords[i-1][0], coords[i][1], coords[i][0]);
            }

            featureObj = {
              type: "FeatureCollection",
              generator: "PacePilot GPX Engine",
              features: [
                {
                  type: "Feature",
                  geometry: { type: "LineString", coordinates: coords },
                  properties: {
                    id: 'gpx_route_' + Date.now(),
                    name: `🏃 Import GPX: ${file.name.replace(/\.[^/.]+$/, "")} (${distKm.toFixed(1)} km)`,
                    date: new Date().toISOString(),
                    distanceKm: parseFloat(distKm.toFixed(2)),
                    durationSec: Math.round(distKm * 300),
                    avgPace: '5:00',
                    elevationGain: Math.round(distKm * 10),
                    pointCount: coords.length,
                    creator: 'Garmin/Strava GPX Importer'
                  }
                }
              ]
            };
          }
        } else if (fileName.endsWith('.tcx') || content.includes('<TrainingCenterDatabase')) {
          // Parse TCX XML format
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(content, 'text/xml');
          const trackpts = Array.from(xmlDoc.querySelectorAll('Trackpoint'));
          const coords = [];
          trackpts.forEach((pt) => {
            const latNode = pt.querySelector('LatitudeDegrees');
            const lonNode = pt.querySelector('LongitudeDegrees');
            const eleNode = pt.querySelector('AltitudeMeters');
            if (latNode && lonNode) {
              const lat = parseFloat(latNode.textContent);
              const lon = parseFloat(lonNode.textContent);
              const ele = eleNode ? parseFloat(eleNode.textContent) : 110;
              if (!isNaN(lat) && !isNaN(lon)) {
                coords.push([lon, lat, ele]);
              }
            }
          });

          if (coords.length > 0) {
            let distKm = 0;
            for (let i = 1; i < coords.length; i++) {
              distKm += calculateDistance(coords[i-1][1], coords[i-1][0], coords[i][1], coords[i][0]);
            }

            featureObj = {
              type: "FeatureCollection",
              generator: "PacePilot TCX Engine",
              features: [
                {
                  type: "Feature",
                  geometry: { type: "LineString", coordinates: coords },
                  properties: {
                    id: 'tcx_route_' + Date.now(),
                    name: `🚴 Import TCX: ${file.name.replace(/\.[^/.]+$/, "")} (${distKm.toFixed(1)} km)`,
                    date: new Date().toISOString(),
                    distanceKm: parseFloat(distKm.toFixed(2)),
                    durationSec: Math.round(distKm * 300),
                    avgPace: '5:00',
                    elevationGain: Math.round(distKm * 10),
                    pointCount: coords.length,
                    creator: 'Garmin TCX Importer'
                  }
                }
              ]
            };
          }
        } else {
          // Parse Standard GeoJSON / JSON
          const parsed = JSON.parse(content);
          if (parsed && (parsed.type === 'FeatureCollection' || parsed.type === 'Feature')) {
            featureObj = parsed.type === 'Feature' 
              ? { type: 'FeatureCollection', features: [parsed] } 
              : parsed;

            if (!featureObj.features[0].properties) featureObj.features[0].properties = {};
            if (!featureObj.features[0].properties.id) {
              featureObj.features[0].properties.id = 'imported_route_' + Date.now();
            }
            if (!featureObj.features[0].properties.name) {
              featureObj.features[0].properties.name = `🏃 Import GeoJSON: ${file.name.replace(/\.[^/.]+$/, "")}`;
            }
          }
        }

        if (featureObj && featureObj.features && featureObj.features.length > 0) {
          const routeId = featureObj.features[0].properties.id;
          const updated = [featureObj, ...savedGeoJsonRoutes];

          setSavedGeoJsonRoutes(updated);
          setSelectedReplayRouteId(routeId);
          setReplayIndex(0);

          if (triggerNotification) {
            triggerNotification(`📥 File "${file.name}" (Format ${fileName.split('.').pop().toUpperCase()}) Berhasil Diimport!`);
          }
        } else {
          alert("Format file tidak dapat dikenali. Pastikan file berupa .geojson, .gpx, atau .tcx valid.");
        }
      } catch (err) {
        console.error("Import error:", err);
        alert("Gagal membaca file rute. Pastikan format file tidak rusak.");
      }
    };
    reader.readAsText(file);
    e.target.value = null; // reset input
  };

  // Delete a saved route
  const handleDeleteRoute = (routeIdToDelete) => {
    if (savedGeoJsonRoutes.length <= 1) {
      if (triggerNotification) {
        triggerNotification("⚠️ Minimal harus ada 1 rute lari tersimpan.");
      } else {
        alert("Minimal harus ada 1 rute tersimpan.");
      }
      return;
    }

    const routeObj = savedGeoJsonRoutes.find(r => r.features?.[0]?.properties?.id === routeIdToDelete);
    const routeName = routeObj?.features?.[0]?.properties?.name || "Rute";

    if (window.confirm(`Hapus rute "${routeName}" dari daftar tersimpan?`)) {
      const updated = savedGeoJsonRoutes.filter(r => r.features?.[0]?.properties?.id !== routeIdToDelete);
      setSavedGeoJsonRoutes(updated);

      // If deleted route was currently selected, select another route
      if (selectedReplayRouteId === routeIdToDelete && updated.length > 0) {
        setSelectedReplayRouteId(updated[0].features[0].properties.id);
        setReplayIndex(0);
        setIsReplaying(false);
      }

      if (triggerNotification) {
        triggerNotification(`🗑️ Rute "${routeName}" berhasil dihapus.`);
      }
    }
  };

  // Add a new custom/preset generated loop route
  const handleAddPresetRoute = () => {
    const customName = prompt("Masukkan nama rute lari baru:", `🏃 Rute Baru: Jogja Marathon Loop (${(Math.random() * 4 + 3).toFixed(1)} km)`);
    if (!customName || !customName.trim()) return;

    // Generate realistic clean loop points around Jogja
    const centerLat = -7.7828 + (Math.random() - 0.5) * 0.02;
    const centerLon = 110.3671 + (Math.random() - 0.5) * 0.02;
    const numPoints = 8 + Math.floor(Math.random() * 5);
    const radius = 0.01 + Math.random() * 0.012;

    const coords = [];
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * 2 * Math.PI;
      const lat = centerLat + Math.sin(angle) * radius * 0.8;
      const lon = centerLon + Math.cos(angle) * radius;
      const ele = Math.round(110 + Math.sin(angle) * 12);
      coords.push([lon, lat, ele]);
    }
    // Close loop
    coords.push([...coords[0]]);

    let distKm = 0;
    for (let i = 1; i < coords.length; i++) {
      distKm += calculateDistance(coords[i-1][1], coords[i-1][0], coords[i][1], coords[i][0]);
    }

    const newRouteId = 'preset_route_' + Date.now();
    const newGeoJson = {
      type: "FeatureCollection",
      generator: "PacePilot Route Creator",
      features: [
        {
          type: "Feature",
          geometry: { type: "LineString", coordinates: coords },
          properties: {
            id: newRouteId,
            name: customName.trim(),
            date: new Date().toISOString(),
            distanceKm: parseFloat(distKm.toFixed(2)),
            durationSec: Math.round(distKm * 310),
            avgPace: '5:10',
            elevationGain: Math.round(distKm * 8),
            pointCount: coords.length,
            creator: 'PacePilot Custom Route Engine'
          }
        }
      ]
    };

    const updated = [newGeoJson, ...savedGeoJsonRoutes];
    setSavedGeoJsonRoutes(updated);
    setSelectedReplayRouteId(newRouteId);
    setReplayIndex(0);
    setIsReplaying(false);

    if (triggerNotification) {
      triggerNotification(`✨ Rute baru "${customName.trim()}" (${distKm.toFixed(2)} km) berhasil ditambahkan!`);
    }
  };

  // Start or Resume Run
  const handleStartResume = () => {
    if (!isRunning && !isPaused) {
      setElapsedSec(0);
      setDistanceKm(0);
      setPoints([]);
      startTimeRef.current = Date.now();
    } else if (isPaused) {
      startTimeRef.current = Date.now() - (elapsedSec * 1000);
    }

    setIsRunning(true);
    setIsPaused(false);
    if (triggerNotification) {
      triggerNotification("Sesi Live Lari Dimulai! GPS merekam rute Anda.");
    }
  };

  // Pause Run
  const handlePause = () => {
    setIsRunning(false);
    setIsPaused(true);
  };

  // Finish Run & Save Activity + GeoJSON
  const handleFinish = () => {
    setIsRunning(false);
    setIsPaused(false);

    if (elapsedSec < 3 && distanceKm === 0) {
      onClose();
      return;
    }

    const paceMin = distanceKm > 0 ? (elapsedSec / 60) / distanceKm : 0;
    const pMin = Math.floor(paceMin);
    const pSec = Math.floor((paceMin - pMin) * 60);
    const avgPaceStr = distanceKm > 0 ? `${pMin}:${pSec < 10 ? '0' : ''}${pSec}` : "0:00";

    const meta = {
      id: 'activity_live_' + Date.now(),
      name: `Sesi Lari Outdoor GPS (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      date: new Date().toISOString().split('T')[0],
      distanceKm: parseFloat(distanceKm.toFixed(2)),
      durationSec: elapsedSec,
      avgPace: avgPaceStr,
      elevationGain: Math.round(distanceKm * 8)
    };

    const finalGeoJson = createGeoJSONData(points, meta);

    // Save GeoJSON into persistent storage automatically upon finish
    const updatedSaved = [finalGeoJson, ...savedGeoJsonRoutes];
    setSavedGeoJsonRoutes(updatedSaved);

    const newActivity = {
      id: meta.id,
      name: meta.name,
      date: meta.date,
      distance: meta.distanceKm,
      duration: elapsedSec,
      avgPace: avgPaceStr,
      avgHr: 148,
      maxHr: 168,
      calories: Math.round(distanceKm * 65),
      elevationGain: meta.elevationGain,
      vo2Max: userLevel === 'pro' ? 57 : (userLevel === 'intermediate' ? 49 : 42),
      points: points.length > 0 ? points : [
        { lat: -7.7956, lon: 110.3695, ele: 110 },
        { lat: -7.7960, lon: 110.3705, ele: 112 },
        { lat: -7.7970, lon: 110.3715, ele: 115 }
      ],
      geoJson: finalGeoJson
    };

    if (onFinishRun) {
      onFinishRun(newActivity);
    }

    setCompletedRun(newActivity);
    setShowFinishCelebration(true);

    // Trigger multi-cannon celebratory confetti!
    try {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.55 },
        colors: ['#ff5722', '#f59e0b', '#10b981', '#8b5cf6', '#3b82f6']
      });
      setTimeout(() => {
        confetti({
          particleCount: 70,
          angle: 60,
          spread: 60,
          origin: { x: 0 },
          colors: ['#ff5722', '#f59e0b', '#ffffff']
        });
        confetti({
          particleCount: 70,
          angle: 120,
          spread: 60,
          origin: { x: 1 },
          colors: ['#10b981', '#8b5cf6', '#ffffff']
        });
      }, 300);
    } catch (e) {
      console.warn("Confetti error:", e);
    }

    // TTS Voice Celebration Cheer
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const speech = new SpeechSynthesisUtterance(`Selamat! Sesi lari outdoor Anda sejauh ${newActivity.distance} kilometer berhasil Anda selesaikan!`);
        speech.lang = 'id-ID';
        speech.rate = 1.05;
        window.speechSynthesis.speak(speech);
      } catch (err) {
        console.warn("Speech synthesis error:", err);
      }
    }

    if (triggerNotification) {
      triggerNotification(`🎉 FINISH! Sesi lari ${newActivity.distance} km berhasil diselesaikan!`);
    }
  };

  // VisibilityChange listener (keeps time accurate when screen is turned off/backgrounded)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && isRunning && startTimeRef.current) {
        const exactElapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        setElapsedSec(exactElapsed);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isRunning]);

  // Timer Interval for Live Tracking
  useEffect(() => {
    if (isRunning) {
      timerIntervalRef.current = setInterval(() => {
        if (startTimeRef.current) {
          const secs = Math.floor((Date.now() - startTimeRef.current) / 1000);
          setElapsedSec(secs);
        }
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRunning]);

  // Real GPS or Simulated GPS tracking
  useEffect(() => {
    if (!isRunning) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (useRealGPS && navigator.geolocation) {
      setGpsError(null);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const newPt = { lat, lon, ele: pos.coords.altitude || 100, time: new Date() };

          setPoints((prev) => {
            if (prev.length > 0) {
              const last = prev[prev.length - 1];
              const distStep = calculateDistance(last.lat, last.lon, lat, lon);
              if (distStep > 0.002) {
                setDistanceKm((d) => d + distStep);
                return [...prev, newPt];
              }
              return prev;
            } else {
              return [newPt];
            }
          });
        },
        (err) => {
          console.warn("GPS error:", err.message);
          setGpsError("GPS Sinyal Lemah - Mengalihkan ke Simulasi GPS Lari");
          setUseRealGPS(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 1000 }
      );
    } else {
      // Simulation mode for testing / desktop
      const simInterval = setInterval(() => {
        setPoints((prev) => {
          const last = prev.length > 0 ? prev[prev.length - 1] : defaultCenter;
          const dLat = (Math.random() * 0.00015) - 0.00005;
          const dLon = (Math.random() * 0.00020);
          const nextLat = last.lat + dLat;
          const nextLon = last.lon + dLon;
          const nextPt = { lat: nextLat, lon: nextLon, ele: 110 };

          const stepKm = calculateDistance(last.lat, last.lon, nextLat, nextLon);
          setDistanceKm((d) => d + stepKm);

          return [...prev, nextPt];
        });
      }, 1000);

      return () => clearInterval(simInterval);
    }

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isRunning, useRealGPS]);

  // Replay Animation Engine
  const selectedReplayRouteObj = savedGeoJsonRoutes.find(
    r => r.features[0].properties.id === selectedReplayRouteId
  ) || savedGeoJsonRoutes[0];

  const replayCoords = selectedReplayRouteObj?.features?.[0]?.geometry?.coordinates || [];
  const replayPoints = replayCoords.map(([lon, lat, ele]) => ({ lat, lon, ele: ele || 110 }));
  const replayProps = selectedReplayRouteObj?.features?.[0]?.properties || {};

  useEffect(() => {
    let interval;
    if (isReplaying && replayPoints.length > 0) {
      interval = setInterval(() => {
        setReplayIndex((prev) => {
          if (prev >= replayPoints.length - 1) {
            setIsReplaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 600 / replaySpeed);
    }
    return () => clearInterval(interval);
  }, [isReplaying, replayPoints.length, replaySpeed]);

  if (!isOpen) return null;

  // Format HH:MM:SS or MM:SS
  const formatTime = (secs) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (hrs > 0) {
      return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${s < 10 ? '0' : ''}${s}`;
    }
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  // Average pace
  const paceVal = distanceKm > 0 ? (elapsedSec / 60) / distanceKm : 0;
  const pM = Math.floor(paceVal);
  const pS = Math.floor((paceVal - pM) * 60);
  const paceFormatted = distanceKm > 0 ? `${pM}:${pS < 10 ? '0' : ''}${pS}` : "0:00";

  const currentPt = points.length > 0 ? points[points.length - 1] : defaultCenter;

  // Replay Points state for map display
  const replayVisiblePoints = replayPoints.slice(0, Math.max(1, replayIndex + 1));
  const replayCurrentPoint = replayPoints[replayIndex] || replayPoints[0] || defaultCenter;

  // Calculate distance completed in replay up to replayIndex
  let replayDistanceKm = 0;
  for (let i = 1; i <= replayIndex && i < replayPoints.length; i++) {
    replayDistanceKm += calculateDistance(
      replayPoints[i - 1].lat,
      replayPoints[i - 1].lon,
      replayPoints[i].lat,
      replayPoints[i].lon
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
      
      {/* Smartphone frame container */}
      <div className="w-full max-w-md landscape:max-w-4xl sm:landscape:max-w-5xl bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col font-sans border border-slate-200 h-[94vh] landscape:h-[90vh] max-h-[820px] transition-all">
        
        {/* Top Header Bar (#ff5722 Orange) */}
        <div className="bg-[#ff5722] text-white px-3 sm:px-4 py-3 flex items-center justify-between font-bold text-xs shrink-0 shadow-sm gap-1">
          <button type="button" className="text-white/90 hover:text-white flex items-center gap-1 shrink-0">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Settings</span>
          </button>
          
          <div className="flex items-center gap-1 bg-black/20 p-1 rounded-full text-[10px] overflow-x-auto max-w-[220px] sm:max-w-none no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setIsReplaying(false);
                setActiveSubMode('live');
              }}
              className={`px-2.5 py-1 rounded-full font-black transition-all cursor-pointer whitespace-nowrap ${
                activeSubMode === 'live' ? 'bg-white text-[#ff5722] shadow' : 'text-white/90 hover:text-white'
              }`}
            >
              📡 Live
            </button>
            <button
              type="button"
              onClick={() => {
                if (isRunning) setIsRunning(false);
                setActiveSubMode('warmup');
              }}
              className={`px-2.5 py-1 rounded-full font-black transition-all cursor-pointer whitespace-nowrap ${
                activeSubMode === 'warmup' ? 'bg-amber-400 text-slate-950 shadow' : 'text-white/90 hover:text-white'
              }`}
            >
              🔥 Warm-Up
            </button>
            <button
              type="button"
              onClick={() => {
                if (isRunning) setIsRunning(false);
                setActiveSubMode('replay');
              }}
              className={`px-2.5 py-1 rounded-full font-black transition-all cursor-pointer whitespace-nowrap ${
                activeSubMode === 'replay' ? 'bg-white text-[#ff5722] shadow' : 'text-white/90 hover:text-white'
              }`}
            >
              🗺️ Replay
            </button>
          </div>

          <button type="button" onClick={onClose} className="text-white/90 hover:text-white flex items-center gap-1 font-bold shrink-0">
            <EyeOff className="h-4 w-4" />
            <span className="hidden sm:inline">Tutup</span>
          </button>
        </div>

        {/* Hidden File Input for GeoJSON / GPX / TCX Upload */}
        <input 
          type="file" 
          ref={fileInputRef} 
          accept=".geojson,.json,.gpx,.tcx,.xml" 
          onChange={handleImportGeoJSONFile} 
          className="hidden" 
        />

        {/* Status Banner */}
        <div className={`text-center py-1.5 text-xs font-extrabold uppercase tracking-widest text-white shrink-0 flex items-center justify-center gap-2 ${
          activeSubMode === 'warmup'
            ? 'bg-amber-600'
            : (activeSubMode === 'replay'
                ? 'bg-indigo-600'
                : (isRunning ? 'bg-emerald-500' : (isPaused ? 'bg-amber-500' : 'bg-[#ff5722]')))
        }`}>
          {activeSubMode === 'warmup' ? (
            <span>🔥 MODAL PEMANASAN DINAMIS 5 MENIT SEBELUM LARI</span>
          ) : activeSubMode === 'replay' ? (
            <>
              <FileCode className="h-3.5 w-3.5" />
              <span>MODE REPLAY RUTE PERSISTEN (GEOJSON / GPX / TCX)</span>
            </>
          ) : (
            <span>{isRunning ? "● RECORDING LIVE" : (isPaused ? "PAUSED" : "STOPPED")}</span>
          )}
        </div>

        {/* Modal Main View Body */}
        {activeSubMode === 'warmup' ? (
          <div className="flex-1 overflow-y-auto p-3.5 bg-slate-100">
            <PreRunWarmupModule 
              userLevel={userLevel}
              onStartRun={() => {
                setActiveSubMode('live');
                setIsRunning(true);
              }}
            />
          </div>
        ) : (
          /* Responsive Layout: Staked vertically on portrait, side-by-side on landscape orientation */
          <div className="flex-1 flex flex-col landscape:flex-row overflow-hidden min-h-0">
            
            {/* Left Pane: Interactive Leaflet Map View */}
            <div className="relative flex-1 landscape:w-[55%] landscape:h-full bg-slate-100 min-h-[220px]">
              <LeafletMap 
                points={activeSubMode === 'live' ? points : replayVisiblePoints} 
                currentPoint={activeSubMode === 'live' ? currentPt : replayCurrentPoint} 
                isLive={activeSubMode === 'live' ? isRunning : isReplaying} 
                height="100%" 
                duration={activeSubMode === 'live' ? formatTime(elapsedSec) : (replayProps.durationSec ? `${Math.floor(replayProps.durationSec/60)}:${replayProps.durationSec%60<10?'0':''}${replayProps.durationSec%60}` : '28:45')}
                pace={activeSubMode === 'live' ? `${paceFormatted} /km` : (replayProps.avgPace ? `${replayProps.avgPace} /km` : '5:00 /km')}
                distance={activeSubMode === 'live' ? `${distanceKm.toFixed(2)} km` : (replayProps.distanceKm ? `${replayProps.distanceKm} km` : null)}
                elevationGain={activeSubMode === 'live' ? null : replayProps.elevationGain}
                runTitle={activeSubMode === 'live' ? "Sesi Live Lari" : (replayProps.name || "Rute Replay")}
                annotations={activeSubMode === 'replay' ? (replayProps.annotations || []) : []}
              />

              {/* GPS Controls Overlay in LIVE Mode */}
              {activeSubMode === 'live' && (
                <div className="absolute top-3 left-3 z-[400] flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setUseRealGPS(!useRealGPS)}
                    className="bg-white/95 backdrop-blur border border-slate-200 px-3 py-1 rounded-full text-[10px] font-black text-slate-700 shadow-md hover:bg-slate-50 transition-all flex items-center gap-1.5"
                  >
                    <div className={`w-2 h-2 rounded-full ${useRealGPS ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`}></div>
                    <span>{useRealGPS ? "GPS HP Aktif" : "Mode Simulasi"}</span>
                  </button>

                  {/* Presisikan Lokasi GPS Button */}
                  <button
                    type="button"
                    onClick={handleCalibrateLocation}
                    disabled={isCalibrating || isRunning}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-black shadow-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                      calibrationResult?.calibrated
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : 'bg-slate-900/90 hover:bg-black text-white border-slate-700'
                    } ${isCalibrating ? 'animate-pulse opacity-80' : ''}`}
                  >
                    <Crosshair className={`h-3 w-3 ${isCalibrating ? 'animate-spin text-amber-400' : 'text-orange-400'}`} />
                    <span>
                      {isCalibrating
                        ? "Mencari Koordinat Presisi..."
                        : calibrationResult?.calibrated
                        ? `✓ GPS Presisi (${calibrationResult.accuracy}m)`
                        : "🎯 Presisikan Lokasi GPS"}
                    </span>
                  </button>

                  {/* Quick Export GeoJSON Button */}
                  <button
                    type="button"
                    onClick={handleExportLiveGeoJSON}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-black px-3 py-1.5 rounded-full text-[10px] shadow-lg border border-amber-400 transition-all flex items-center gap-1.5 cursor-pointer"
                    title="Export rute lari saat ini ke format .geojson"
                  >
                    <Download className="h-3 w-3" />
                    <span>Export GeoJSON Rute</span>
                  </button>

                  {gpsError && (
                    <div className="bg-amber-500 text-white text-[9px] font-bold px-2.5 py-1 rounded-lg shadow flex items-center gap-1 max-w-[210px]">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      <span>{gpsError}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Replay Overlay Header in REPLAY Mode */}
              {activeSubMode === 'replay' && (
                <div className="absolute top-3 left-3 right-3 z-[400] bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-2xl shadow-xl border border-slate-700 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] text-amber-400 font-black uppercase tracking-wider flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> Pilih Rute Replay:
                    </span>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={handleAddPresetRoute}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded-xl text-[9px] font-extrabold flex items-center gap-1 shadow cursor-pointer border border-emerald-500 shrink-0"
                        title="Buat rute lari kustom baru"
                      >
                        <Plus className="h-3 w-3" />
                        <span>+ Buat Rute</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded-xl text-[9px] font-extrabold flex items-center gap-1 shadow cursor-pointer border border-indigo-400 shrink-0"
                        title="Import file .gpx, .tcx, atau .geojson"
                      >
                        <Upload className="h-3 w-3" />
                        <span>Import File</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowRouteManagerModal(true)}
                        className="bg-slate-800 hover:bg-slate-700 text-amber-300 px-2 py-1 rounded-xl text-[9px] font-extrabold flex items-center gap-1 shadow cursor-pointer border border-slate-700 shrink-0"
                        title="Kelola semua rute tersimpan"
                      >
                        <FolderKanban className="h-3 w-3" />
                        <span>Kelola ({savedGeoJsonRoutes.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Dropdown Selector + Delete Button */}
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedReplayRouteId}
                      onChange={(e) => {
                        setSelectedReplayRouteId(e.target.value);
                        setIsReplaying(false);
                        setReplayIndex(0);
                      }}
                      className="flex-1 bg-slate-800 text-white border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold focus:outline-none cursor-pointer"
                    >
                      {savedGeoJsonRoutes.map((r) => {
                        const props = r.features[0].properties;
                        return (
                          <option key={props.id} value={props.id}>
                            {props.name} ({props.distanceKm} km)
                          </option>
                        );
                      })}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDeleteRoute(selectedReplayRouteId)}
                      className="p-1.5 bg-rose-500/20 hover:bg-rose-600 text-rose-300 hover:text-white rounded-xl border border-rose-500/40 transition-all cursor-pointer shrink-0"
                      title="Hapus rute tersimpan ini"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Route Info Badge & Download */}
                  <div className="flex items-center justify-between text-[10px] text-slate-300 font-semibold pt-1 border-t border-slate-800">
                    <span>Target Pace: {replayProps.avgPace || '5:00'} /km</span>
                    <button
                      type="button"
                      onClick={() => triggerGeoJSONDownload(selectedReplayRouteObj)}
                      className="text-amber-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="h-3 w-3" /> Download GeoJSON
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Right Pane (Landscape side-by-side / Portrait stacked): Telemetry Metrics & Action Controls */}
            <div className="landscape:w-[45%] landscape:h-full flex flex-col justify-between bg-white landscape:bg-slate-900 landscape:text-white border-t landscape:border-t-0 landscape:border-l border-slate-200 landscape:border-slate-800 overflow-y-auto shrink-0">
              
              {/* LIVE Telemetry Panel */}
              {activeSubMode === 'live' ? (
                <div className="flex-1 flex flex-col justify-between p-3 sm:p-4 space-y-4">
                  {/* Big Telemetry Numbers */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 landscape:bg-slate-800/80 p-3 rounded-2xl border border-slate-100 landscape:border-slate-700 text-center">
                      <span className="text-[10px] text-slate-400 landscape:text-slate-400 font-extrabold uppercase tracking-wider block">TIME</span>
                      <span className="text-2xl sm:text-3xl font-black text-slate-900 landscape:text-white tracking-tight block mt-0.5">{formatTime(elapsedSec)}</span>
                    </div>

                    <div className="bg-slate-50 landscape:bg-slate-800/80 p-3 rounded-2xl border border-slate-100 landscape:border-slate-700 text-center">
                      <span className="text-[10px] text-slate-400 landscape:text-slate-400 font-extrabold uppercase tracking-wider block">DISTANCE</span>
                      <span className="text-2xl sm:text-3xl font-black text-slate-900 landscape:text-white tracking-tight block mt-0.5">
                        {distanceKm.toFixed(1)} <span className="text-xs font-bold text-slate-400">km</span>
                      </span>
                    </div>

                    <div className="bg-slate-50 landscape:bg-slate-800/80 p-3 rounded-2xl border border-slate-100 landscape:border-slate-700 text-center">
                      <span className="text-[10px] text-slate-400 landscape:text-slate-400 font-extrabold uppercase tracking-wider block">AVG PACE</span>
                      <span className="text-2xl sm:text-3xl font-black text-slate-900 landscape:text-white tracking-tight block mt-0.5">
                        {paceFormatted} <span className="text-xs font-bold text-slate-400">/km</span>
                      </span>
                    </div>

                    <div className="bg-slate-50 landscape:bg-slate-800/80 p-3 rounded-2xl border border-slate-100 landscape:border-slate-700 p-3 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] text-slate-400 landscape:text-slate-400 font-extrabold uppercase tracking-wider block mb-1">INTENSITAS</span>
                      <div className="w-full bg-slate-200 landscape:bg-slate-700 rounded-full h-3 overflow-hidden p-0.5">
                        <div 
                          className="bg-sky-400 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${Math.min(100, Math.max(15, (distanceKm / 5) * 100))}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Start / Pause / Finish Action Buttons */}
                  <div className="flex justify-center items-center gap-4 pt-2 border-t border-slate-100 landscape:border-slate-800">
                    {!isRunning && !isPaused && (
                      <button
                        type="button"
                        onClick={handleStartResume}
                        className="w-20 h-20 landscape:w-24 landscape:h-24 rounded-full border-4 border-[#ff5722] text-[#ff5722] hover:bg-[#ff5722] hover:text-white font-black text-xs landscape:text-sm uppercase tracking-wider transition-all flex items-center justify-center shadow-lg shadow-orange-500/10 active:scale-95 cursor-pointer"
                      >
                        START
                      </button>
                    )}

                    {isRunning && (
                      <>
                        <button
                          type="button"
                          onClick={handlePause}
                          className="w-16 h-16 landscape:w-20 landscape:h-20 rounded-full border-4 border-[#ff5722] text-[#ff5722] hover:bg-[#ff5722]/10 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center active:scale-95 cursor-pointer"
                        >
                          PAUSE
                        </button>

                        <button
                          type="button"
                          onClick={handleFinish}
                          className="w-16 h-16 landscape:w-20 landscape:h-20 rounded-full bg-[#ff5722] hover:bg-[#e64a19] text-white font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center shadow-xl shadow-orange-500/25 active:scale-95 cursor-pointer"
                        >
                          FINISH
                        </button>
                      </>
                    )}

                    {isPaused && (
                      <>
                        <button
                          type="button"
                          onClick={handleStartResume}
                          className="w-16 h-16 landscape:w-20 landscape:h-20 rounded-full border-4 border-[#ff5722] text-[#ff5722] hover:bg-[#ff5722]/10 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center active:scale-95 cursor-pointer"
                        >
                          RESUME
                        </button>

                        <button
                          type="button"
                          onClick={handleFinish}
                          className="w-16 h-16 landscape:w-20 landscape:h-20 rounded-full bg-[#ff5722] hover:bg-[#e64a19] text-white font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center shadow-xl shadow-orange-500/25 active:scale-95 cursor-pointer"
                        >
                          FINISH
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                /* REPLAY Telemetry & Controls */
                <div className="bg-slate-900 text-white p-4 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center divide-x divide-slate-800 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
                      <div>
                        <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">JARAK</span>
                        <span className="text-base sm:text-lg font-black text-amber-400 block mt-0.5">
                          {replayDistanceKm.toFixed(2)} <span className="text-[10px] font-bold text-slate-400">/ {replayProps.distanceKm || 0} km</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">TITIK GPS</span>
                        <span className="text-base sm:text-lg font-black text-emerald-400 block mt-0.5">
                          {replayIndex + 1} <span className="text-[10px] font-bold text-slate-400">/ {replayPoints.length}</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 font-black uppercase tracking-wider block">SPEED</span>
                        <span className="text-base sm:text-lg font-black text-sky-400 block mt-0.5">{replaySpeed}x</span>
                      </div>
                    </div>

                    {/* Replay Scrubber Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-extrabold text-slate-400">
                        <span>Progress Simulasi Rute</span>
                        <span>{replayPoints.length > 0 ? Math.round(((replayIndex + 1) / replayPoints.length) * 100) : 0}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={Math.max(0, replayPoints.length - 1)}
                        value={replayIndex}
                        onChange={(e) => {
                          setReplayIndex(parseInt(e.target.value));
                          setIsReplaying(false);
                        }}
                        className="w-full accent-amber-400 bg-slate-800 rounded-lg cursor-pointer h-2"
                      />
                    </div>
                  </div>

                  {/* Replay Control Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setReplayIndex(0);
                        setIsReplaying(false);
                      }}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 border border-slate-700 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reset
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsReplaying(!isReplaying)}
                      className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                        isReplaying ? 'bg-amber-500 hover:bg-amber-600 text-slate-950' : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                      }`}
                    >
                      {isReplaying ? (
                        <>
                          <Pause className="h-4 w-4 fill-slate-950" /> Pause Replay
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 fill-white" /> Putar Replay
                        </>
                      )}
                    </button>

                    {/* Speed Toggle */}
                    <div className="flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700">
                      {[1, 2, 5, 10].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setReplaySpeed(spd)}
                          className={`px-2 py-1 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                            replaySpeed === spd ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

        {/* Route Manager Modal Overlay */}
        {showRouteManagerModal && (
          <div className="fixed inset-0 z-[600] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in">
            <div className="bg-slate-900 border border-slate-700/80 text-white rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm sm:text-base text-white">Kelola Rute Lari Tersimpan</h3>
                    <p className="text-[10px] text-slate-400 font-bold">Tambah, hapus, atau kelola koleksi rute GPS Anda</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRouteManagerModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Action Toolbar */}
              <div className="p-3 bg-slate-950/40 border-b border-slate-800/60 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold text-amber-400">Total: {savedGeoJsonRoutes.length} Rute</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddPresetRoute}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow cursor-pointer border border-emerald-500"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>+ Buat Rute Baru</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow cursor-pointer border border-indigo-400"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Import File (.gpx / .tcx)</span>
                  </button>
                </div>
              </div>

              {/* Saved Routes List */}
              <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5 flex-1">
                {savedGeoJsonRoutes.map((routeObj) => {
                  const props = routeObj.features?.[0]?.properties || {};
                  const coords = routeObj.features?.[0]?.geometry?.coordinates || [];
                  const isSelected = props.id === selectedReplayRouteId;
                  const isEditingThis = editingRouteId === props.id;
                  const classification = classifyRoute(props.distanceKm || 3.0, props.elevationGain || 20);

                  return (
                    <div
                      key={props.id || Math.random()}
                      className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                        isSelected 
                          ? 'bg-amber-500/10 border-amber-500/60 shadow-lg' 
                          : 'bg-slate-800/60 border-slate-700/80 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {/* SVG Map Thumbnail */}
                        <RouteThumbnail coordinates={coords} className="w-24 h-16 shrink-0" />

                        <div className="min-w-0 flex-1 space-y-1">
                          {isEditingThis ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingRouteName}
                                onChange={(e) => setEditingRouteName(e.target.value)}
                                className="bg-slate-950 text-white border border-amber-500 rounded-lg px-2 py-1 text-xs font-bold focus:outline-none flex-1"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveRenameRoute(props.id)}
                                className="p-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-black cursor-pointer"
                                title="Simpan Nama Baru"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingRouteId(null)}
                                className="p-1 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-xs cursor-pointer"
                                title="Batal"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-xs sm:text-sm text-white truncate">{props.name || "Rute Lari"}</span>
                              {isSelected && (
                                <span className="bg-amber-500 text-slate-950 font-black text-[8px] px-1.5 py-0.2 rounded-full uppercase shrink-0">
                                  Aktif
                                </span>
                              )}
                            </div>
                          )}

                          {/* Distance & Elevation Summaries */}
                          <div className="flex items-center gap-2 text-[10px] font-extrabold flex-wrap">
                            <span className={`px-2 py-0.5 rounded border text-[9px] ${classification.elevationBadgeClass}`}>
                              {classification.elevationIcon} {classification.elevationLabel}
                            </span>
                            <span className={`px-2 py-0.5 rounded border text-[9px] ${classification.distanceBadgeClass}`}>
                              {classification.distanceIcon} {classification.distanceLabel}
                            </span>
                            <span className="text-sky-400 bg-sky-950/50 px-1.5 py-0.5 rounded border border-sky-800/40">📏 {props.distanceKm || 0} km</span>
                            <span className="text-emerald-400 bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-800/40">⛰️ +{props.elevationGain || 0} m</span>
                            <span className="text-amber-400 bg-amber-950/50 px-1.5 py-0.5 rounded border border-amber-800/40">⚡ {props.avgPace || '5:00'} /km</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedReplayRouteId(props.id);
                            setIsReplaying(false);
                            setReplayIndex(0);
                            setShowRouteManagerModal(false);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-all ${
                            isSelected 
                              ? 'bg-amber-500 text-slate-950 shadow' 
                              : 'bg-slate-700 hover:bg-slate-600 text-white'
                          }`}
                        >
                          {isSelected ? '✓ Terpilih' : 'Gunakan'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingRouteId(props.id);
                            setEditingRouteName(props.name || '');
                          }}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 cursor-pointer"
                          title="Edit Nama Rute"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => triggerGeoJSONDownload(routeObj)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl border border-slate-700 cursor-pointer"
                          title="Download GeoJSON"
                        >
                          <Download className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteRoute(props.id)}
                          className="p-1.5 bg-rose-500/20 hover:bg-rose-600 text-rose-300 hover:text-white rounded-xl border border-rose-500/40 cursor-pointer transition-all"
                          title="Hapus rute tersimpan ini"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-slate-800 bg-slate-950/80 text-center">
                <button
                  type="button"
                  onClick={() => setShowRouteManagerModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-extrabold px-5 py-1.5 rounded-xl text-xs cursor-pointer"
                >
                  Tutup Pengelola Rute
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Animated Live Run Finish Celebration Overlay */}
        <AnimatePresence>
          {showFinishCelebration && completedRun && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="absolute inset-0 z-[600] bg-slate-950/95 backdrop-blur-md p-4 sm:p-6 flex flex-col items-center justify-center text-white overflow-y-auto"
            >
              <div className="w-full max-w-lg space-y-5 text-center my-auto">
                {/* Floating Animated Golden Trophy Icon */}
                <motion.div 
                  animate={{ 
                    scale: [0.9, 1.15, 1],
                    rotate: [0, 6, -6, 0]
                  }}
                  transition={{ duration: 1.2, repeat: Infinity, repeatType: "reverse" }}
                  className="w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-3xl bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-300 text-slate-950 flex items-center justify-center shadow-2xl shadow-orange-500/40 border-2 border-amber-300"
                >
                  <Trophy className="h-10 w-10 sm:w-12 sm:h-12 fill-slate-950" />
                </motion.div>

                <div className="space-y-1">
                  <span className="bg-amber-500/20 text-amber-300 font-black text-[10px] px-3 py-1 rounded-full border border-amber-500/40 uppercase tracking-widest inline-flex items-center gap-1.5 shadow">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                    <span>SESI LARI FINIS — HASIL TERREKAM</span>
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight pt-1">
                    🎉 FINISH! Pencapaian Luar Biasa!
                  </h3>
                  <p className="text-xs text-slate-300 font-medium max-w-sm mx-auto">
                    Data rute GPS, pacing, dan energi olahraga Anda berhasil disimpan persisten.
                  </p>
                </div>

                {/* Animated Stat Badges Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left pt-2">
                  <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
                    <span className="text-[9px] text-slate-400 font-black uppercase block">JARAK TEMPUH</span>
                    <span className="text-xl font-black text-amber-400 block mt-0.5 font-mono">
                      {completedRun.distance} <span className="text-xs font-bold text-slate-400">KM</span>
                    </span>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
                    <span className="text-[9px] text-slate-400 font-black uppercase block">RERATA PACE</span>
                    <span className="text-xl font-black text-violet-400 block mt-0.5 font-mono">
                      {completedRun.avgPace} <span className="text-xs font-bold text-slate-400">/km</span>
                    </span>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
                    <span className="text-[9px] text-slate-400 font-black uppercase block">DURASI</span>
                    <span className="text-xl font-black text-emerald-400 block mt-0.5 font-mono">
                      {Math.floor(completedRun.duration / 60)}:{completedRun.duration % 60 < 10 ? '0' : ''}{completedRun.duration % 60}
                    </span>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl">
                    <span className="text-[9px] text-slate-400 font-black uppercase block">KALORI</span>
                    <span className="text-xl font-black text-rose-400 block mt-0.5 font-mono">
                      {completedRun.calories} <span className="text-xs font-bold text-slate-400">kcal</span>
                    </span>
                  </div>
                </div>

                {/* Personal Record Badges Unlocked */}
                <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-violet-500/10 border border-amber-500/30 p-3 rounded-2xl text-left space-y-2">
                  <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-amber-400" />
                    <span>Personal Records (PRs) & Milestone Unlocked:</span>
                  </span>
                  <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                    <span className="bg-amber-500/20 text-amber-300 px-2.5 py-1 rounded-xl border border-amber-500/40 flex items-center gap-1">
                      🏆 1K Speed PR ({completedRun.avgPace}/km)
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-xl border border-emerald-500/40 flex items-center gap-1">
                      🏅 Target Jarak {completedRun.distance} KM
                    </span>
                    <span className="bg-violet-500/20 text-violet-300 px-2.5 py-1 rounded-xl border border-violet-500/40 flex items-center gap-1">
                      ⛰️ Elevasi +{completedRun.elevationGain}m
                    </span>
                  </div>
                </div>

                {/* Celebration Action Controls */}
                <div className="space-y-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowShareCardModal(true)}
                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <Share2 className="h-5 w-5" />
                    <span>Share to Community (Buat Gambar Card)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowFinishCelebration(false);
                      setCompletedRun(null);
                      onClose();
                    }}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-extrabold text-xs uppercase tracking-wider rounded-2xl border border-slate-700 transition-all cursor-pointer"
                  >
                    Tutup & Simpan Aktivitas
                  </button>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Community Share Card Modal */}
      <CommunityShareCardModal
        isOpen={showShareCardModal}
        onClose={() => setShowShareCardModal(false)}
        run={completedRun}
        triggerNotification={triggerNotification}
      />

    </div>
  );
}

