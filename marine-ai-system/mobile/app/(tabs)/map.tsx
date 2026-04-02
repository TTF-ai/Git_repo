import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Rect,
  Polygon,
  Polyline,
  Circle,
  Text as SvgText,
  G,
  Line
} from 'react-native-svg';
import { useAuth, API_BASE } from '../../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const C = {
  primary: '#006a69',
  primaryLight: '#0ea5a4',
  onSurface: '#191c1e',
  onSurfaceVariant: '#3d4949',
  danger: '#ba1a1a',
  warning: '#f59e0b',
  safe: '#006a69',
};

// Karnataka Coastline coordinates
const toXY = (lon: number, lat: number) => ({
  x: ((lon - 74.0) / 1.5) * 600,
  y: ((15.0 - lat) / 2.5) * 800,
});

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

const COASTLINE_POINTS_RAW = [
  [74.06, 15.0], [74.12, 14.90], [74.10, 14.82], [74.14, 14.72],
  [74.26, 14.68], [74.32, 14.58], [74.38, 14.50], [74.42, 14.43],
  [74.40, 14.35], [74.44, 14.28], [74.46, 14.18], [74.48, 14.09],
  [74.52, 14.00], [74.56, 13.97], [74.60, 13.88], [74.64, 13.78],
  [74.66, 13.70], [74.69, 13.62], [74.72, 13.52], [74.74, 13.42],
  [74.75, 13.34], [74.78, 13.24], [74.80, 13.12], [74.86, 12.87],
  [74.92, 12.72], [74.99, 12.52],
];

const COASTLINE_POINTS = [
  ...COASTLINE_POINTS_RAW,
  [75.50, 12.52], [75.50, 15.0],
].map(([lon, lat]) => {
  const { x, y } = toXY(lon, lat);
  return `${x},${y}`;
}).join(' ');

const COASTLINE_LINE = COASTLINE_POINTS_RAW.map(([lon, lat]) => {
  const { x, y } = toXY(lon, lat);
  return `${x},${y}`;
}).join(' ');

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

export default function MapScreen() {
  const { token, role } = useAuth();
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [layers, setLayers] = useState({ zones: true, vessels: true, cities: true });
  const [activeZone, setActiveZone] = useState<any>(null);

  const getLocationAndPredict = async () => {
    setLoading(true);
    setError(null);
    try {
      const { status: perm } = await Location.requestForegroundPermissionsAsync();
      if (perm !== 'granted') {
        setError('Location permission denied');
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setLocation(coords);

      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat: coords.latitude, lng: coords.longitude }),
      });
      const data = await res.json();
      setStatus(data.status);

      if (data.status === 'danger' && role !== 'coast_guard') {
        Alert.alert('⚠️ Warning', 'Dangerous pollution zone detected near your location!');
      }

    } catch (err) {
      console.error(err);
      setError('Backend not reachable');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLocationAndPredict();
  }, []);

  const getColor = () => {
    if (status === 'danger') return C.danger;
    if (status === 'moderate') return C.warning;
    if (status === 'safe') return C.safe;
    return '#999';
  };

  const getLabel = () => {
    if (status === 'danger') return 'Danger';
    if (status === 'moderate') return 'Mod';
    if (status === 'safe') return 'Safe';
    return 'Unk';
  };

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.topTitle}>Karavali Coast</Text>
          <Text style={styles.topSubtitle}>Regional Marine Map</Text>
        </View>
        <TouchableOpacity onPress={getLocationAndPredict} style={styles.refreshBtn}>
          <Ionicons name="refresh" size={18} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Layer Toggles */}
      <View style={styles.filterRow}>
        {(['zones', 'vessels', 'cities'] as const).map((l) => (
          <TouchableOpacity
            key={l}
            onPress={() => setLayers(prev => ({ ...prev, [l]: !prev[l] }))}
            style={[styles.filterChip, layers[l] && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, layers[l] && styles.filterTextActive]}>
              {l.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Map Area */}
      <View style={styles.mapArea}>
        <Svg width="100%" height="100%" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <SvgLinearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#bae6fd" />
              <Stop offset="1" stopColor="#38bdf8" />
            </SvgLinearGradient>
            <SvgLinearGradient id="landGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#86efac" />
              <Stop offset="1" stopColor="#4ade80" />
            </SvgLinearGradient>
          </Defs>

          {/* Sea */}
          <Rect x="0" y="0" width="600" height="800" fill="url(#seaGrad)" />

          {/* Zones */}
          {layers.zones && ZONES.map(z => {
            const pts = z.points.map(([lon, lat]) => {
              const { x, y } = toXY(lon, lat);
              return `${x},${y}`;
            }).join(' ');
            return (
              <Polygon
                key={z.id}
                points={pts}
                fill={z.color}
                fillOpacity={z.opacity}
                stroke={z.color}
                strokeWidth="2"
                strokeOpacity="0.8"
                onPress={() => {
                  setActiveZone(z);
                  setTimeout(() => setActiveZone(null), 3000);
                }}
              />
            );
          })}

          {/* Land */}
          <Polygon
            points={COASTLINE_POINTS}
            fill="url(#landGrad)"
            stroke="#15803d"
            strokeWidth="2"
          />

          {/* Coastline highlight line */}
          <Polyline
            points={COASTLINE_LINE}
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="3"
            strokeDasharray="8,6"
          />

          {/* Cities */}
          {layers.cities && CITIES.map(city => {
            const { x, y } = toXY(city.lon, city.lat);
            return (
              <G key={city.name}>
                <Circle cx={x} cy={y} r={city.major ? 9 : 5} fill={city.major ? '#f59e0b' : '#fde68a'} stroke="#d97706" strokeWidth="2" />
                <SvgText x={x + 12} y={y + 5} fontSize={city.major ? "12" : "10"} fontWeight={city.major ? "bold" : "600"} fill="#78350f">
                  {city.name}
                </SvgText>
              </G>
            );
          })}

          {/* Vessels */}
          {layers.vessels && VESSELS.map(v => {
            const { x, y } = toXY(v.lon, v.lat);
            const color = VESSEL_COLORS[v.type as keyof typeof VESSEL_COLORS] || '#fff';
            return (
              <G key={v.id}>
                <Circle cx={x} cy={y} r="14" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="1" />
                <Circle cx={x} cy={y} r="6" fill={color} stroke="#fff" strokeWidth="2" />
                <SvgText x={x + 10} y={y + 4} fontSize="10" fontWeight="bold" fill="#1e293b">
                  {v.name}
                </SvgText>
              </G>
            );
          })}

          {/* Scale bar */}
          <G x="30" y="770">
            <Rect x="0" y="0" width="100" height="6" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
            <Rect x="0" y="0" width="50" height="6" fill="rgba(255,255,255,0.7)" />
            <SvgText x="0" y="18" fontSize="10" fill="white">0</SvgText>
            <SvgText x="45" y="18" fontSize="10" fill="white">50km</SvgText>
            <SvgText x="90" y="18" fontSize="10" fill="white">100km</SvgText>
          </G>

          {/* Location Marker (Live) */}
          {location && !loading && status && (
            <G x={toXY(location.longitude, location.latitude).x} y={toXY(location.longitude, location.latitude).y}>
              <Circle cx="0" cy="0" r="22" fill={getColor()} fillOpacity="0.3" stroke={getColor()} strokeWidth="1" />
              <Circle cx="0" cy="0" r="8" fill={getColor()} stroke="#fff" strokeWidth="3" />
              <Rect x="-20" y="-30" width="40" height="16" rx="4" fill="rgba(15,23,42,0.9)" />
              <SvgText x="0" y="-19" fontSize="10" fontWeight="bold" fill="#fff" textAnchor="middle">
                {getLabel()}
              </SvgText>
            </G>
          )}
        </Svg>

        {/* Overlays / Popups */}
        {activeZone && (
          <View style={styles.zonePopup}>
            <Text style={styles.zoneLabel}>{activeZone.label}</Text>
            <Text style={[styles.zoneStatus, { color: activeZone.status === 'Restricted' ? C.danger : activeZone.status === 'Active' ? C.safe : C.primaryLight }]}>
              {activeZone.status}
            </Text>
          </View>
        )}

        {/* Stats Strip on top of map */}
        <View style={styles.overlayBar}>
          {loading ? (
            <ActivityIndicator color={C.primaryLight} />
          ) : error ? (
            <Text style={styles.errTxt}>OFFLINE</Text>
          ) : (
            <Text style={[styles.statTxt, { color: getColor() }]}>
              AI RISK: {status ? status.toUpperCase() : '--'}
            </Text>
          )}
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 12,
  },
  topTitle: { fontSize: 20, fontWeight: '800', color: C.onSurface, letterSpacing: -0.3 },
  topSubtitle: { fontSize: 12, fontWeight: '600', color: C.onSurfaceVariant },
  refreshBtn: {
    backgroundColor: C.primary, width: 36, height: 36,
    borderRadius: 18, alignItems: 'center', justifyContent: 'center',
  },

  filterRow: {
    flexDirection: 'row', paddingHorizontal: 16, gap: 10,
    marginBottom: 12,
  },
  filterChip: {
    flex: 1, paddingVertical: 8, borderRadius: 12,
    backgroundColor: '#e6e8ea', alignItems: 'center',
  },
  filterChipActive: { backgroundColor: C.primaryLight },
  filterText: { fontSize: 11, fontWeight: '700', color: C.onSurfaceVariant },
  filterTextActive: { color: '#fff' },

  mapArea: {
    flex: 1, marginHorizontal: 16, marginBottom: 16,
    borderRadius: 24, overflow: 'hidden', backgroundColor: '#bae6fd',
    position: 'relative',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 16, elevation: 4,
  },

  zonePopup: {
    position: 'absolute', top: 60, left: 16,
    backgroundColor: 'rgba(255,255,255,0.95)', padding: 12, borderRadius: 12,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  zoneLabel: { fontSize: 12, fontWeight: '700', color: C.onSurface },
  zoneStatus: { fontSize: 11, fontWeight: '800', marginTop: 2 },

  overlayBar: {
    position: 'absolute', top: 16, right: 16,
    backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 12,
    paddingVertical: 8, borderRadius: 12,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 3,
  },
  statTxt: { fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  errTxt: { fontSize: 12, fontWeight: '800', letterSpacing: 0.5, color: '#999' },
});
