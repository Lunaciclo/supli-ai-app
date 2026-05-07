import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useAppStore } from '../../context/AppContext';
import Mascot from '../../components/Mascot';

const DAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function StreakBar({ streak }: { streak: number }) {
  const today = new Date().getDay();
  return (
    <View style={styles.streakDays}>
      {DAYS.map((d, i) => {
        const active = i <= today;
        return (
          <View key={i} style={styles.dayItem}>
            <View style={[styles.dayDot, active && styles.dayDotActive]}>
              {active && <Ionicons name="checkmark" size={10} color={theme.white} />}
            </View>
            <Text style={[styles.dayLabel, active && styles.dayLabelActive]}>{d}</Text>
          </View>
        );
      })}
    </View>
  );
}

function CheckItem({
  id,
  emoji,
  name,
  dose,
  timing,
  checked,
  onToggle,
}: {
  id: string;
  emoji: string;
  name: string;
  dose: string;
  timing: string;
  checked: boolean;
  onToggle: () => void;
}) {
  const scale = useSharedValue(1);
  const checkOpacity = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    checkOpacity.value = withTiming(checked ? 1 : 0, { duration: 200 });
  }, [checked]);

  const handlePress = () => {
    scale.value = withSpring(0.95, { damping: 12 }, () => {
      scale.value = withSpring(1, { damping: 10 });
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle();
  };

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: checked ? 0.65 : 1,
  }));

  const checkStyle = useAnimatedStyle(() => ({ opacity: checkOpacity.value }));

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
      <Animated.View style={[styles.checkCard, checked && styles.checkCardDone, cardStyle]}>
        <Text style={styles.checkEmoji}>{emoji}</Text>
        <View style={styles.checkInfo}>
          <Text style={[styles.checkName, checked && styles.checkNameDone]}>{name}</Text>
          <Text style={styles.checkMeta}>{dose} · {timing}</Text>
        </View>
        <TouchableOpacity
          style={[styles.checkBox, checked && styles.checkBoxFilled]}
          onPress={handlePress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Animated.View style={checkStyle}>
            <Ionicons name="checkmark" size={16} color={theme.white} />
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { protocol, streak, checkedToday, toggleCheck } = useAppStore();

  const totalToday = protocol?.length ?? 0;
  const doneToday = checkedToday.length;
  const allDone = totalToday > 0 && doneToday === totalToday;

  const progressAnim = useSharedValue(0);
  useEffect(() => {
    progressAnim.value = withTiming(
      totalToday > 0 ? doneToday / totalToday : 0,
      { duration: 400 }
    );
  }, [doneToday, totalToday]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressAnim.value * 100}%`,
  }));

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Top hero */}
        <View style={styles.hero}>
          <View style={styles.heroLeft}>
            <Text style={styles.greeting}>Bom dia 👋</Text>
            <Text style={styles.heroTitle}>Seu protocolo{'\n'}de hoje</Text>
          </View>
          <View style={styles.streakBadge}>
            <Mascot size={48} animate mood="happy" />
            <View style={styles.streakCount}>
              <Text style={styles.streakNum}>{streak}</Text>
              <Text style={styles.streakLabel}>dias</Text>
            </View>
          </View>
        </View>

        {/* Streak bar */}
        <View style={styles.streakCard}>
          <View style={styles.streakHeader}>
            <Text style={styles.streakTitle}>🔥 Sequência atual</Text>
            <Text style={styles.streakValue}>{streak} dias</Text>
          </View>
          <StreakBar streak={streak} />
        </View>

        {/* Progress */}
        <View style={styles.progressWrap}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progresso de hoje</Text>
            <Text style={styles.progressCount}>{doneToday}/{totalToday}</Text>
          </View>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, progressStyle]} />
          </View>
          {allDone && (
            <Text style={styles.allDoneText}>✨ Protocolo completo! Incrível!</Text>
          )}
        </View>

        {/* Supplement checklist */}
        <Text style={styles.sectionTitle}>Suplementos</Text>
        {protocol && protocol.length > 0 ? (
          <View style={styles.checkList}>
            {protocol.map((s) => (
              <CheckItem
                key={s.id}
                id={s.id}
                emoji={s.emoji}
                name={s.name}
                dose={s.dose}
                timing={s.timing}
                checked={checkedToday.includes(s.id)}
                onToggle={() => toggleCheck(s.id)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🧬</Text>
            <Text style={styles.emptyText}>Conclua o quiz para ver seu protocolo</Text>
          </View>
        )}

        <View style={{ height: 96 }} />
      </ScrollView>

      {/* Scan FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/scanner')}
        activeOpacity={0.85}
      >
        <Ionicons name="barcode-outline" size={22} color={theme.white} />
        <Text style={styles.fabText}>Escanear</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  scroll: { paddingTop: 64, paddingHorizontal: 20, gap: 20 },

  hero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroLeft: { gap: 4 },
  greeting: { fontSize: 14, color: theme.grayLight, fontWeight: '500' },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.8,
    lineHeight: 34,
  },
  streakBadge: { alignItems: 'center', gap: 4 },
  streakCount: { alignItems: 'center' },
  streakNum: { fontSize: 20, fontWeight: '800', color: theme.accent },
  streakLabel: { fontSize: 11, color: theme.grayLight, fontWeight: '600' },

  streakCard: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 12,
  },
  streakHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streakTitle: { fontSize: 14, fontWeight: '700', color: theme.black },
  streakValue: { fontSize: 14, fontWeight: '700', color: theme.accent },
  streakDays: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayItem: { alignItems: 'center', gap: 4 },
  dayDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayDotActive: { backgroundColor: theme.accent },
  dayLabel: { fontSize: 11, color: theme.grayLight, fontWeight: '600' },
  dayLabelActive: { color: theme.accent },

  progressWrap: { gap: 8 },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: { fontSize: 14, fontWeight: '600', color: theme.black },
  progressCount: { fontSize: 14, fontWeight: '700', color: theme.accent },
  progressTrack: {
    height: 8,
    backgroundColor: theme.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    backgroundColor: theme.accent,
    borderRadius: 4,
  },
  allDoneText: {
    fontSize: 13,
    color: theme.accent,
    fontWeight: '600',
    textAlign: 'center',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.4,
  },
  checkList: { gap: 10 },
  checkCard: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  checkCardDone: { borderColor: theme.accentLight },
  checkEmoji: { fontSize: 24, width: 30, textAlign: 'center' },
  checkInfo: { flex: 1, gap: 3 },
  checkName: { fontSize: 15, fontWeight: '700', color: theme.black },
  checkNameDone: { textDecorationLine: 'line-through', color: theme.grayLight },
  checkMeta: { fontSize: 12, color: theme.grayLight, fontWeight: '500' },
  checkBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxFilled: { backgroundColor: theme.accent, borderColor: theme.accent },

  emptyState: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  emptyEmoji: { fontSize: 40 },
  emptyText: { fontSize: 15, color: theme.grayLight, textAlign: 'center', fontWeight: '500' },

  fab: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: theme.purple,
    borderRadius: theme.radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: 8,
    shadowColor: theme.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  fabText: {
    color: theme.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
