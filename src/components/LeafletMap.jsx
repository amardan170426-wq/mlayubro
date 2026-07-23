import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Sun, Moon, Lock, Unlock, Hand, Navigation, Smartphone, Compass } from 'lucide-react';

// Fix Leaflet default icon path issues in Vite/bundler environment
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function LeafletMap({
  points = [],
  currentPoint = null,
  isLive = false,
  showHeatmap = false,
  interactive = true,
  height = '100%',
  className = '',
  initialDarkMode = false,
  initialTouchMode = 'two-finger', // 'two-finger' | 'free' | 'locked'
  duration = null,
  pace = null,
  distance = null,
  avgHr = null,
  elevationGain = null,
  runTitle = "Rute Lari",
  annotations = [],
  onSelectAnnotation = null
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const polylineRef = useRef(null);
  const polylineGlowRef = useRef(null);
  const runnerMarkerRef = useRef(null);
  const startMarkerRef = useRef(null);
  const finishMarkerRef = useRef(null);
  const annotationMarkersRef = useRef([]);

  const [isDarkMode, setIsDarkMode] = useState(initialDarkMode);
  
  // Touch Mode: 'two-finger' (default for mobile scroll safety), 'free' (1-finger drag), 'locked' (fixed map)
  const [touchMode, setTouchMode] = useState(initialTouchMode);
  const [showTouchOverlay, setShowTouchOverlay] = useState(false);
  const [touchOverlayMessage, setTouchOverlayMessage] = useState('');
  const overlayTimerRef = useRef(null);

  // Helper: Calculate total distance in km from lat/lon points if distance prop not passed
  const calculatedDistance = React.useMemo(() => {
    if (distance) return typeof distance === 'number' ? `${distance.toFixed(2)} km` : distance;
    if (!points || points.length < 2) return "0.00 km";
    let totalKm = 0;
    for (let i = 1; i < points.length; i++) {
      const lat1 = points[i-1].lat;
      const lon1 = points[i-1].lon;
      const lat2 = points[i].lat;
      const lon2 = points[i].lon;
      const R = 6371; // km
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      totalKm += R * c;
    }
    return `${totalKm.toFixed(2)} km`;
  }, [points, distance]);

  // Helper: Duration display string
  const calculatedDuration = React.useMemo(() => {
    if (duration) return duration;
    if (points.length >= 2 && points[0].timestamp && points[points.length - 1].timestamp) {
      const diffSec = Math.max(0, Math.floor((points[points.length - 1].timestamp - points[0].timestamp) / 1000));
      const mins = Math.floor(diffSec / 60);
      const secs = diffSec % 60;
      return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return "28:45"; // Default clean fallback
  }, [duration, points]);

  // Helper: Pace display string
  const calculatedPace = React.useMemo(() => {
    if (pace) return pace;
    return "5:12 /km";
  }, [pace]);

  // Helper: Elevation display
  const calculatedElevation = React.useMemo(() => {
    if (elevationGain !== null && elevationGain !== undefined) {
      return typeof elevationGain === 'number' ? `+${elevationGain} m` : elevationGain;
    }
    return "+35 m";
  }, [elevationGain]);

  // Helper: Heart rate display
  const calculatedHr = React.useMemo(() => {
    if (avgHr) return typeof avgHr === 'number' ? `${avgHr} BPM` : avgHr;
    return "142 BPM";
  }, [avgHr]);

  // Tile Layer URLs
  const STANDARD_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const DARK_TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      // Default center: Yogyakarta/Central Java running spot or user's point
      const initialLat = currentPoint?.lat || (points.length > 0 ? points[0].lat : -7.7956);
      const initialLon = currentPoint?.lon || (points.length > 0 ? points[0].lon : 110.3695);

      const map = L.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
        dragging: interactive && touchMode === 'free',
        touchZoom: interactive,
        doubleClickZoom: interactive,
        scrollWheelZoom: interactive,
      }).setView([initialLat, initialLon], 16);

      // Initial Tile Layer
      const initialUrl = isDarkMode ? DARK_TILE_URL : STANDARD_TILE_URL;
      tileLayerRef.current = L.tileLayer(initialUrl, { maxZoom: 19 }).addTo(map);

      // Add custom small Zoom control to top right if interactive
      if (interactive) {
        L.control.zoom({ position: 'topright' }).addTo(map);
      }

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Sync Leaflet dragging state with touchMode
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (touchMode === 'free') {
      map.dragging.enable();
      map.touchZoom.enable();
    } else if (touchMode === 'two-finger') {
      // In two-finger mode, dragging is toggled dynamically during multi-touch events
      map.dragging.disable();
      map.touchZoom.enable();
    } else if (touchMode === 'locked') {
      map.dragging.disable();
      map.touchZoom.disable();
    }
  }, [touchMode]);

  // Touch Gesture Listener for 2-finger interaction & Lock Overlay Feedback
  useEffect(() => {
    const container = mapRef.current;
    if (!container || !interactive) return;

    const handleTouchStart = (e) => {
      if (touchMode === 'locked') {
        setTouchOverlayMessage("🔒 Peta Dikunci — Ketuk '🔓 Buka' untuk Menggeser");
        setShowTouchOverlay(true);
        if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
        overlayTimerRef.current = setTimeout(() => setShowTouchOverlay(false), 2200);
        return;
      }

      if (touchMode === 'two-finger') {
        if (e.touches && e.touches.length === 1) {
          // Single-finger touch detected in 2-finger mode: show responsive gesture overlay hint
          if (mapInstanceRef.current) {
            mapInstanceRef.current.dragging.disable();
          }
          setTouchOverlayMessage("✌️ Gunakan 2 jari untuk menggeser & zoom peta");
          setShowTouchOverlay(true);
          if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
          overlayTimerRef.current = setTimeout(() => setShowTouchOverlay(false), 2000);
        } else if (e.touches && e.touches.length >= 2) {
          // Two or more fingers: enable map drag & zoom
          if (mapInstanceRef.current) {
            mapInstanceRef.current.dragging.enable();
          }
          setShowTouchOverlay(false);
        }
      }
    };

    const handleTouchMove = (e) => {
      if (touchMode === 'two-finger' && e.touches && e.touches.length >= 2) {
        setShowTouchOverlay(false);
      }
    };

    const handleTouchEnd = () => {
      if (touchMode === 'two-finger') {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.dragging.disable();
        }
      }
      if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
      overlayTimerRef.current = setTimeout(() => setShowTouchOverlay(false), 1200);
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
    };
  }, [interactive, touchMode]);

  // Update Tile Layer when Night Mode is toggled
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const newUrl = isDarkMode ? DARK_TILE_URL : STANDARD_TILE_URL;
    tileLayerRef.current = L.tileLayer(newUrl, { maxZoom: 19 }).addTo(map);

    // Update Polyline color for contrast
    if (polylineRef.current) {
      polylineRef.current.setStyle({
        color: isDarkMode ? '#38bdf8' : '#2563eb' // Bright cyan line in dark mode
      });
    }
    if (polylineGlowRef.current) {
      polylineGlowRef.current.setStyle({
        color: isDarkMode ? '#0284c7' : '#93c5fd'
      });
    }
  }, [isDarkMode]);

  // Update map polyline and runner marker whenever points or currentPoint change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // 1. Draw Polyline track with smooth glow
    const latLngs = points.map(p => [p.lat, p.lon]);

    if (latLngs.length > 0) {
      // Glow background line
      if (!polylineGlowRef.current) {
        polylineGlowRef.current = L.polyline(latLngs, {
          color: isDarkMode ? '#0284c7' : '#93c5fd',
          weight: 10,
          opacity: 0.4,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(map);
      } else {
        polylineGlowRef.current.setLatLngs(latLngs);
      }

      // Core crisp polyline
      if (!polylineRef.current) {
        polylineRef.current = L.polyline(latLngs, {
          color: isDarkMode ? '#38bdf8' : '#2563eb', // Vibrant blue / bright cyan for night
          weight: 4.5,
          opacity: 0.95,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);
      } else {
        polylineRef.current.setLatLngs(latLngs);
      }

      // 2. Add Dynamic START Pin Marker & Hover Tooltip
      if (latLngs.length > 0) {
        const startIcon = L.divIcon({
          className: 'custom-start-marker',
          html: `
            <div style="position:relative; display:flex; align-items:center; cursor:pointer; animation: markerBounceSpring 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, markerSubtleFloat 3s ease-in-out infinite 0.8s;" class="group">
              <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 3px 8px; border-radius: 9999px; font-weight: 900; font-size: 10px; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.45); border: 2px solid #ffffff;">
                <span style="font-size: 11px;">🚩</span>
                <span style="letter-spacing: 0.5px;">START</span>
              </div>
            </div>
          `,
          iconSize: [60, 24],
          iconAnchor: [30, 12]
        });

        const startTooltipHtml = `
          <div style="background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(8px); border: 1px solid rgba(52, 211, 153, 0.4); color: white; padding: 8px 12px; border-radius: 12px; box-shadow: 0 8px 20px rgba(0,0,0,0.4); font-size: 11px;">
            <div style="font-weight: 900; color: #34d399; font-size: 10px; text-transform: uppercase; margin-bottom: 2px;">🚩 Titik Awal Lari</div>
            <div style="font-weight: 700; color: #f8fafc;">${runTitle}</div>
            <div style="font-size: 9px; color: #94a3b8; margin-top: 2px;">Elevasi Awal: ${points[0]?.elevation ? points[0].elevation + 'm' : '32m'}</div>
          </div>
        `;

        if (!startMarkerRef.current) {
          startMarkerRef.current = L.marker(latLngs[0], { icon: startIcon }).addTo(map);
          startMarkerRef.current.bindTooltip(startTooltipHtml, {
            permanent: false,
            direction: 'top',
            offset: [0, -14],
            className: 'custom-leaflet-tooltip'
          });
        } else {
          startMarkerRef.current.setLatLng(latLngs[0]);
          startMarkerRef.current.setTooltipContent(startTooltipHtml);
        }
      }

      // 3. Add Dynamic FINISH Pin Marker & Interactive Hover Tooltip for Route Stats
      if (latLngs.length > 1 && !isLive) {
        const finishLatLng = latLngs[latLngs.length - 1];

        const finishIcon = L.divIcon({
          className: 'custom-finish-marker',
          html: `
            <div style="position:relative; display:flex; align-items:center; cursor:pointer; animation: markerBounceSpring 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, markerSubtleFloat 3s ease-in-out infinite 0.9s;" class="group">
              <div style="background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color: white; padding: 3px 8px; border-radius: 9999px; font-weight: 900; font-size: 10px; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.45); border: 2px solid #ffffff;">
                <span style="font-size: 11px;">🏆</span>
                <span style="letter-spacing: 0.5px;">FINISH</span>
              </div>
            </div>
          `,
          iconSize: [64, 24],
          iconAnchor: [32, 12]
        });

        const finishTooltipHtml = `
          <div style="background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(10px); border: 1px solid rgba(245, 158, 11, 0.4); color: white; padding: 10px 14px; border-radius: 16px; box-shadow: 0 12px 28px rgba(0,0,0,0.5); min-width: 175px;">
            <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(51, 65, 85, 0.8); padding-bottom:6px; margin-bottom:8px;">
              <span style="font-weight:900; font-size:10px; text-transform:uppercase; color:#f59e0b; display:flex; align-items:center; gap:4px;">
                🏆 RINGKASAN FINISH
              </span>
              <span style="font-size:8px; font-weight:900; background:rgba(245, 158, 11, 0.2); color:#fbbf24; padding:2px 6px; border-radius:9999px;">SELESAI</span>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px 12px; font-size:11px;">
              <div>
                <span style="display:block; font-size:8px; color:#94a3b8; text-transform:uppercase; font-weight:800; letter-spacing:0.5px;">⏱️ Durasi</span>
                <span style="font-weight:900; color:#ffffff; font-family:monospace; font-size:12px;">${calculatedDuration}</span>
              </div>
              <div>
                <span style="display:block; font-size:8px; color:#94a3b8; text-transform:uppercase; font-weight:800; letter-spacing:0.5px;">⚡ Pace Avg</span>
                <span style="font-weight:900; color:#c084fc; font-family:monospace; font-size:12px;">${calculatedPace}</span>
              </div>
              <div>
                <span style="display:block; font-size:8px; color:#94a3b8; text-transform:uppercase; font-weight:800; letter-spacing:0.5px;">📏 Total Jarak</span>
                <span style="font-weight:900; color:#38bdf8; font-family:monospace; font-size:12px;">${calculatedDistance}</span>
              </div>
              <div>
                <span style="display:block; font-size:8px; color:#94a3b8; text-transform:uppercase; font-weight:800; letter-spacing:0.5px;">💓 Heart Rate</span>
                <span style="font-weight:900; color:#f43f5e; font-family:monospace; font-size:12px;">${calculatedHr}</span>
              </div>
            </div>
            <div style="margin-top:8px; pt:6px; border-top:1px solid rgba(255,255,255,0.1); font-size:9px; color:#cbd5e1; display:flex; align-items:center; justify-content:space-between;">
              <span>⛰️ Elevasi: <strong style="color:#f59e0b">${calculatedElevation}</strong></span>
              <span style="font-size:8px; color:#64748b;">Hover / Tap</span>
            </div>
          </div>
        `;

        if (!finishMarkerRef.current) {
          finishMarkerRef.current = L.marker(finishLatLng, { icon: finishIcon }).addTo(map);
          finishMarkerRef.current.bindTooltip(finishTooltipHtml, {
            permanent: false,
            direction: 'top',
            offset: [0, -16],
            className: 'custom-leaflet-tooltip'
          });
        } else {
          finishMarkerRef.current.setLatLng(finishLatLng);
          finishMarkerRef.current.setTooltipContent(finishTooltipHtml);
        }
      }

      // Smooth camera flyToBounds if not live and points available
      if (!isLive && latLngs.length > 1) {
        try {
          const bounds = L.latLngBounds(latLngs);
          map.flyToBounds(bounds, { duration: 1.2, padding: [35, 35], easeLinearity: 0.25 });
        } catch (e) {
          // ignore invalid bounds
        }
      }
    }

    // 4. Update Live / Current Runner Location Marker with Smooth Animation
    const activeLat = currentPoint?.lat || (points.length > 0 ? points[points.length - 1].lat : null);
    const activeLon = currentPoint?.lon || (points.length > 0 ? points[points.length - 1].lon : null);

    if (activeLat && activeLon) {
      const runnerLatLng = [activeLat, activeLon];

      const runnerDivIcon = L.divIcon({
        className: 'custom-runner-marker',
        html: `
          <div style="position:relative; width:28px; height:28px; display:flex; align-items:center; justify-content:center; transition: all 0.5s ease-out;">
            <div style="position:absolute; width:28px; height:28px; background:${isDarkMode ? 'rgba(56, 189, 248, 0.5)' : 'rgba(59, 130, 246, 0.4)'}; border-radius:50%; animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="position:absolute; width:18px; height:18px; background:${isDarkMode ? '#38bdf8' : '#2563eb'}; border-radius:50%; border:3px solid #ffffff; box-shadow:0 3px 10px rgba(0,0,0,0.5);"></div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      if (!runnerMarkerRef.current) {
        runnerMarkerRef.current = L.marker(runnerLatLng, { icon: runnerDivIcon }).addTo(map);
      } else {
        runnerMarkerRef.current.setLatLng(runnerLatLng);
      }

      // Pan map smoothly to active runner position in live mode
      if (isLive) {
        map.panTo(runnerLatLng, { animate: true, duration: 1.0, easeLinearity: 0.2 });
      }
    }
  }, [points, currentPoint, isLive, isDarkMode, calculatedDuration, calculatedPace, calculatedDistance, calculatedHr, calculatedElevation, runTitle]);

  // Render Waypoint Annotation Markers on Map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing annotation markers
    annotationMarkersRef.current.forEach(m => map.removeLayer(m));
    annotationMarkersRef.current = [];

    if (!annotations || annotations.length === 0) return;

    annotations.forEach((ann) => {
      let lat = null;
      let lon = null;
      if (ann.coordinate && ann.coordinate.length >= 2) {
        lon = ann.coordinate[0];
        lat = ann.coordinate[1];
      } else if (points && points[ann.pointIndex]) {
        lat = points[ann.pointIndex].lat;
        lon = points[ann.pointIndex].lon;
      }

      if (lat === null || lon === null) return;

      const iconEmoji = ann.icon || '📌';
      const annIcon = L.divIcon({
        className: 'custom-annotation-marker',
        html: `
          <div style="position:relative; cursor:pointer; display:flex; align-items:center; justify-content:center;" class="group">
            <div style="background: rgba(15, 23, 42, 0.92); border: 2px solid #f59e0b; color: white; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 14px rgba(245, 158, 11, 0.4); backdrop-filter: blur(4px);">
              ${iconEmoji}
            </div>
            <div style="position:absolute; bottom:-2px; background:#f59e0b; width:6px; height:6px; border-radius:50%;"></div>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      });

      const stars = '★'.repeat(ann.difficulty || 1) + '☆'.repeat(5 - (ann.difficulty || 1));
      const photoHtml = ann.photoUrl 
        ? `<div style="margin-top:8px; border-radius:10px; overflow:hidden; border:1px solid rgba(255,255,255,0.15); max-height:110px;">
             <img src="${ann.photoUrl}" style="width:100%; height:110px; object-fit:cover;" />
           </div>`
        : '';

      const popupHtml = `
        <div style="background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(10px); border: 1px solid rgba(245, 158, 11, 0.5); color: white; padding: 12px; border-radius: 16px; box-shadow: 0 12px 28px rgba(0,0,0,0.6); min-width: 200px; max-width: 260px; font-family: system-ui, sans-serif;">
          <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:6px; margin-bottom:6px;">
            <div style="font-weight:900; font-size:12px; color:#f59e0b; display:flex; align-items:center; gap:6px;">
              <span>${iconEmoji}</span>
              <span>${ann.title || 'Waypoint'}</span>
            </div>
            <span style="font-size:9px; font-weight:800; color:#fbbf24;">${stars}</span>
          </div>
          ${ann.note ? `<p style="font-size:11px; color:#e2e8f0; margin:4px 0; line-height:1.4;">${ann.note}</p>` : ''}
          ${photoHtml}
          <div style="margin-top:10px; text-align:right;">
            <button id="btn-edit-ann-${ann.id}" style="background:#f59e0b; color:#0f172a; font-weight:900; font-size:10px; border:none; padding:4px 10px; border-radius:8px; cursor:pointer;">
              ✏️ Edit Anotasi
            </button>
          </div>
        </div>
      `;

      const marker = L.marker([lat, lon], { icon: annIcon }).addTo(map);
      marker.bindPopup(popupHtml, { className: 'custom-leaflet-tooltip' });

      marker.on('popupopen', () => {
        setTimeout(() => {
          const btn = document.getElementById(`btn-edit-ann-${ann.id}`);
          if (btn && onSelectAnnotation) {
            btn.onclick = () => onSelectAnnotation(ann);
          }
        }, 50);
      });

      annotationMarkersRef.current.push(marker);
    });
  }, [annotations, points, onSelectAnnotation]);

  // Recenter map on active location
  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    const activeLat = currentPoint?.lat || (points.length > 0 ? points[points.length - 1].lat : -7.7956);
    const activeLon = currentPoint?.lon || (points.length > 0 ? points[points.length - 1].lon : 110.3695);
    if (map && activeLat && activeLon) {
      map.setView([activeLat, activeLon], 17, { animate: true, duration: 0.8 });
    }
  };

  return (
    <div style={{ height, width: '100%' }} className={`relative rounded-2xl overflow-hidden shadow-inner ${className}`}>
      {/* Custom Styles for Leaflet Tooltips & Marker Bounce Animations */}
      <style>{`
        .leaflet-tooltip.custom-leaflet-tooltip {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        .leaflet-tooltip.custom-leaflet-tooltip::before {
          display: none !important;
        }
        .leaflet-marker-icon {
          transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1);
        }
        @keyframes markerBounceSpring {
          0% {
            opacity: 0;
            transform: translateY(-28px) scale(0.3);
          }
          50% {
            opacity: 1;
            transform: translateY(6px) scale(1.18);
          }
          75% {
            transform: translateY(-3px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes markerSubtleFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }
      `}</style>

      {/* Leaflet Container */}
      <div ref={mapRef} className="w-full h-full" />

      {/* Touch Interaction Gesture Overlay Prompt (Appears on single-finger touch in 2-finger mode) */}
      {showTouchOverlay && (
        <div className="absolute inset-0 z-[450] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 transition-all duration-300 pointer-events-none animate-in fade-in">
          <div className="bg-slate-900/90 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-slate-700/80 flex items-center gap-2.5 text-xs font-black text-center max-w-[280px]">
            <Smartphone className="h-4 w-4 text-amber-400 shrink-0 animate-bounce" />
            <span className="leading-snug">{touchOverlayMessage}</span>
          </div>
        </div>
      )}

      {/* Map Control Bar Overlay (Night Mode, Recenter, Touch Mode Selector) */}
      <div className="absolute bottom-3 left-3 right-3 z-[400] flex items-center justify-between gap-2 pointer-events-none">
        
        {/* Left Side: Day/Night Mode & Recenter Buttons */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-black tracking-wide flex items-center gap-1.5 shadow-lg backdrop-blur-md transition-all active:scale-95 border cursor-pointer ${
              isDarkMode 
                ? 'bg-slate-900/90 text-amber-300 border-amber-400/40 hover:bg-slate-900' 
                : 'bg-white/90 text-slate-800 border-slate-200 hover:bg-white'
            }`}
            title="Toggle High-Contrast Night Mode"
          >
            {isDarkMode ? (
              <>
                <Moon className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                <span className="hidden sm:inline">Night Mode</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                <span className="hidden sm:inline">Day Mode</span>
              </>
            )}
          </button>

          {/* Recenter Button */}
          <button
            type="button"
            onClick={handleRecenter}
            className="p-1.5 sm:px-2.5 sm:py-1.5 bg-white/95 text-slate-800 hover:bg-white border border-slate-200 rounded-full text-[10px] sm:text-[11px] font-extrabold shadow-lg backdrop-blur-md flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
            title="Pusatkan Peta ke Lokasi Lari"
          >
            <Navigation className="h-3.5 w-3.5 text-indigo-600 fill-indigo-600" />
            <span className="hidden sm:inline">Pusatkan</span>
          </button>
        </div>

        {/* Right Side: Touch Interaction Mode Controls for Mobile Safety */}
        {interactive && (
          <div className="pointer-events-auto bg-slate-900/90 backdrop-blur-md text-white p-1 rounded-full shadow-lg border border-slate-700/80 flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                setTouchMode('two-finger');
                setTouchOverlayMessage("Mode 2 Jari Aktif: Bebas Scroll Halaman");
                setShowTouchOverlay(true);
                if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
                overlayTimerRef.current = setTimeout(() => setShowTouchOverlay(false), 1800);
              }}
              className={`px-2.5 py-1 rounded-full text-[9px] font-black transition-all flex items-center gap-1 cursor-pointer ${
                touchMode === 'two-finger' 
                  ? 'bg-amber-500 text-slate-950 shadow-sm' 
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Mode 2 Jari: Mencegah scroll-trap di HP"
            >
              <Hand className="h-3 w-3" />
              <span>2 Jari</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTouchMode('free');
                setTouchOverlayMessage("Mode 1 Jari Aktif: Bebas Geser Peta");
                setShowTouchOverlay(true);
                if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
                overlayTimerRef.current = setTimeout(() => setShowTouchOverlay(false), 1800);
              }}
              className={`px-2.5 py-1 rounded-full text-[9px] font-black transition-all flex items-center gap-1 cursor-pointer ${
                touchMode === 'free' 
                  ? 'bg-indigo-500 text-white shadow-sm' 
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Mode 1 Jari: Bebas Geser Peta"
            >
              <Compass className="h-3 w-3" />
              <span>1 Jari</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTouchMode('locked');
                setTouchOverlayMessage("Peta Dikunci untuk Akses Stabil");
                setShowTouchOverlay(true);
                if (overlayTimerRef.current) clearTimeout(overlayTimerRef.current);
                overlayTimerRef.current = setTimeout(() => setShowTouchOverlay(false), 1800);
              }}
              className={`px-2 py-1 rounded-full text-[9px] font-black transition-all flex items-center gap-1 cursor-pointer ${
                touchMode === 'locked' 
                  ? 'bg-rose-500 text-white shadow-sm' 
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Kunci Peta saat Lari"
            >
              <Lock className="h-3 w-3" />
              <span>Kunci</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

