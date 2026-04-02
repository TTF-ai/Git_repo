import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';

const C = {
  primary: '#006a69',
  primaryLight: '#0ea5a4',
  onSurface: '#191c1e',
  onSurfaceVariant: '#3d4949',
  surface: '#ffffff',
  surfaceAlt: '#f4f6f8',
  danger: '#ba1a1a',
};

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon} size={18} color={C.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { username, role, logout } = useAuth();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.headerBg}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={48} color={C.primary} />
        </View>
        <Text style={styles.profileName}>{username || 'Fisherman'}</Text>
        <View style={styles.roleBadge}>
          <Ionicons name="boat" size={13} color={C.primary} style={{ marginRight: 4 }} />
          <Text style={styles.roleText}>{(role || 'fisherman').replace('_', ' ').toUpperCase()}</Text>
        </View>
      </View>

      {/* Info Cards */}
      <View style={styles.cardSection}>
        <Text style={styles.sectionTitle}>Account Details</Text>
        <View style={styles.card}>
          <InfoRow icon="water" label="Region" value="Karavali Coast, Karnataka" />
          <InfoRow icon="shield-checkmark" label="Authentication" value="JWT Secured" />
          <InfoRow icon="notifications" label="Alerts" value="Coast Guard Alerts Active" />
          <InfoRow icon="language" label="Language" value="ಕನ್ನಡ / English" />
        </View>
      </View>

      <View style={styles.cardSection}>
        <Text style={styles.sectionTitle}>App Features</Text>
        <View style={styles.card}>
          <InfoRow icon="map" label="Marine Map" value="Karavali Coastal SVG Map" />
          <InfoRow icon="sparkles" label="AI Assistant" value="Kannada Voice Support" />
          <InfoRow icon="warning" label="Safety Zones" value="Real-time Predictions" />
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        Karavali Marine Authority © 2024{'\n'}
        Highly Authorized System
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.surfaceAlt },
  content: { paddingBottom: 40 },

  headerBg: {
    alignItems: 'center', paddingTop: 60, paddingBottom: 32,
    backgroundColor: C.surface,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3,
  },
  avatarCircle: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: '#e0f2f1', alignItems: 'center', justifyContent: 'center',
    marginBottom: 16, borderWidth: 3, borderColor: C.primaryLight,
  },
  profileName: { fontSize: 26, fontWeight: '800', color: C.onSurface, letterSpacing: -0.3 },
  roleBadge: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14,
    paddingVertical: 6, borderRadius: 20, marginTop: 8,
    backgroundColor: '#e0f2f1',
  },
  roleText: { fontSize: 11, fontWeight: '700', color: C.primary, letterSpacing: 0.5 },

  cardSection: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: {
    fontSize: 11, fontWeight: '700', color: C.onSurfaceVariant,
    letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10, paddingLeft: 4,
  },
  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 4,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 10, elevation: 2,
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16,
    borderBottomWidth: 1, borderColor: '#f5f5f5',
  },
  infoIconWrap: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: '#e0f2f1',
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  infoLabel: { fontSize: 10, color: C.onSurfaceVariant, fontWeight: '600', letterSpacing: 0.4 },
  infoValue: { fontSize: 14, color: C.onSurface, fontWeight: '700', marginTop: 2 },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: C.danger, paddingVertical: 16, paddingHorizontal: 36,
    borderRadius: 16, marginTop: 32, marginHorizontal: 20,
    shadowColor: C.danger, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4,
  },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  footer: {
    textAlign: 'center', fontSize: 10, color: '#bbb',
    fontWeight: '500', marginTop: 24, lineHeight: 16,
  },
});
