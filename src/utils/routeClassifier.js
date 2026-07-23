// Helper utilities for Route Classification, AI Smart Route Recommender, and Waypoint Annotations

/**
 * Automatically classifies a route based on elevation gain and distance
 */
export function classifyRoute(distanceKm = 0, elevationGain = 0) {
  const dist = parseFloat(distanceKm) || 0;
  const ele = parseFloat(elevationGain) || 0;

  // 1. Elevation Profile Classification
  let elevationTag = 'Flat';
  let elevationLabel = 'Datar';
  let elevationIcon = '🟢';
  let elevationBadgeClass = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';

  if (ele >= 80) {
    elevationTag = 'Mountainous';
    elevationLabel = 'Pegunungan';
    elevationIcon = '🔴';
    elevationBadgeClass = 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30';
  } else if (ele >= 40) {
    elevationTag = 'Hilly';
    elevationLabel = 'Bukit Terjal';
    elevationIcon = '🟠';
    elevationBadgeClass = 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30';
  } else if (ele >= 15) {
    elevationTag = 'Rolling Hills';
    elevationLabel = 'Bergelombang';
    elevationIcon = '🟡';
    elevationBadgeClass = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
  }

  // 2. Distance Category Classification
  let distanceTag = 'Short Sprint';
  let distanceLabel = 'Sprint Singkat';
  let distanceIcon = '⚡';
  let distanceBadgeClass = 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30';

  if (dist >= 15) {
    distanceTag = 'Half Marathon+';
    distanceLabel = 'Half Marathon+';
    distanceIcon = '🏅';
    distanceBadgeClass = 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30';
  } else if (dist >= 7) {
    distanceTag = 'Long Endurance';
    distanceLabel = 'Endurance 10K+';
    distanceIcon = '🚀';
    distanceBadgeClass = 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30';
  } else if (dist >= 3) {
    distanceTag = 'Mid-Distance';
    distanceLabel = 'Menengah 5K';
    distanceIcon = '🏃';
    distanceBadgeClass = 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
  }

  return {
    dist,
    ele,
    elevationTag,
    elevationLabel,
    elevationIcon,
    elevationBadgeClass,
    distanceTag,
    distanceLabel,
    distanceIcon,
    distanceBadgeClass,
    combinedLabel: `${elevationIcon} ${elevationLabel} • ${distanceIcon} ${distanceLabel}`
  };
}

/**
 * Compute Real-Time Weather Badge for a route, factoring in temperature and wind speed/direction
 */
export function computeRouteWeatherBadge(coords = [], props = {}, currentWeather = {}) {
  const tempC = currentWeather.temp ?? 27;
  const humidity = currentWeather.humidity ?? 75;
  const windSpeed = currentWeather.windSpeed ?? 11;
  const windDeg = currentWeather.windDeg ?? (currentWeather.windDir?.deg ?? 45);
  
  const windDirObj = currentWeather.windDir || {
    code: 'TL',
    label: 'Timur Laut',
    arrow: '↗️',
    full: 'TL ↗️ (Timur Laut)',
    deg: windDeg
  };

  // Temperature Comfort Level
  let tempLevel = 'Ideal';
  let tempLabel = `🌡️ ${tempC}°C (Sejuk Nyaman)`;
  let tempBadgeClass = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  let thermalComfortScore = 95;

  if (tempC > 30) {
    tempLevel = 'Panas';
    tempLabel = `🔥 ${tempC}°C (Panas Terik)`;
    tempBadgeClass = 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    thermalComfortScore = 60;
  } else if (tempC >= 27) {
    tempLevel = 'Hangat';
    tempLabel = `🌡️ ${tempC}°C (Hangat Sedang)`;
    tempBadgeClass = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    thermalComfortScore = 80;
  }

  // Calculate predominant route vector / orientation if coords exist
  let mainBearing = 0; // 0-360
  if (coords && coords.length >= 2) {
    const start = coords[0];
    const end = coords[coords.length - 1];
    const dLon = (end[0] - start[0]) * Math.cos((start[1] * Math.PI) / 180);
    const dLat = end[1] - start[1];
    const rad = Math.atan2(dLon, dLat);
    mainBearing = ((rad * 180) / Math.PI + 360) % 360;
  }

  // Wind Impact Calculation
  const angleDiff = Math.abs((windDeg - mainBearing + 360) % 360);
  let windEffect = 'Crosswind Samping Segar';
  let windImpactClass = 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  let windComfortScore = 90;

  if (windSpeed < 8) {
    windEffect = 'Sepoi Halus (Ventilasi Nyaman)';
    windImpactClass = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    windComfortScore = 95;
  } else if (windSpeed > 16) {
    if (angleDiff < 45 || angleDiff > 315) {
      windEffect = 'Headwind Resistansi Cukup Tinggi';
      windImpactClass = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      windComfortScore = 70;
    } else if (angleDiff >= 135 && angleDiff <= 225) {
      windEffect = 'Tailwind Pendorong (Meringankan Langkah)';
      windImpactClass = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      windComfortScore = 92;
    } else {
      windEffect = 'Crosswind Hembusan Kencang';
      windImpactClass = 'bg-sky-500/15 text-sky-300 border-sky-500/30';
      windComfortScore = 80;
    }
  }

  // Special urban / shelter check
  const routeName = (props.name || '').toLowerCase();
  const isUrbanSheltered = routeName.includes('malioboro') || routeName.includes('kota') || routeName.includes('tugu');
  if (isUrbanSheltered) {
    windEffect += ' • 🌳 Terlindung Gedung';
  }

  const overallComfortScore = Math.round((thermalComfortScore * 0.55) + (windComfortScore * 0.45));

  return {
    tempC,
    humidity,
    tempLevel,
    tempLabel,
    tempBadgeClass,
    windSpeed,
    windDeg,
    windCode: windDirObj.code,
    windArrow: windDirObj.arrow,
    windDirLabel: windDirObj.label,
    windFullStr: `${windDirObj.code} ${windDirObj.arrow} (${windDirObj.label})`,
    windEffect,
    windImpactClass,
    overallComfortScore,
    isUrbanSheltered,
    summaryBadgeText: `🌡️ ${tempC}°C • 💨 ${windSpeed} km/h ${windDirObj.code} ${windDirObj.arrow}`
  };
}

/**
 * AI Smart Route Recommender Algorithm
 * Analyzes saved routes against runner recovery & local weather forecast
 */
export function getSmartRouteRecommendation(savedRoutes = [], userRecovery = {}, currentWeather = {}, targetGoal = 'auto') {
  if (!savedRoutes || savedRoutes.length === 0) return null;

  const recoveryScore = userRecovery.score ?? 82; // 0-100
  const fatigueLevel = userRecovery.fatigue ?? 'Low'; // Low | Moderate | High
  const tempC = currentWeather.temp ?? 27; // °C
  const humidity = currentWeather.humidity ?? 75; // %
  const rainProb = currentWeather.rainProb ?? 10; // %
  const isHotWeather = tempC > 30 || (tempC > 28 && humidity > 80);
  const isRainy = rainProb > 50;

  const evaluatedRoutes = savedRoutes.map((routeObj) => {
    const props = routeObj.features?.[0]?.properties || {};
    const coords = routeObj.features?.[0]?.geometry?.coordinates || [];
    const distKm = parseFloat(props.distanceKm) || 0.1;
    const eleGain = parseFloat(props.elevationGain) || 0;
    const classification = classifyRoute(distKm, eleGain);
    const weatherBadge = computeRouteWeatherBadge(coords, props, currentWeather);

    let score = 70; // base match score
    const reasoningPoints = [];

    // 1. Recovery Score Weighting
    if (recoveryScore >= 80) {
      if (distKm >= 5 || eleGain >= 30) {
        score += 20;
        reasoningPoints.push(`Pemulihan optimal (${recoveryScore}%) cocok untuk rute ${distKm}km & elevasi +${eleGain}m.`);
      } else {
        score += 5;
        reasoningPoints.push(`Kondisi tubuh prima, rute aman untuk melatih ketahanan.`);
      }
    } else if (recoveryScore < 60 || fatigueLevel === 'High') {
      if (distKm <= 4 && eleGain < 20) {
        score += 25;
        reasoningPoints.push(`Pemulihan rendah (${recoveryScore}%). Rute datar & singkat ideal untuk Active Recovery.`);
      } else {
        score -= 30;
        reasoningPoints.push(`Tubuh perlu istirahat; rute ini terlalu tinggi elevasi (+${eleGain}m).`);
      }
    } else {
      // Moderate recovery 60-79
      if (distKm >= 3 && distKm <= 7 && eleGain < 40) {
        score += 18;
        reasoningPoints.push(`Pemulihan sedang (${recoveryScore}%). Rute ${distKm}km ini aman untuk ritme harian.`);
      }
    }

    // 2. Weather Adaptation Weighting (Temp & Wind)
    if (isHotWeather) {
      if (distKm <= 5 && eleGain < 25) {
        score += 15;
        reasoningPoints.push(`Suhu ${tempC}°C cukup hangat. Jarak ${distKm}km mencegah dehidrasi & heat stress.`);
      } else {
        score -= 20;
        reasoningPoints.push(`Suhu udara ${tempC}°C terik untuk jarak jauh.`);
      }
    } else if (tempC >= 20 && tempC <= 26 && !isRainy) {
      score += 10;
      reasoningPoints.push(`Suhu udara ${tempC}°C sangat sejuk & ideal.`);
    }

    // Add Wind reasoning
    reasoningPoints.push(`Angin ${weatherBadge.windSpeed} km/h dari ${weatherBadge.windDirLabel} (${weatherBadge.windCode} ${weatherBadge.windArrow}) memberikan ${weatherBadge.windEffect}.`);

    if (isRainy) {
      if (eleGain < 20) {
        score += 10;
        reasoningPoints.push(`Peluang hujan ${rainProb}%. Jalur datar meminimalisir risiko licin.`);
      } else {
        score -= 15;
        reasoningPoints.push(`Prediksi hujan; hindari tanjakan terjal.`);
      }
    }

    // 3. User Target Goal Override
    if (targetGoal === 'recovery') {
      if (distKm <= 3.5 && eleGain < 15) score += 20;
    } else if (targetGoal === 'hills') {
      if (eleGain >= 30) score += 25;
    } else if (targetGoal === 'endurance') {
      if (distKm >= 5) score += 20;
    }

    // Adjust score based on weather comfort score
    score += (weatherBadge.overallComfortScore - 80) * 0.25;

    // Clamp score
    const finalScore = Math.min(99, Math.max(45, Math.round(score)));

    return {
      routeObj,
      props,
      coords,
      classification,
      distKm,
      eleGain,
      weatherBadge,
      matchScore: finalScore,
      reasoning: reasoningPoints.join(' ') || `Rute seimbang untuk kebugaran harian Anda.`
    };
  });

  // Sort descending by match score
  evaluatedRoutes.sort((a, b) => b.matchScore - a.matchScore);

  const topPick = evaluatedRoutes[0];

  return {
    topPick,
    allEvaluated: evaluatedRoutes,
    contextSummary: {
      recoveryScore,
      fatigueLevel,
      tempC,
      humidity,
      rainProb,
      isHotWeather,
      isRainy
    }
  };
}

/**
 * Waypoint Annotation Presets & Icons
 */
export const ANNOTATION_PRESETS = [
  { id: 'water', label: 'Stasiun Air', icon: '💧', color: 'text-sky-500 bg-sky-50 border-sky-200' },
  { id: 'view', label: 'Pemandangan Indah', icon: '🌄', color: 'text-amber-500 bg-amber-50 border-amber-200' },
  { id: 'hill', label: 'Tanjakan Terjal', icon: '⛰️', color: 'text-orange-500 bg-orange-50 border-orange-200' },
  { id: 'rest', label: 'Bangku Istirahat', icon: '🪑', color: 'text-emerald-500 bg-emerald-50 border-emerald-200' },
  { id: 'sprint', label: 'Jalur Sprint', icon: '⚡', color: 'text-violet-500 bg-violet-50 border-violet-200' },
  { id: 'cafe', label: 'Kafe / Resto', icon: '☕', color: 'text-rose-500 bg-rose-50 border-rose-200' },
  { id: 'hazard', label: 'Area Waspada', icon: '⚠️', color: 'text-red-500 bg-red-50 border-red-200' }
];

export const DIFFICULTY_RATING_LABELS = {
  1: { label: 'Sangat Mudah', color: 'text-emerald-500', stars: '⭐☆☆☆☆' },
  2: { label: 'Sedang', color: 'text-sky-500', stars: '⭐⭐☆☆☆' },
  3: { label: 'Menantang', color: 'text-amber-500', stars: '⭐⭐⭐☆☆' },
  4: { label: 'Berat', color: 'text-orange-500', stars: '⭐⭐⭐⭐☆' },
  5: { label: 'Ekstrem', color: 'text-red-500', stars: '⭐⭐⭐⭐⭐' }
};
