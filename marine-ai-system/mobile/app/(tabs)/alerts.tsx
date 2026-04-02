import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, API_BASE } from '../../context/AuthContext';

const C = {
  primary: '#006a69',
  primaryLight: '#0ea5a4',
  onSurface: '#191c1e',
  onSurfaceVariant: '#3d4949',
  danger: '#ba1a1a',
  warning: '#f59e0b',
  success: '#00a368',
  surface: '#ffffff',
  surfaceAlt: '#f4f6f8',
};

interface Alert {
  id: number;
  title: string;
  message: string;
  severity: 'danger' | 'warning' | 'info';
  zone: string;
  sent_by: string;
  timestamp: string;
  read: boolean;
}

const SEVERITY_CONFIG = {
  danger: { color: C.danger, bg: '#fff0f0', border: '#fca5a5', icon: 'warning' as const, label: 'DANGER' },
  warning: { color: C.warning, bg: '#fffbeb', border: '#fcd34d', icon: 'alert-circle' as const, label: 'WARNING' },
  info: { color: C.primaryLight, bg: '#e0f7fa', border: '#b2dfdb', icon: 'information-circle' as const, label: 'INFO' },
};

// Mock alerts fallback when backend is offline
const MOCK_ALERTS: Alert[] = [
  {
    id: 1,
    title: '⚠️ High Wave Alert – Zone B-7',
    message: 'Waves exceeding 3.5m near Udupi coast. All vessels advised to return to port immediately.',
    severity: 'danger',
    zone: 'Zone B-7, Udupi',
    sent_by: 'Coast Guard Station – Mangaluru',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    read: false,
  },
  {
    id: 2,
    title: '🔶 Restricted Fishing Zone Active',
    message: 'Zone A-3 near Karwar restricted for next 48 hours due to naval exercise. Stay clear.',
    severity: 'warning',
    zone: 'Zone A-3, Karwar',
    sent_by: 'Fisheries Department Karnataka',
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    read: false,
  },
  {
    id: 3,
    title: '✅ Zone C-5 Re-opened',
    message: 'Pollution levels cleared in Zone C-5 near Bhatkal. Fishing permitted from 06:00 IST.',
    severity: 'info',
    zone: 'Zone C-5, Bhatkal',
    sent_by: 'Marine Biologist Unit',
    timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
    read: true,
  },
  {
    id: 4,
    title: '⚠️ Cyclone Watch – Karavali Region',
    message: 'IMD has issued a cyclone watch for the Karavali coast. Fishermen advised not to venture into the sea.',
    severity: 'danger',
    zone: 'All Zones',
    sent_by: 'Coast Guard HQ – Karwar',
    timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
    read: true,
  },
];

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AlertsScreen() {
  const { token } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'danger' | 'warning' | 'info'>('all');

  const fetchAlerts = useCallback(async () => {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/alerts`, { headers });
      const data = await res.json();
      if (Array.isArray(data)) {
        setAlerts(data);
      } else {
        setAlerts(MOCK_ALERTS); // fallback
      }
    } catch {
      setAlerts(MOCK_ALERTS); // offline fallback
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAlerts();
    // Poll for new alerts every 30 seconds
    const interval = setInterval(fetchAlerts, 30000);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAlerts();
  };

  const markRead = (id: number) => {
    setAlerts(a => a.map(al => al.id === id ? { ...al, read: true } : al));
  };

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);
  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Coast Guard Alerts</Text>
          <Text style={styles.headerSubtitle}>Karavali Marine Authority</Text>
        </View>
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {(['all', 'danger', 'warning', 'info'] as const).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, filter === f && styles.activeChip]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.chipText, filter === f && styles.activeChipText]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={C.primary} />
          <Text style={styles.loadingText}>Fetching alerts...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={i => i.id.toString()}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="checkmark-circle" size={48} color={C.success} />
              <Text style={styles.emptyText}>No alerts in this category</Text>
            </View>
          }
          renderItem={({ item }) => {
            const cfg = SEVERITY_CONFIG[item.severity];
            return (
              <TouchableOpacity
                style={[
                  styles.alertCard,
                  { borderLeftColor: cfg.color, backgroundColor: item.read ? '#fff' : cfg.bg },
                ]}
                onPress={() => markRead(item.id)}
                activeOpacity={0.85}
              >
                <View style={styles.alertHeader}>
                  <View style={[styles.severityBadge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
                    <Ionicons name={cfg.icon} size={12} color={cfg.color} />
                    <Text style={[styles.severityText, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                  {!item.read && <View style={styles.unreadDot} />}
                  <Text style={styles.timeText}>{timeAgo(item.timestamp)}</Text>
                </View>

                <Text style={styles.alertTitle}>{item.title}</Text>
                <Text style={styles.alertMessage}>{item.message}</Text>

                <View style={styles.alertFooter}>
                  <View style={styles.footerItem}>
                    <Ionicons name="location" size={12} color={C.onSurfaceVariant} />
                    <Text style={styles.footerText}>{item.zone}</Text>
                  </View>
                  <View style={styles.footerItem}>
                    <Ionicons name="shield" size={12} color={C.onSurfaceVariant} />
                    <Text style={styles.footerText}>{item.sent_by}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.surfaceAlt },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 12,
    backgroundColor: C.primary,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  headerSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '500', marginTop: 2 },
  badge: {
    backgroundColor: C.danger, width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '800' },

  filterRow: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 16,
    paddingVertical: 12, backgroundColor: '#fff',
    borderBottomWidth: 1, borderColor: '#e6edec',
  },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, backgroundColor: '#f0f4f4',
    borderWidth: 1, borderColor: '#e0e5e5',
  },
  activeChip: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: C.onSurfaceVariant },
  activeChipText: { color: '#fff' },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  loadingText: { marginTop: 12, color: C.onSurfaceVariant, fontWeight: '500' },
  emptyText: { marginTop: 12, fontSize: 15, color: C.onSurfaceVariant, fontWeight: '600' },

  alertCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    marginBottom: 12, borderLeftWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  alertHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  severityBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 10, borderWidth: 1,
  },
  severityText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.danger },
  timeText: { marginLeft: 'auto', fontSize: 11, color: C.onSurfaceVariant, fontWeight: '500' },

  alertTitle: { fontSize: 14, fontWeight: '700', color: C.onSurface, marginBottom: 6, lineHeight: 20 },
  alertMessage: { fontSize: 13, color: C.onSurfaceVariant, lineHeight: 19, marginBottom: 12 },

  alertFooter: { borderTopWidth: 1, borderColor: '#f0f0f0', paddingTop: 10, gap: 4 },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  footerText: { fontSize: 11, color: C.onSurfaceVariant, fontWeight: '500' },
});
