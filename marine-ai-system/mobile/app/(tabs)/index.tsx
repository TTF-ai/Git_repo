import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE } from '../../context/AuthContext';
import * as Location from 'expo-location';

const C = {
  primary: '#006a69',
  primaryLight: '#0ea5a4',
  accent: '#00a368',
  onSurface: '#191c1e',
  onSurfaceVariant: '#3d4949',
  surface: '#ffffff',
  surfaceAlt: '#f4f6f8',
  danger: '#ba1a1a',
  warning: '#f59e0b',
};

export default function HomeScreen() {
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 12.3, lng: 80.2 });

  const getLocation = async () => {
    try {
      const { status: perm } = await Location.requestForegroundPermissionsAsync();
      if (perm !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
    } catch (err) {
      console.error('Location error:', err);
    }
  };

  const fetchPrediction = async (lat: number, lng: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng }),
      });
      const data = await res.json();
      setStatus(data.status);
    } catch (err) {
      console.error(err);
      setError('Backend not reachable');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

  useEffect(() => {
    fetchPrediction(coords.lat, coords.lng);
  }, [coords]);

  const getStatusColor = () => {
    if (status === 'danger') return C.danger;
    if (status === 'moderate') return C.warning;
    if (status === 'safe') return C.accent;
    return '#999';
  };

  const getStatusLabel = () => {
    if (status === 'danger') return 'DANGER';
    if (status === 'moderate') return 'MODERATE';
    if (status === 'safe') return 'SAFE';
    return 'UNKNOWN';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="water" size={24} color={C.primaryLight} />
          <Text style={styles.appTitle}>OceanAI</Text>
        </View>
        <View style={styles.avatar}>
          <Ionicons name="person" size={18} color={C.onSurfaceVariant} />
        </View>
      </View>

      {/* Greeting */}
      <Text style={styles.greeting}>Good Morning, Skipper</Text>
      <Text style={styles.subtitle}>Marine AI System • Live</Text>

      {/* Use Current Location Button */}
      <TouchableOpacity
        onPress={getLocation}
        style={styles.locationBtn}
      >
        <Ionicons name="locate" size={16} color={C.primary} />
        <Text style={styles.locationBtnText}>📍 Use Current Location</Text>
      </TouchableOpacity>

      {/* Vessel Safety Card — from backend */}
      <View style={[styles.safetyCard, { backgroundColor: loading ? '#999' : getStatusColor() }]}>
        <Ionicons name="boat" size={36} color="rgba(255,255,255,0.9)" style={{ marginBottom: 8 }} />
        <Text style={styles.safetyLabel}>VESSEL SAFETY NODE</Text>
        {loading ? (
          <ActivityIndicator size="large" color="#fff" style={{ marginVertical: 12 }} />
        ) : error ? (
          <>
            <Text style={styles.safetyStatus}>OFFLINE</Text>
            <Text style={styles.safetyDesc}>{error}</Text>
            <TouchableOpacity onPress={() => fetchPrediction(coords.lat, coords.lng)} style={styles.retryBtn}>
              <Text style={styles.retryText}>Tap to Retry</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.safetyStatus}>Status: {getStatusLabel()}</Text>
            <Text style={styles.safetyDesc}>
              {status === 'safe' && 'Local conditions are optimal for navigation.'}
              {status === 'moderate' && 'Moderate pollution detected. Exercise caution.'}
              {status === 'danger' && '⚠️ Dangerous pollution levels! Avoid this zone.'}
            </Text>
          </>
        )}
      </View>

      {/* Stats Row — from backend */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: loading ? '#999' : getStatusColor() }]}>
            {loading ? '...' : status ? status.toUpperCase() : '--'}
          </Text>
          <Text style={styles.statLabel}>ZONE STATUS</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: loading ? '#999' : getStatusColor() }]}>
            {loading ? '...' : status === 'danger' ? 'HIGH' : status === 'moderate' ? 'MED' : status === 'safe' ? 'LOW' : '--'}
          </Text>
          <Text style={styles.statLabel}>RISK LEVEL</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: loading ? '#999' : getStatusColor() }]}>
            {loading ? '...' : error ? 'OFF' : 'LIVE'}
          </Text>
          <Text style={styles.statLabel}>SOURCE</Text>
        </View>
      </View>

      {/* Mission Controls */}
      <Text style={styles.sectionTitle}>MISSION CONTROLS</Text>
      <View style={styles.controlsRow}>
        {[
          { icon: 'compass' as const, label: 'LIVE MAP', color: '#004d40' },
          { icon: 'warning' as const, label: 'ALERTS', color: '#f59e0b' },
          { icon: 'megaphone' as const, label: 'REPORT', color: '#d9534f' },
        ].map((ctrl, i) => (
          <TouchableOpacity key={i} style={styles.controlItem}>
            <View style={styles.controlIcon}>
              <Ionicons name={ctrl.icon} size={24} color={ctrl.color} />
            </View>
            <Text style={styles.controlLabel}>{ctrl.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Marine Insight */}
      <Text style={styles.sectionTitle}>MARINE INSIGHTS</Text>
      <View style={styles.insightCard}>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?q=80&w=800&auto=format&fit=crop' }}
          style={styles.insightImage}
        />
        <View style={styles.insightBody}>
          <Text style={styles.insightTitle}>
            Coral Health Monitoring: Zone B-12 showing signs of recovery.
          </Text>
          <Text style={styles.insightMeta}>Marine Intelligence • 2 hours ago</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { paddingBottom: 32 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 8,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  appTitle: { fontSize: 18, fontWeight: '700', color: C.onSurface, letterSpacing: -0.3 },
  avatar: {
    width: 34, height: 34, borderRadius: 17, backgroundColor: '#e6e8ea',
    alignItems: 'center', justifyContent: 'center',
  },
  greeting: {
    fontSize: 28, fontWeight: '800', color: C.onSurface,
    paddingHorizontal: 20, marginTop: 8, letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14, color: C.onSurfaceVariant, fontWeight: '500',
    paddingHorizontal: 20, marginBottom: 12,
  },

  // Location button
  locationBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginHorizontal: 20, marginBottom: 16,
    paddingVertical: 10, paddingHorizontal: 16,
    backgroundColor: '#e0f2f1', borderRadius: 12,
    alignSelf: 'flex-start',
  },
  locationBtnText: { color: C.primary, fontWeight: '700', fontSize: 13 },

  // Safety card
  safetyCard: {
    marginHorizontal: 20, borderRadius: 20, padding: 24,
    alignItems: 'center',
  },
  safetyLabel: {
    fontSize: 11, fontWeight: '700', letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.9)', marginBottom: 4,
  },
  safetyStatus: {
    fontSize: 32, fontWeight: '800', color: '#fff',
    marginVertical: 6, letterSpacing: -0.5,
  },
  safetyDesc: {
    fontSize: 14, color: 'rgba(255,255,255,0.85)',
    textAlign: 'center', lineHeight: 20, maxWidth: '85%',
  },
  retryBtn: {
    marginTop: 12, paddingVertical: 8, paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20,
  },
  retryText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Stats
  statsRow: {
    flexDirection: 'row', marginHorizontal: 20,
    marginTop: 16, gap: 10,
  },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 14,
    padding: 14, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: {
    fontSize: 9, fontWeight: '700', color: C.onSurfaceVariant,
    letterSpacing: 0.8, marginTop: 4,
  },

  // Section
  sectionTitle: {
    fontSize: 11, fontWeight: '700', letterSpacing: 1,
    color: C.onSurfaceVariant, textAlign: 'center',
    marginTop: 28, marginBottom: 16,
  },

  // Controls
  controlsRow: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 32, marginHorizontal: 20,
  },
  controlItem: { alignItems: 'center', gap: 10 },
  controlIcon: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  controlLabel: {
    fontSize: 10, fontWeight: '700', color: C.onSurfaceVariant, letterSpacing: 0.3,
  },

  // Insight
  insightCard: {
    marginHorizontal: 20, backgroundColor: '#fff', borderRadius: 16,
    overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.06,
    shadowRadius: 12, elevation: 3,
  },
  insightImage: { width: '100%', height: 140 },
  insightBody: { padding: 16 },
  insightTitle: {
    fontSize: 14, fontWeight: '700', color: C.onSurface,
    lineHeight: 20, marginBottom: 6,
  },
  insightMeta: { fontSize: 12, color: C.onSurfaceVariant, fontWeight: '500' },
});
