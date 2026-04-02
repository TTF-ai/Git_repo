import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import { API_BASE } from '../../context/AuthContext';
// expo-speech-recognition only works in a dev/production build, not Expo Go
// We load it safely so the screen doesn't crash
let ExpoSpeechRecognitionModule: any = null;
let useSpeechRecognitionEvent: any = (event: string, cb: any) => {};
try {
  const mod = require('expo-speech-recognition');
  ExpoSpeechRecognitionModule = mod.ExpoSpeechRecognitionModule;
  useSpeechRecognitionEvent = mod.useSpeechRecognitionEvent;
} catch {
  // Running in Expo Go — voice input unavailable
}

// API_BASE imported from AuthContext above

const C = {
  primary: '#006a69',
  primaryLight: '#0ea5a4',
  onSurface: '#191c1e',
  onSurfaceVariant: '#3d4949',
  danger: '#ba1a1a',
  warning: '#f59e0b',
  safe: '#006a69',
};

export default function AIScreen() {
  const [lat, setLat] = useState('12.3');
  const [lng, setLng] = useState('80.2');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // ── STT: Speech Recognition Events ──────────────────────────────────────
  useSpeechRecognitionEvent('result', ({ results }: { results: Array<{ transcript: string }> }) => {
    if (results && results.length > 0) {
      setAiQuery(results[0]?.transcript || '');
    }
  });

  useSpeechRecognitionEvent('end', () => {
    setIsListening(false);
  });

  useSpeechRecognitionEvent('error', () => {
    setIsListening(false);
  });

  const startListening = async () => {
    if (!ExpoSpeechRecognitionModule) {
      alert('Voice input requires a development build. Running in Expo Go — use text input instead.');
      return;
    }
    try {
      const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!granted) {
        alert('Microphone permission is required for voice input');
        return;
      }
      setIsListening(true);
      setAiQuery('');
      ExpoSpeechRecognitionModule.start({
        lang: 'kn-IN',
        interimResults: true,
        maxAlternatives: 1,
      });
    } catch (err) {
      console.error('STT error:', err);
      setIsListening(false);
      alert('Speech recognition not available on this device');
    }
  };

  const stopListening = () => {
    ExpoSpeechRecognitionModule?.stop();
    setIsListening(false);
  };

  // ── TTS: Speak in Kannada ───────────────────────────────────────────────
  const speakKannada = (text: string) => {
    setIsSpeaking(true);
    Speech.speak(text, {
      language: 'kn-IN',
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const stopSpeaking = () => {
    Speech.stop();
    setIsSpeaking(false);
  };

  // ── GPS Location ────────────────────────────────────────────────────────
  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Location permission denied');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLat(loc.coords.latitude.toString());
      setLng(loc.coords.longitude.toString());
    } catch (err) {
      console.error(err);
      alert('Error getting location');
    }
  };

  // ── AI Prediction ──────────────────────────────────────────────────────
  const runPrediction = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat: parseFloat(lat), lng: parseFloat(lng) }),
      });
      const data = await res.json();
      setResult(data.status);

      // Speak result in Kannada
      if (data.status === 'safe') {
        speakKannada('ಇದು ಸುರಕ್ಷಿತ ಪ್ರದೇಶವಾಗಿದೆ. ಮೀನುಗಾರಿಕೆ ಮಾಡಬಹುದು.');
      } else if (data.status === 'moderate') {
        speakKannada('ಈ ಪ್ರದೇಶ ಮಧ್ಯಮ ಅಪಾಯಕಾರಿ. ಎಚ್ಚರಿಕೆಯಿಂದ ಇರಿ.');
      } else if (data.status === 'danger') {
        speakKannada('ಅಪಾಯ! ಈ ಪ್ರದೇಶ ಅಪಾಯಕಾರಿ. ತಕ್ಷಣ ಹಿಂತಿರುಗಿ!');
      }
    } catch (err) {
      setError('Backend not reachable. Check IP & WiFi.');
    } finally {
      setLoading(false);
    }
  };

  // ── AI Chat ─────────────────────────────────────────────────────────────
  const askAI = async () => {
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    setAiResponse(null);
    try {
      const res = await fetch(`${API_BASE}/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: aiQuery }),
      });
      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content || 'No response from AI';
      setAiResponse(reply);
      // Speak the AI response in Kannada
      speakKannada(reply);
    } catch (err) {
      setAiResponse('AI service not reachable. Check backend.');
    } finally {
      setAiLoading(false);
    }
  };

  const getResultColor = () => {
    if (result === 'danger') return C.danger;
    if (result === 'moderate') return C.warning;
    if (result === 'safe') return C.safe;
    return '#999';
  };

  useEffect(() => { getLocation(); }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="sparkles" size={24} color={C.primaryLight} />
        <Text style={styles.headerTitle}>AI Prediction</Text>
      </View>
      <Text style={styles.subtitle}>Enter ocean coordinates to predict pollution zone status</Text>

      {/* Use Current Location */}
      <TouchableOpacity onPress={getLocation} style={styles.locBtn}>
        <Ionicons name="locate" size={16} color={C.primary} />
        <Text style={styles.locBtnText}>📍 Use Current Location</Text>
      </TouchableOpacity>

      {/* Input Fields */}
      <View style={styles.inputGrid}>
        {[
          { label: 'Latitude', value: lat, set: setLat },
          { label: 'Longitude', value: lng, set: setLng },
        ].map((field, i) => (
          <View key={i} style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{field.label}</Text>
            <TextInput
              style={styles.input}
              value={field.value}
              onChangeText={field.set}
              keyboardType="numeric"
              placeholderTextColor="#aaa"
            />
          </View>
        ))}
      </View>

      {/* Predict Button */}
      <TouchableOpacity
        style={[styles.predictBtn, loading && { opacity: 0.6 }]}
        onPress={runPrediction}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="analytics" size={18} color="#fff" />
            <Text style={styles.predictBtnText}>Run AI Prediction</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Result */}
      {result && (
        <View style={[styles.resultCard, { borderLeftColor: getResultColor() }]}>
          <View style={styles.resultHeader}>
            <View style={[styles.resultDot, { backgroundColor: getResultColor() }]} />
            <Text style={styles.resultLabel}>PREDICTION RESULT</Text>
            {/* TTS replay button */}
            <TouchableOpacity onPress={() => {
              if (result === 'safe') speakKannada('ಇದು ಸುರಕ್ಷಿತ ಪ್ರದೇಶವಾಗಿದೆ.');
              else if (result === 'moderate') speakKannada('ಈ ಪ್ರದೇಶ ಮಧ್ಯಮ ಅಪಾಯಕಾರಿ.');
              else speakKannada('ಅಪಾಯ! ಈ ಪ್ರದೇಶ ಅಪಾಯಕಾರಿ.');
            }} style={styles.speakerBtn}>
              <Ionicons name="volume-high" size={16} color={getResultColor()} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.resultValue, { color: getResultColor() }]}>
            {result.toUpperCase()}
          </Text>
          <Text style={styles.resultDesc}>
            {result === 'safe' && '✅ ಈ ಪ್ರದೇಶ ಸುರಕ್ಷಿತ. This zone is safe for marine activity.'}
            {result === 'moderate' && '⚠️ ಮಧ್ಯಮ ಅಪಾಯ. Moderate pollution levels detected.'}
            {result === 'danger' && '🚨 ಅಪಾಯಕಾರಿ! Dangerous pollution zone! Avoid immediately.'}
          </Text>
        </View>
      )}

      {/* Error */}
      {error && (
        <View style={styles.errorCard}>
          <Ionicons name="cloud-offline" size={18} color={C.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* AI Chat Section */}
      <View style={styles.aiSection}>
        <Text style={styles.aiTitle}>🤖 Ask Marine AI (ಕನ್ನಡ)</Text>
        <Text style={styles.aiHint}>ಕನ್ನಡದಲ್ಲಿ ಮಾತಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ</Text>

        {/* Text input + Mic button */}
        <View style={styles.aiInputRow}>
          <TextInput
            style={styles.aiInput}
            value={aiQuery}
            onChangeText={setAiQuery}
            placeholder="ಕನ್ನಡ ಅಥವಾ English ನಲ್ಲಿ ಕೇಳಿ..."
            placeholderTextColor="#aaa"
            multiline
          />
          <TouchableOpacity
            style={[styles.micBtn, isListening && styles.micBtnActive]}
            onPress={isListening ? stopListening : startListening}
          >
            <Ionicons
              name={isListening ? 'stop' : 'mic'}
              size={22}
              color={isListening ? '#fff' : C.primary}
            />
          </TouchableOpacity>
        </View>

        {isListening && (
          <View style={styles.listeningBadge}>
            <View style={styles.listeningDot} />
            <Text style={styles.listeningText}>ಕೇಳುತ್ತಿದೆ... Listening in Kannada</Text>
          </View>
        )}

        {/* Ask + Stop Speaking buttons */}
        <View style={styles.aiBtnRow}>
          <TouchableOpacity
            style={[styles.aiBtn, aiLoading && { opacity: 0.6 }]}
            onPress={askAI}
            disabled={aiLoading}
          >
            {aiLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.aiBtnText}>Ask AI Assistant</Text>
            )}
          </TouchableOpacity>

          {isSpeaking && (
            <TouchableOpacity style={styles.stopBtn} onPress={stopSpeaking}>
              <Ionicons name="stop-circle" size={18} color="#fff" />
              <Text style={styles.stopBtnText}>Stop</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* AI Response */}
        {aiResponse && (
          <View style={styles.aiResponseCard}>
            <View style={styles.aiResponseHeader}>
              <Text style={styles.aiResponseLabel}>AI RESPONSE</Text>
              <TouchableOpacity onPress={() => speakKannada(aiResponse)} style={styles.speakerBtn}>
                <Ionicons name="volume-high" size={16} color={C.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.aiResponseText}>{aiResponse}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { paddingBottom: 40 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingTop: 56,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: C.onSurface, letterSpacing: -0.3 },
  subtitle: {
    fontSize: 13, color: C.onSurfaceVariant, fontWeight: '500',
    paddingHorizontal: 20, marginTop: 4, marginBottom: 16,
  },
  locBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginHorizontal: 20, marginBottom: 16,
    paddingVertical: 10, paddingHorizontal: 16,
    backgroundColor: '#e0f2f1', borderRadius: 12, alignSelf: 'flex-start',
  },
  locBtnText: { color: C.primary, fontWeight: '700', fontSize: 13 },
  inputGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 16, gap: 10,
  },
  inputGroup: { width: '47%' },
  inputLabel: {
    fontSize: 10, fontWeight: '700', color: C.onSurfaceVariant,
    letterSpacing: 0.5, marginBottom: 4, textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#fff', borderRadius: 12, padding: 12,
    fontSize: 15, fontWeight: '600', color: C.onSurface,
    borderWidth: 1, borderColor: '#e6e8ea',
  },
  predictBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: C.primary, marginHorizontal: 20,
    marginTop: 24, paddingVertical: 16, borderRadius: 16,
  },
  predictBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  resultCard: {
    marginHorizontal: 20, marginTop: 24, backgroundColor: '#fff',
    borderRadius: 16, padding: 20, borderLeftWidth: 4,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3,
  },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  resultDot: { width: 10, height: 10, borderRadius: 5 },
  resultLabel: { fontSize: 10, fontWeight: '700', color: C.onSurfaceVariant, letterSpacing: 1, flex: 1 },
  resultValue: { fontSize: 32, fontWeight: '800', marginBottom: 8 },
  resultDesc: { fontSize: 14, color: C.onSurfaceVariant, lineHeight: 22 },
  errorCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginHorizontal: 20, marginTop: 16, backgroundColor: '#fff',
    borderRadius: 12, padding: 16, borderWidth: 1, borderColor: 'rgba(186,26,26,0.2)',
  },
  errorText: { fontSize: 13, color: C.danger, fontWeight: '600', flex: 1 },

  // AI Chat styles
  aiSection: {
    marginHorizontal: 20, marginTop: 32,
    backgroundColor: '#fff', borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3,
  },
  aiTitle: { fontSize: 16, fontWeight: '800', color: C.onSurface, marginBottom: 4 },
  aiHint: { fontSize: 12, color: C.onSurfaceVariant, fontWeight: '500', marginBottom: 12 },

  aiInputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  aiInput: {
    flex: 1, backgroundColor: '#f4f6f8', borderRadius: 12, padding: 14,
    fontSize: 14, color: C.onSurface, minHeight: 60,
    textAlignVertical: 'top', borderWidth: 1, borderColor: '#e6e8ea',
  },
  micBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#e0f2f1', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: C.primary,
  },
  micBtnActive: {
    backgroundColor: C.danger, borderColor: C.danger,
  },

  listeningBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 8, paddingVertical: 6, paddingHorizontal: 12,
    backgroundColor: '#fff0f0', borderRadius: 8, alignSelf: 'flex-start',
  },
  listeningDot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: C.danger,
  },
  listeningText: { fontSize: 11, fontWeight: '600', color: C.danger },

  aiBtnRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  aiBtn: {
    flex: 1, backgroundColor: C.primaryLight, paddingVertical: 14, borderRadius: 12,
    alignItems: 'center',
  },
  aiBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  stopBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: C.danger, paddingVertical: 14, paddingHorizontal: 16,
    borderRadius: 12,
  },
  stopBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  speakerBtn: {
    padding: 4,
  },

  aiResponseCard: {
    marginTop: 16, backgroundColor: '#f0fdf4', borderRadius: 12,
    padding: 14, borderLeftWidth: 3, borderLeftColor: C.safe,
  },
  aiResponseHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 8,
  },
  aiResponseLabel: {
    fontSize: 9, fontWeight: '700', color: C.onSurfaceVariant,
    letterSpacing: 1,
  },
  aiResponseText: { fontSize: 14, color: C.onSurface, lineHeight: 22 },
});
