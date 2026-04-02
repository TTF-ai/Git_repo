import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

// Karnataka Coastline – real approximate coordinates mapped to SVG viewBox 0 0 600 800
// Lat range: 12.5°N – 15.0°N  (2.5 deg → 800px)
// Lon range: 74.0°E – 75.5°E  (1.5 deg → 600px)
// x = (lon - 74.0) / 1.5 * 600
// y = (15.0 - lat) / 2.5 * 800

const toXY = (lon, lat) => ({
  x: ((lon - 74.0) / 1.5) * 600,
  y: ((15.0 - lat) / 2.5) * 800,
});

// Key coastal cities of Karavali Karnataka
const CITIES = [
  { name: 'Karwar', lon: 74.12, lat: 14.81, major: true },
  { name: 'Ankola', lon: 74.30, lat: 14.67, major: false },
  { name: 'Kumta', lon: 74.42, lat: 14.43, major: false },
  { name: 'Honavar', lon: 74.44, lat: 14.28, major: false },
  { name: 'Murudeshwar', lon: 74.48, lat: 14.09, major: false },
  { name: 'Bhatkal', lon: 74.56, lat: 13.97, major: false },
  { name: 'Kundapur', lon: 74.69, lat: 13.62, major: false },
  { name: 'Udupi', lon: 74.75, lat: 13.34, major: true },
  { name: 'Mangaluru', lon: 74.86, lat: 12.87, major: true },
  { name: 'Kasaragod', lon: 74.99, lat: 12.52, major: false },
];

// Approximate Karnataka coastline polygon (land mass, simplified)
// Going north to south along coast, then inland (east), back north
const COASTLINE_POINTS = [
  [74.06, 15.0], [74.12, 14.90], [74.10, 14.82], [74.14, 14.72],
  [74.26, 14.68], [74.32, 14.58], [74.38, 14.50], [74.42, 14.43],
  [74.40, 14.35], [74.44, 14.28], [74.46, 14.18], [74.48, 14.09],
  [74.52, 14.00], [74.56, 13.97], [74.60, 13.88], [74.64, 13.78],
  [74.66, 13.70], [74.69, 13.62], [74.72, 13.52], [74.74, 13.42],
  [74.75, 13.34], [74.78, 13.24], [74.80, 13.12], [74.86, 12.87],
  [74.92, 12.72], [74.99, 12.52],
  // Eastern border (inland) going back north
  [75.50, 12.52], [75.50, 15.0],
].map(([lon, lat]) => {
  const { x, y } = toXY(lon, lat);
  return `${x},${y}`;
}).join(' ');

// Sea zone rectangles (approximate)
const ZONES = [
  {
    id: 'fishing_a',
    label: 'Fishing Zone A',
    color: '#0ea5e9',
    opacity: 0.25,
    points: [[73.5, 14.9], [74.1, 14.9], [74.05, 14.5], [73.5, 14.5]],
    status: 'Safe',
  },
  {
    id: 'fishing_b',
    label: 'Fishing Zone B',
    color: '#22c55e',
    opacity: 0.25,
    points: [[73.4, 14.1], [74.15, 13.8], [74.1, 13.4], [73.4, 13.4]],
    status: 'Active',
  },
  {
    id: 'restricted',
    label: 'Restricted Zone',
    color: '#ef4444',
    opacity: 0.3,
    points: [[73.5, 13.05], [74.15, 13.0], [74.1, 12.6], [73.5, 12.6]],
    status: 'Restricted',
  },
];

// Vessel positions (in lon/lat)
const VESSELS = [
  { id: 1, name: 'KA-Patrol-01', lon: 73.82, lat: 14.70, type: 'Security' },
  { id: 2, name: 'KA-Fisher-12', lon: 73.65, lat: 13.95, type: 'Fishing' },
  { id: 3, name: 'KA-Research-3', lon: 73.75, lat: 13.30, type: 'Science' },
  { id: 4, name: 'KA-Cargo-07', lon: 73.95, lat: 12.80, type: 'Cargo' },
];

const VESSEL_COLORS = {
  Security: '#3b82f6',
  Fishing: '#22c55e',
  Science: '#a855f7',
  Cargo: '#f97316',
};

export default function MarineMap() {
  const { showToast, isDark } = useApp();
  const [layers, setLayers] = useState({ zones: true, vessels: true, cities: true });
  const [activeZone, setActiveZone] = useState(null);
  const [activeVessel, setActiveVessel] = useState(null);
  const [opacity, setOpacity] = useState(70);

  const toggleLayer = (l) => setLayers(prev => ({ ...prev, [l]: !prev[l] }));

  return (
    <div className="h-full w-full relative overflow-hidden bg-surface flex flex-col">

      {/* Top info bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-5 py-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-full shadow-lg border border-white/40 dark:border-slate-800/40">
        <span className="material-symbols-outlined text-teal-600 text-base">location_on</span>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest">Karavali Coast, Karnataka — Arabian Sea</span>
        <span className="px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-400 text-[10px] font-bold">LIVE</span>
      </div>

      {/* Main map area */}
      <div className="flex flex-1 overflow-hidden">

        {/* --- LEFT PANEL: Layers --- */}
        <div className="absolute top-16 left-4 z-20 w-60">
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/40 dark:border-slate-800/40">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-3">Map Layers</p>
            {[
              { key: 'zones', icon: 'layers', label: 'Sea Zones' },
              { key: 'vessels', icon: 'sailing', label: 'Vessels' },
              { key: 'cities', icon: 'location_city', label: 'Cities' },
            ].map(({ key, icon, label }) => (
              <div key={key} onClick={() => toggleLayer(key)} className="flex items-center justify-between py-2 cursor-pointer">
                <div className="flex items-center gap-2 text-sm text-on-surface">
                  <span className="material-symbols-outlined text-base text-teal-600">{icon}</span>
                  <span className="font-medium">{label}</span>
                </div>
                <div className={`w-9 h-5 rounded-full relative transition-colors ${layers[key] ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${layers[key] ? 'left-4' : 'left-0.5'}`} />
                </div>
              </div>
            ))}
            <div className="mt-3 pt-3 border-t border-slate-200/50 dark:border-slate-700/50">
              <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Zone Opacity</p>
              <input type="range" min="20" max="100" value={opacity}
                onChange={e => setOpacity(+e.target.value)}
                className="w-full accent-teal-600 h-1 cursor-pointer" />
            </div>
          </div>

          {/* Zone legend */}
          <div className="mt-3 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/40 dark:border-slate-800/40">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2">Zone Legend</p>
            {ZONES.map(z => (
              <div key={z.id} className="flex items-center gap-2 py-1">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ background: z.color }} />
                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">{z.label}</span>
                <span className={`ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                  z.status === 'Restricted' ? 'bg-red-100 text-red-600' :
                  z.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                }`}>{z.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* --- SVG MAP --- */}
        <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-sky-100 dark:bg-sky-950">

          {/* Ocean depth gradient background */}
          <div className="absolute inset-0" style={{
            background: isDark
              ? 'radial-gradient(ellipse at 30% 50%, #0c2d4d 0%, #061629 100%)'
              : 'radial-gradient(ellipse at 30% 50%, #bae6fd 0%, #7dd3fc 40%, #38bdf8 100%)'
          }} />

          <svg
            viewBox="0 0 600 800"
            className="h-full w-auto max-h-full relative z-10"
            style={{ filter: isDark ? 'brightness(0.85) contrast(1.1)' : 'none' }}
          >
            <defs>
              <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={isDark ? '#1e3a2f' : '#86efac'} />
                <stop offset="100%" stopColor={isDark ? '#14532d' : '#4ade80'} />
              </linearGradient>
              <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={isDark ? '#0c4a6e' : '#bae6fd'} />
                <stop offset="100%" stopColor={isDark ? '#082f49' : '#38bdf8'} />
              </linearGradient>
              <filter id="shadow">
                <feDropShadow dx="2" dy="2" stdDeviation="4" floodColor="#00000033" />
              </filter>
            </defs>

            {/* Sea base */}
            <rect x="0" y="0" width="600" height="800" fill="url(#seaGrad)" />

            {/* Sea zone overlays */}
            {layers.zones && ZONES.map(zone => {
              const pts = zone.points.map(([lon, lat]) => {
                const { x, y } = toXY(lon, lat);
                return `${x},${y}`;
              }).join(' ');
              return (
                <polygon
                  key={zone.id}
                  points={pts}
                  fill={zone.color}
                  fillOpacity={zone.opacity * (opacity / 100) * 1.4}
                  stroke={zone.color}
                  strokeWidth="1.5"
                  strokeOpacity="0.6"
                  className="cursor-pointer transition-all hover:fill-opacity-50"
                  onClick={() => {
                    setActiveZone(zone);
                    showToast(`${zone.label} — Status: ${zone.status}`, 'info');
                  }}
                />
              );
            })}

            {/* Karnataka land mass */}
            <polygon
              points={COASTLINE_POINTS}
              fill="url(#landGrad)"
              stroke={isDark ? '#166534' : '#15803d'}
              strokeWidth="1.5"
              filter="url(#shadow)"
            />

            {/* Coastline highlight line */}
            <polyline
              points={[
                [74.06, 15.0], [74.12, 14.90], [74.10, 14.82], [74.14, 14.72],
                [74.26, 14.68], [74.32, 14.58], [74.38, 14.50], [74.42, 14.43],
                [74.40, 14.35], [74.44, 14.28], [74.46, 14.18], [74.48, 14.09],
                [74.52, 14.00], [74.56, 13.97], [74.60, 13.88], [74.64, 13.78],
                [74.66, 13.70], [74.69, 13.62], [74.72, 13.52], [74.74, 13.42],
                [74.75, 13.34], [74.78, 13.24], [74.80, 13.12], [74.86, 12.87],
                [74.92, 12.72], [74.99, 12.52],
              ].map(([lon, lat]) => {
                const { x, y } = toXY(lon, lat);
                return `${x},${y}`;
              }).join(' ')}
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="2"
              strokeOpacity="0.7"
              strokeDasharray="6,4"
            />

            {/* City markers */}
            {layers.cities && CITIES.map(city => {
              const { x, y } = toXY(city.lon, city.lat);
              return (
                <g key={city.name}
                  className="cursor-pointer"
                  onClick={() => showToast(`${city.name} — Karavali Coast`, 'info')}>
                  <circle cx={x} cy={y} r={city.major ? 7 : 4}
                    fill={city.major ? '#f59e0b' : '#fde68a'}
                    stroke={city.major ? '#d97706' : '#f59e0b'}
                    strokeWidth="1.5" />
                  {city.major && (
                    <circle cx={x} cy={y} r="12"
                      fill="#f59e0b" fillOpacity="0.15"
                      stroke="#f59e0b" strokeWidth="1" strokeOpacity="0.4"
                      className="animate-ping" style={{ animationDuration: '3s' }} />
                  )}
                  <text x={x + (city.major ? 10 : 7)} y={y + 4}
                    fontSize={city.major ? '11' : '9'}
                    fontWeight={city.major ? '700' : '500'}
                    fill={isDark ? '#fef3c7' : '#78350f'}
                    stroke={isDark ? '#082f49' : 'white'}
                    strokeWidth="3"
                    paintOrder="stroke"
                  >{city.name}</text>
                </g>
              );
            })}

            {/* Vessel markers */}
            {layers.vessels && VESSELS.map(vessel => {
              const { x, y } = toXY(vessel.lon, vessel.lat);
              const color = VESSEL_COLORS[vessel.type];
              return (
                <g key={vessel.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setActiveVessel(vessel);
                    showToast(`${vessel.name} (${vessel.type})`, 'info');
                  }}>
                  <circle cx={x} cy={y} r="10" fill={color} fillOpacity="0.2"
                    stroke={color} strokeWidth="1" className="animate-ping"
                    style={{ animationDuration: '2.5s' }} />
                  <circle cx={x} cy={y} r="5" fill={color} stroke="white" strokeWidth="1.5" />
                  <text x={x + 9} y={y + 4}
                    fontSize="8" fontWeight="600"
                    fill={isDark ? '#e2e8f0' : '#1e293b'}
                    stroke={isDark ? '#082f49' : 'white'}
                    strokeWidth="2.5" paintOrder="stroke"
                  >{vessel.name}</text>
                </g>
              );
            })}

            {/* Compass rose */}
            <g transform="translate(540,60)">
              <circle cx="0" cy="0" r="22" fill="white" fillOpacity="0.15" stroke="white" strokeOpacity="0.3" strokeWidth="1" />
              <text x="0" y="-10" textAnchor="middle" fontSize="11" fontWeight="bold" fill="white" fillOpacity="0.8">N</text>
              <text x="0" y="15" textAnchor="middle" fontSize="8" fill="white" fillOpacity="0.5">S</text>
              <text x="14" y="4" textAnchor="middle" fontSize="8" fill="white" fillOpacity="0.5">E</text>
              <text x="-14" y="4" textAnchor="middle" fontSize="8" fill="white" fillOpacity="0.5">W</text>
              <polygon points="0,-18 3,-5 0,-8 -3,-5" fill="white" fillOpacity="0.8" />
              <polygon points="0,18 3,5 0,8 -3,5" fill="white" fillOpacity="0.3" />
            </g>

            {/* Scale bar */}
            <g transform="translate(30,770)">
              <rect x="0" y="0" width="100" height="6" fill="none" stroke="white" strokeOpacity="0.5" strokeWidth="1" />
              <rect x="0" y="0" width="50" height="6" fill="white" fillOpacity="0.5" />
              <text x="0" y="18" fontSize="9" fill="white" fillOpacity="0.7">0</text>
              <text x="45" y="18" fontSize="9" fill="white" fillOpacity="0.7">50km</text>
              <text x="90" y="18" fontSize="9" fill="white" fillOpacity="0.7">100km</text>
            </g>

            {/* "Arabian Sea" label */}
            <text x="95" y="420" fontSize="16" fontWeight="700"
              fill={isDark ? '#7dd3fc' : '#0369a1'}
              fillOpacity="0.55"
              transform="rotate(-75, 95, 420)"
              style={{ userSelect: 'none' }}
            >ARABIAN SEA</text>

            {/* "Karnataka" label */}
            <text x="390" y="400" fontSize="13" fontWeight="700"
              fill={isDark ? '#86efac' : '#166534'}
              fillOpacity="0.7"
              style={{ userSelect: 'none' }}
            >KARNATAKA</text>
            <text x="375" y="418" fontSize="9" fontWeight="500"
              fill={isDark ? '#86efac' : '#166534'}
              fillOpacity="0.5"
              style={{ userSelect: 'none' }}
            >Western Ghats →</text>

            {/* Grid lines (lat/lon) */}
            {[12.5, 13.0, 13.5, 14.0, 14.5, 15.0].map(lat => {
              const { y } = toXY(74, lat);
              return (
                <g key={lat}>
                  <line x1="0" y1={y} x2="600" y2={y} stroke="white" strokeOpacity="0.08" strokeWidth="1" />
                  <text x="4" y={y - 3} fontSize="7" fill="white" fillOpacity="0.35">{lat}°N</text>
                </g>
              );
            })}
            {[74.0, 74.5, 75.0, 75.5].map(lon => {
              const { x } = toXY(lon, 15);
              return (
                <g key={lon}>
                  <line x1={x} y1="0" x2={x} y2="800" stroke="white" strokeOpacity="0.08" strokeWidth="1" />
                  <text x={x + 2} y="795" fontSize="7" fill="white" fillOpacity="0.35">{lon}°E</text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* --- RIGHT PANEL: Active info --- */}
        <div className="absolute top-16 right-4 z-20 w-64 space-y-3">
          {/* Stats */}
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/40 dark:border-slate-800/40">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-3">Live Overview</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Vessels', value: '4', icon: 'sailing', color: 'text-blue-600' },
                { label: 'Zones', value: '3', icon: 'layers', color: 'text-teal-600' },
                { label: 'Alerts', value: '1', icon: 'warning', color: 'text-red-500' },
                { label: 'Region', value: '650km²', icon: 'water', color: 'text-sky-600' },
              ].map(s => (
                <div key={s.label} className="bg-slate-50 dark:bg-slate-800 rounded-xl p-2.5 flex flex-col items-start">
                  <span className={`material-symbols-outlined text-lg ${s.color}`}>{s.icon}</span>
                  <span className="text-base font-extrabold text-on-surface">{s.value}</span>
                  <span className="text-[9px] text-slate-400 uppercase font-bold">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Active zone info */}
          {activeZone && (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/40 dark:border-slate-800/40">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-on-surface">{activeZone.label}</p>
                <button onClick={() => setActiveZone(null)}
                  className="text-slate-400 hover:text-slate-600">
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                activeZone.status === 'Restricted' ? 'bg-red-100 text-red-600' :
                activeZone.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
              }`}>{activeZone.status}</span>
            </div>
          )}

          {/* Active vessel info */}
          {activeVessel && (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/40 dark:border-slate-800/40">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-on-surface">{activeVessel.name}</p>
                <button onClick={() => setActiveVessel(null)}
                  className="text-slate-400 hover:text-slate-600">
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full"
                  style={{ background: VESSEL_COLORS[activeVessel.type] }} />
                <span className="text-xs text-slate-600 dark:text-slate-400">{activeVessel.type}</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {activeVessel.lon.toFixed(2)}°E, {activeVessel.lat.toFixed(2)}°N
              </p>
            </div>
          )}

          {/* AI Suggestion */}
          <div className="bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800/40 rounded-2xl p-4">
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className="material-symbols-outlined text-teal-600 text-sm">auto_awesome</span>
              <span className="text-[10px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">AI Advisory</span>
            </div>
            <p className="text-xs text-teal-900 dark:text-teal-200 font-medium leading-snug">
              Sea state calm along Mangaluru–Bhatkal corridor. Fishing advisory: Green zones open through 18:00 IST.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
