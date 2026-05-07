import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { Supplement } from '../constants/supplements';

interface Props {
  supplement: Supplement;
  compact?: boolean;
}

export default function SupplementCard({ supplement, compact = false }: Props) {
  const isHigh = supplement.priority === 'alta';

  return (
    <View style={[styles.card, compact && styles.compact, theme.shadow.sm]}>
      {/* Priority badge */}
      <View style={[styles.badge, { backgroundColor: isHigh ? theme.purplePale : theme.accentPale }]}>
        <View style={[styles.badgeDot, { backgroundColor: isHigh ? theme.purple : theme.accent }]} />
        <Text style={[styles.badgeText, { color: isHigh ? theme.purple : theme.accent }]}>
          {isHigh ? 'Alta prioridade' : 'Complementar'}
        </Text>
      </View>

      {/* Emoji + Name */}
      <View style={styles.header}>
        <Text style={styles.emoji}>{supplement.emoji}</Text>
        <View style={styles.nameWrap}>
          <Text style={styles.name} numberOfLines={2}>{supplement.name}</Text>
          <Text style={styles.brand}>{supplement.brand}</Text>
        </View>
      </View>

      {/* Dose row */}
      <View style={styles.row}>
        <View style={styles.pill}>
          <Ionicons name="flask-outline" size={12} color={theme.gray} />
          <Text style={styles.pillText}>{supplement.dose}</Text>
        </View>
      </View>

      {/* Timing */}
      <View style={styles.timingRow}>
        <Ionicons name="time-outline" size={14} color={theme.grayLight} />
        <Text style={styles.timing}>{supplement.timing}</Text>
      </View>

      {/* Reason */}
      {!compact && (
        <Text style={styles.reason}>{supplement.reason}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.card,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 10,
  },
  compact: {
    padding: 12,
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  emoji: {
    fontSize: 28,
    lineHeight: 34,
  },
  nameWrap: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.black,
    letterSpacing: -0.3,
  },
  brand: {
    fontSize: 12,
    color: theme.grayLight,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.bg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.border,
  },
  pillText: {
    fontSize: 12,
    color: theme.gray,
    fontWeight: '600',
  },
  timingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timing: {
    fontSize: 13,
    color: theme.gray,
    fontWeight: '500',
  },
  reason: {
    fontSize: 13,
    color: theme.grayLight,
    lineHeight: 18,
    fontStyle: 'italic',
  },
});
