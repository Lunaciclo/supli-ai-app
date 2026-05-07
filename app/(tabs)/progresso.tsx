import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../constants/theme';
import { useAppStore } from '../../context/AppContext';

const ACHIEVEMENTS = [
  { id: 'first', emoji: '🌱', label: 'Primeiro dia', unlocked: true },
  { id: 'week', emoji: '🔥', label: '7 dias', unlocked: true },
  { id: 'quiz', emoji: '🧬', label: 'Protocolo gerado', unlocked: true },
  { id: 'share', emoji: '📣', label: 'Compartilhou', unlocked: false },
  { id: 'month', emoji: '🏆', label: '30 dias', unlocked: false },
  { id: 'perfect', emoji: '💎', label: 'Semana perfeita', unlocked: false },
];

const BIOMARKERS = [
  { label: 'Vitamina D', value: '—', unit: 'ng/mL', status: 'pending', icon: '☀️' },
  { label: 'Ferritina', value: '—', unit: 'ng/mL', status: 'pending', icon: '🩸' },
  { label: 'B12', value: '—', unit: 'pg/mL', status: 'pending', icon: '⚡' },
  { label: 'Magnésio', value: '—', unit: 'mg/dL', status: 'pending', icon: '🌙' },
];

function StatCard({
  icon,
  value,
  label,
  color,
}: {
  icon: string;
  value: string;
  label: string;
  color: string;
}) {
  return (
    <View style={[styles.statCard, { borderColor: color + '40' }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ProgressoScreen() {
  const { streak, protocol, checkedToday } = useAppStore();

  const adherence = protocol && protocol.length > 0
    ? Math.round((checkedToday.length / protocol.length) * 100)
    : 0;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>Progresso</Text>

        {/* Streak hero */}
        <LinearGradient
          colors={[theme.accent, theme.accentLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.streakHero}
        >
          <View style={styles.streakHeroInner}>
            <Text style={styles.streakHeroNum}>{streak}</Text>
            <Text style={styles.streakHeroLabel}>dias de sequência</Text>
            <Text style={styles.streakHeroSub}>Continue assim! 🔥</Text>
          </View>
          <Text style={styles.streakHeroEmoji}>🏆</Text>
        </LinearGradient>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <StatCard
            icon="📅"
            value={`${streak}`}
            label="Dias seguidos"
            color={theme.accent}
          />
          <StatCard
            icon="✅"
            value={`${adherence}%`}
            label="Adesão hoje"
            color={theme.purple}
          />
          <StatCard
            icon="💊"
            value={`${protocol?.length ?? 0}`}
            label="Suplementos"
            color="#F59E0B"
          />
          <StatCard
            icon="🎯"
            value="90"
            label="Dias no plano"
            color="#EF4444"
          />
        </View>

        {/* Achievements */}
        <Text style={styles.sectionTitle}>Conquistas</Text>
        <View style={styles.achieveGrid}>
          {ACHIEVEMENTS.map((a) => (
            <View
              key={a.id}
              style={[styles.achieveCard, !a.unlocked && styles.achieveCardLocked]}
            >
              <Text style={[styles.achieveEmoji, !a.unlocked && { opacity: 0.35 }]}>
                {a.emoji}
              </Text>
              <Text style={[styles.achieveLabel, !a.unlocked && styles.achieveLabelLocked]}>
                {a.label}
              </Text>
              {!a.unlocked && (
                <Ionicons name="lock-closed" size={12} color={theme.grayLight} />
              )}
            </View>
          ))}
        </View>

        {/* Biomarkers */}
        <Text style={styles.sectionTitle}>Biomarcadores</Text>
        <View style={styles.bioCard}>
          <View style={styles.bioHeader}>
            <Ionicons name="flask-outline" size={18} color={theme.accent} />
            <Text style={styles.bioTitle}>Seus exames</Text>
            <View style={styles.bioBadge}>
              <Text style={styles.bioBadgeText}>Em breve</Text>
            </View>
          </View>
          <Text style={styles.bioSub}>
            Adicione seus resultados de exames para personalizar ainda mais seu protocolo
          </Text>
          <View style={styles.bioList}>
            {BIOMARKERS.map((b) => (
              <View key={b.label} style={styles.bioRow}>
                <Text style={styles.bioEmoji}>{b.icon}</Text>
                <Text style={styles.bioLabel}>{b.label}</Text>
                <Text style={styles.bioDash}>{b.value}</Text>
                <Text style={styles.bioUnit}>{b.unit}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  scroll: { paddingTop: 64, paddingHorizontal: 20, gap: 20 },
  pageTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.8,
  },

  streakHero: {
    borderRadius: theme.radius.xl,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakHeroInner: { gap: 4 },
  streakHeroNum: {
    fontSize: 52,
    fontWeight: '900',
    color: theme.white,
    letterSpacing: -2,
    lineHeight: 56,
  },
  streakHeroLabel: { fontSize: 16, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },
  streakHeroSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  streakHeroEmoji: { fontSize: 52 },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '47.5%',
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
  },
  statIcon: { fontSize: 22 },
  statValue: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  statLabel: { fontSize: 12, color: theme.grayLight, fontWeight: '600' },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.4,
  },
  achieveGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  achieveCard: {
    width: '30%',
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: theme.border,
  },
  achieveCardLocked: { backgroundColor: theme.bg },
  achieveEmoji: { fontSize: 26 },
  achieveLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.black,
    textAlign: 'center',
  },
  achieveLabelLocked: { color: theme.grayLight },

  bioCard: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 12,
  },
  bioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bioTitle: { fontSize: 16, fontWeight: '700', color: theme.black, flex: 1 },
  bioBadge: {
    backgroundColor: theme.accentPale,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  bioBadgeText: { fontSize: 11, color: theme.accent, fontWeight: '700' },
  bioSub: { fontSize: 13, color: theme.grayLight, lineHeight: 18 },
  bioList: { gap: 8 },
  bioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  bioEmoji: { fontSize: 18 },
  bioLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: theme.black },
  bioDash: { fontSize: 14, fontWeight: '700', color: theme.grayLight },
  bioUnit: { fontSize: 12, color: theme.grayLight, width: 52 },
});
