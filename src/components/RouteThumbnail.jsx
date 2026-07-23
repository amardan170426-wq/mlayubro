import React from 'react';

export default function RouteThumbnail({ coordinates, className = "w-28 h-20" }) {
  if (!coordinates || coordinates.length < 2) {
    return (
      <div className={`${className} bg-slate-900 rounded-xl flex items-center justify-center text-[9px] text-slate-500 font-bold border border-slate-800 shrink-0`}>
        Tanpa Peta
      </div>
    );
  }

  // Parse coordinates to [{lon, lat}]
  const pts = coordinates.map(c => {
    if (Array.isArray(c)) {
      return { lon: c[0], lat: c[1] };
    }
    return { lon: c.lon || c.lng || 0, lat: c.lat || 0 };
  });

  const lons = pts.map(p => p.lon);
  const lats = pts.map(p => p.lat);

  const minX = Math.min(...lons);
  const maxX = Math.max(...lons);
  const minY = Math.min(...lats);
  const maxY = Math.max(...lats);

  const spanX = (maxX - minX) || 0.001;
  const spanY = (maxY - minY) || 0.001;

  // ViewBox: 100 x 60 with 10px margin
  const scaled = pts.map(p => {
    const x = 10 + ((p.lon - minX) / spanX) * 80;
    const y = 50 - ((p.lat - minY) / spanY) * 40; // Invert lat for SVG Y
    return { x: x.toFixed(1), y: y.toFixed(1) };
  });

  const pathD = scaled.reduce((acc, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const startPt = scaled[0];
  const endPt = scaled[scaled.length - 1];

  return (
    <div className={`${className} bg-slate-950 rounded-xl overflow-hidden border border-slate-800 relative shadow-inner shrink-0 group`}>
      <svg className="w-full h-full p-1" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid meet">
        {/* Subtle grid background */}
        <line x1="0" y1="30" x2="100" y2="30" stroke="#334155" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.4" />
        <line x1="50" y1="0" x2="50" y2="60" stroke="#334155" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.4" />

        {/* Glow path */}
        <path
          d={pathD}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.3"
        />
        {/* Main path */}
        <path
          d={pathD}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Start Dot */}
        {startPt && (
          <circle cx={startPt.x} cy={startPt.y} r="3" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
        )}
        {/* Finish Dot */}
        {endPt && (
          <circle cx={endPt.x} cy={endPt.y} r="3" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
        )}
      </svg>
      <div className="absolute bottom-1 left-1 bg-slate-900/80 text-[7px] font-black text-amber-300 px-1 rounded border border-slate-700/50">
        GPS MAP
      </div>
    </div>
  );
}
