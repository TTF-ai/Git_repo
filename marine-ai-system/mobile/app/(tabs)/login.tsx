import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, API_BASE } from '../../context/AuthContext';

const C = {
  primary: '#006a69',
  primaryLight: '#0ea5a4',
  onSurface: '#191c1e',
  onSurfaceVariant: '#3d4949',
  surface: '#ffffff',
  surfaceAlt: '#f4f6f8',
  danger: '#ba1a1a',
  border: '#e0e5e5',
};

type Mode = 'login' | 'signup';

export default function AccountScreen() {
  const { token, username, role, login, logout } = useAuth();
  const [mode, setMode] = useState<Mode>('login');

  // Form state
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof typeof form) => (val: string) =>
    setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    setError(null);
    if (!form.username.trim() || !form.password.trim()) {
      setError('Username and password are required.');
      return;
    }
    if (mode === 'signup') {
      if (!form.email.trim()) { setError('Email is required.'); return; }
      if (form.password !== form.confirmPassword) {
        setError('Passwords do not match.'); return;
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters.'); return;
      }
    }

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/login' : '/signup';
      const cleanUsername = form.username.trim();
      const body =
        mode === 'login'
          ? { username: cleanUsername, password: form.password }
          : {
              username: cleanUsername,
              email: form.email.trim(),
              password: form.password,
              role: 'fisherman', // fishermen using mobile app
            };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else if (mode === 'login' && data.access_token) {
        await login(data.access_token, form.username, data.role || 'fisherman');
      } else if (mode === 'signup' && data.message) {
        Alert.alert('Account Created', 'Your account has been created. Please log in.', [
          { text: 'OK', onPress: () => { setMode('login'); setForm(f => ({ ...f, email: '', password: '', confirmPassword: '' })); } },
        ]);
      } else {
        setError('Unexpected response from server.');
      }
    } catch (err: any) {
      console.error("Login Error: ", err);
      setError(`Network error: ${err.message || 'Cannot reach server'}`);
    } finally {
      setLoading(false);
    }
  };

  // ── Already logged in – show profile ──────────────────────────────────────
  if (token) {
    return (
      <View style={styles.profileContainer}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={48} color={C.primary} />
        </View>
        <Text style={styles.profileName}>{username}</Text>
        <View style={[styles.roleBadge, { backgroundColor: '#e0f2f1' }]}>
          <Ionicons name="boat" size={13} color={C.primary} style={{ marginRight: 4 }} />
          <Text style={styles.roleText}>{(role || 'fisherman').replace('_', ' ').toUpperCase()}</Text>
        </View>

        <View style={styles.infoBlock}>
          <InfoRow icon="water" label="Region" value="Karavali Coast, Karnataka" />
          <InfoRow icon="shield-checkmark" label="Auth" value="JWT Authenticated" />
          <InfoRow icon="notifications" label="Alerts" value="Coast Guard Alerts Active" />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={18} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Auth Form ──────────────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: C.surfaceAlt }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Ionicons name="water" size={32} color="#fff" />
          </View>
          <Text style={styles.appName}>OceanAI</Text>
          <Text style={styles.tagline}>Karavali Marine Intelligence</Text>
        </View>

        {/* Tab switch */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, mode === 'login' && styles.activeTab]}
            onPress={() => { setMode('login'); setError(null); }}
          >
            <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, mode === 'signup' && styles.activeTab]}
            onPress={() => { setMode('signup'); setError(null); }}
          >
            <Text style={[styles.tabText, mode === 'signup' && styles.activeTabText]}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {/* Card */}
        <View style={styles.card}>
          {/* Username */}
          <Text style={styles.fieldLabel}>USERNAME</Text>
          <View style={styles.inputRow}>
            <Ionicons name="person-outline" size={18} color="#aaa" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter username"
              placeholderTextColor="#bbb"
              value={form.username}
              onChangeText={update('username')}
              autoCapitalize="none"
            />
          </View>

          {/* Email (signup only) */}
          {mode === 'signup' && (
            <>
              <Text style={styles.fieldLabel}>EMAIL</Text>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={18} color="#aaa" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="name@email.com"
                  placeholderTextColor="#bbb"
                  value={form.email}
                  onChangeText={update('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </>
          )}

          {/* Password */}
          <Text style={styles.fieldLabel}>PASSWORD</Text>
          <View style={styles.inputRow}>
            <Ionicons name="lock-closed-outline" size={18} color="#aaa" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Enter password"
              placeholderTextColor="#bbb"
              value={form.password}
              onChangeText={update('password')}
              secureTextEntry={!showPw}
            />
            <TouchableOpacity onPress={() => setShowPw(p => !p)} style={{ paddingHorizontal: 8 }}>
              <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={18} color="#aaa" />
            </TouchableOpacity>
          </View>

          {/* Confirm Password (signup only) */}
          {mode === 'signup' && (
            <>
              <Text style={styles.fieldLabel}>CONFIRM PASSWORD</Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={18} color="#aaa" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Re-enter password"
                  placeholderTextColor="#bbb"
                  value={form.confirmPassword}
                  onChangeText={update('confirmPassword')}
                  secureTextEntry={!showCPw}
                />
                <TouchableOpacity onPress={() => setShowCPw(p => !p)} style={{ paddingHorizontal: 8 }}>
                  <Ionicons name={showCPw ? 'eye-off-outline' : 'eye-outline'} size={18} color="#aaa" />
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Error */}
          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={14} color={C.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && { opacity: 0.65 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons
                  name={mode === 'login' ? 'log-in-outline' : 'person-add-outline'}
                  size={18}
                  color="#fff"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.submitText}>
                  {mode === 'login' ? 'Login' : 'Create Account'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Switch mode */}
          <TouchableOpacity
            onPress={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setError(null); }}
            style={{ marginTop: 16, alignItems: 'center' }}
          >
            <Text style={styles.switchText}>
              {mode === 'login'
                ? "Don't have an account? Sign Up"
                : 'Already have an account? Login'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={16} color={C.primary} style={{ marginRight: 10 }} />
      <View>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 40 },

  // Header
  header: { alignItems: 'center', paddingTop: 60, paddingBottom: 24 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, shadowColor: C.primary, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8,
  },
  appName: { fontSize: 28, fontWeight: '800', color: C.onSurface, letterSpacing: -0.5 },
  tagline: { fontSize: 13, color: C.onSurfaceVariant, fontWeight: '500', marginTop: 4 },

  // Tabs
  tabRow: {
    flexDirection: 'row', marginHorizontal: 24, marginBottom: 8,
    backgroundColor: '#e6edec', borderRadius: 14, padding: 4,
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 14, fontWeight: '600', color: C.onSurfaceVariant },
  activeTabText: { color: C.primary, fontWeight: '700' },

  // Card
  card: {
    backgroundColor: '#fff', marginHorizontal: 24, borderRadius: 20,
    padding: 24, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 16, elevation: 4,
  },
  fieldLabel: {
    fontSize: 10, fontWeight: '700', color: C.onSurfaceVariant,
    letterSpacing: 1, marginBottom: 6, marginTop: 12,
  },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f4f6f8', borderRadius: 12,
    borderWidth: 1, borderColor: C.border, paddingHorizontal: 12,
  },
  inputIcon: { marginRight: 8 },
  input: {
    flex: 1, paddingVertical: 13, fontSize: 15,
    fontWeight: '600', color: C.onSurface,
  },

  // Error
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#fff0f0', borderRadius: 10, padding: 10,
    borderWidth: 1, borderColor: '#fca5a5', marginTop: 12,
  },
  errorText: { color: C.danger, fontSize: 12, fontWeight: '600', flex: 1 },

  // Submit
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.primary, paddingVertical: 15, borderRadius: 14,
    marginTop: 20,
    shadowColor: C.primary, shadowOpacity: 0.35, shadowRadius: 10, elevation: 5,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  switchText: { fontSize: 13, color: C.primaryLight, fontWeight: '600' },

  footer: {
    textAlign: 'center', fontSize: 10, color: '#aaa',
    fontWeight: '500', marginTop: 24, paddingHorizontal: 32,
  },

  // Profile (logged in)
  profileContainer: {
    flex: 1, backgroundColor: C.surfaceAlt,
    alignItems: 'center', paddingTop: 80, paddingHorizontal: 24,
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
  },
  roleText: { fontSize: 11, fontWeight: '700', color: C.primary, letterSpacing: 0.5 },
  infoBlock: {
    width: '100%', backgroundColor: '#fff', borderRadius: 16,
    padding: 16, marginTop: 28,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#f0f0f0' },
  infoLabel: { fontSize: 10, color: C.onSurfaceVariant, fontWeight: '600', letterSpacing: 0.5 },
  infoValue: { fontSize: 13, color: C.onSurface, fontWeight: '700', marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: C.danger, paddingVertical: 14, paddingHorizontal: 36,
    borderRadius: 14, marginTop: 28,
  },
  logoutText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});