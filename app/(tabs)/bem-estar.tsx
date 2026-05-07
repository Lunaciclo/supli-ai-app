import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useAppStore } from '../../context/AppContext';
import Mascot from '../../components/Mascot';

const HABITS = [
  { id: 'water', emoji: '💧', label: 'Beber 2L de água', done: false },
  { id: 'sleep', emoji: '😴', label: 'Dormir 7–9h', done: false },
  { id: 'sun', emoji: '☀️', label: '15min de sol', done: false },
  { id: 'walk', emoji: '🚶', label: 'Caminhar 30min', done: false },
  { id: 'breath', emoji: '🧘', label: 'Respiração / meditação', done: false },
];

const TIPS = [
  {
    id: 't1',
    emoji: '🌅',
    title: 'Luz solar matinal',
    body: 'Expor-se à luz solar nos primeiros 30min após acordar regula o cortisol e melhora o sono.',
    tag: 'Circadiano',
  },
  {
    id: 't2',
    emoji: '❄️',
    title: 'Banho frio',
    body: 'Banhos frios de 2–3min aumentam noradrenalina em até 300% e melhoram foco e disposição.',
    tag: 'Hormética',
  },
  {
    id: 't3',
    emoji: '🍽️',
    title: 'Jantar cedo',
    body: 'Fechar a janela alimentar até 20h melhora qualidade de sono e recuperação celular.',
    tag: 'Metabolismo',
  },
  {
    id: 't4',
    emoji: '📵',
    title: 'Sem tela 1h antes de dormir',
    body: 'A luz azul suprime melatonina em até 50%. Use óculos âmbar ou modo noturno.',
    tag: 'Sono',
  },
];

export default function BemEstarScreen() {
  const { streak } = useAppStore();
  const [habits, setHabits] = useState(HABITS);

  const doneCount = habits.filter((h) => h.done).length;
  const mood: 'happy' | 'neutral' | 'excited' =
    doneCount >= 4 ? 'excited' : doneCount >= 2 ? 'happy' : 'neutral';

  const toggleHabit = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h))
    );
  };

  const mascotMessage =
    doneCount >= 4
      ? 'Incrível! Você está arrasando! 🚀'
      : doneCount >= 2
      ? 'Bom trabalho! Continue assim 💪'
      : 'Que tal completar mais um hábito hoje? 😊';

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>Bem-Estar</Text>

        {/* Reactive mascot */}
        <View style={styles.mascotCard}>
          <Mascot size={72} animate mood={mood} />
          <View style={styles.mascotBubble}>
            <Text style={styles.mascotText}>{mascotMessage}</Text>
            <View style={styles.bubbleTail} />
          </View>
        </View>

        {/* Habits */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Hábitos de hoje</Text>
          <Text style={styles.sectionCount}>{doneCount}/{habits.length}</Text>
        </View>

        <View style={styles.habitsList}>
          {habits.map((h) => (
            <TouchableOpacity
              key={h.id}
              style={[styles.habitRow, h.done && styles.habitRowDone]}
              onPress={() => toggleHabit(h.id)}
              activeOpacity={0.75}
            >
              <Text style={styles.habitEmoji}>{h.emoji}</Text>
              <Text style={[styles.habitLabel, h.done && styles.habitLabelDone]}>
                {h.label}
              </Text>
              <View style={[styles.habitCheck, h.done && styles.habitCheckFilled]}>
                {h.done && <Ionicons name="checkmark" size={14} color={theme.white} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Biohacking tips */}
        <Text style={styles.sectionTitle}>Dicas de biohacking</Text>

        <View style={styles.tipsList}>
          {TIPS.map((tip) => (
            <View key={tip.id} style={styles.tipCard}>
              <View style={styles.tipTop}>
                <Text style={styles.tipEmoji}>{tip.emoji}</Text>
                <View style={styles.tipTag}>
                  <Text style={styles.tipTagText}>{tip.tag}</Text>
                </View>
              </View>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipBody}>{tip.body}</Text>
            </View>
          ))}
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

  mascotCard: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.xl,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  mascotBubble: {
    flex: 1,
    backgroundColor: theme.bg,
    borderRadius: theme.radius.lg,
    padding: 14,
    position: 'relative',
  },
  mascotText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.black,
    lineHeight: 20,
  },
  bubbleTail: {
    position: 'absolute',
    left: -8,
    top: '40%',
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: theme.bg,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.4,
  },
  sectionCount: { fontSize: 14, fontWeight: '700', color: theme.accent },

  habitsList: { gap: 8 },
  habitRow: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  habitRowDone: { borderColor: theme.accentLight, backgroundColor: theme.accentPale },
  habitEmoji: { fontSize: 22, width: 28, textAlign: 'center' },
  habitLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: theme.black },
  habitLabelDone: { color: theme.accent, textDecorationLine: 'line-through' },
  habitCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitCheckFilled: { backgroundColor: theme.accent, borderColor: theme.accent },

  tipsList: { gap: 12 },
  tipCard: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 8,
  },
  tipTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tipEmoji: { fontSize: 24 },
  tipTag: {
    backgroundColor: theme.purplePale,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  tipTagText: { fontSize: 11, color: theme.purple, fontWeight: '700' },
  tipTitle: { fontSize: 16, fontWeight: '700', color: theme.black },
  tipBody: { fontSize: 13, color: theme.gray, lineHeight: 19 },
});
