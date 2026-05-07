import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../constants/theme';
import { useAppStore } from '../../context/AppContext';
import Mascot from '../../components/Mascot';

const PLAN_START = new Date('2025-01-07');
const PLAN_END = new Date(PLAN_START.getTime() + 90 * 24 * 60 * 60 * 1000);

function daysLeft() {
  const now = new Date();
  const diff = PLAN_END.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function daysElapsed() {
  const now = new Date();
  const diff = now.getTime() - PLAN_START.getTime();
  return Math.min(90, Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24))));
}

interface SettingRow {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
}

function SettingItem({ icon, label, value, onPress, danger }: SettingRow) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.settingIcon, danger && styles.settingIconDanger]}>
        <Ionicons
          name={icon}
          size={18}
          color={danger ? theme.danger : theme.accent}
        />
      </View>
      <Text style={[styles.settingLabel, danger && styles.settingLabelDanger]}>
        {label}
      </Text>
      <View style={styles.settingRight}>
        {value && <Text style={styles.settingValue}>{value}</Text>}
        <Ionicons name="chevron-forward" size={16} color={theme.grayLight} />
      </View>
    </TouchableOpacity>
  );
}

export default function PerfilScreen() {
  const router = useRouter();
  const { streak, protocol, quizAnswers } = useAppStore();

  const elapsed = daysElapsed();
  const remaining = daysLeft();
  const progress = elapsed / 90;

  const handleRefazQuiz = () => {
    Alert.alert(
      'Refazer quiz?',
      'Seu protocolo atual será substituído por um novo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Refazer',
          onPress: () => router.replace('/onboarding'),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>Perfil</Text>

        {/* Plan card */}
        <LinearGradient
          colors={[theme.purple, '#6B5EC7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.planCard}
        >
          <View style={styles.planTop}>
            <View style={styles.planBadge}>
              <Ionicons name="sparkles" size={13} color={theme.purple} />
              <Text style={styles.planBadgeText}>Protocolo Inicial</Text>
            </View>
            <Mascot size={52} animate={false} mood="neutral" />
          </View>

          <Text style={styles.planTitle}>Plano 90 dias</Text>
          <Text style={styles.planSub}>
            {remaining > 0 ? `${remaining} dias restantes` : 'Concluído!'}
          </Text>

          {/* Progress bar */}
          <View style={styles.planBarTrack}>
            <View style={[styles.planBarFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.planProgress}>Dia {elapsed} de 90</Text>
        </LinearGradient>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{streak}</Text>
            <Text style={styles.statLbl}>Dias seguidos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{protocol?.length ?? 0}</Text>
            <Text style={styles.statLbl}>Suplementos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{elapsed}</Text>
            <Text style={styles.statLbl}>Dias ativos</Text>
          </View>
        </View>

        {/* Settings */}
        <Text style={styles.sectionTitle}>Protocolo</Text>
        <View style={styles.settingsGroup}>
          <SettingItem
            icon="refresh-outline"
            label="Refazer quiz"
            onPress={handleRefazQuiz}
          />
          <View style={styles.separator} />
          <SettingItem
            icon="share-outline"
            label="Compartilhar app"
            onPress={() => {}}
          />
          <View style={styles.separator} />
          <SettingItem
            icon="document-text-outline"
            label="Ver protocolo completo"
            onPress={() => router.push('/protocol')}
          />
        </View>

        <Text style={styles.sectionTitle}>Preferências</Text>
        <View style={styles.settingsGroup}>
          <SettingItem
            icon="notifications-outline"
            label="Lembretes"
            value="Ativado"
            onPress={() => {}}
          />
          <View style={styles.separator} />
          <SettingItem
            icon="moon-outline"
            label="Tema escuro"
            value="Desativado"
            onPress={() => {}}
          />
          <View style={styles.separator} />
          <SettingItem
            icon="language-outline"
            label="Idioma"
            value="Português"
            onPress={() => {}}
          />
        </View>

        <Text style={styles.sectionTitle}>Sobre</Text>
        <View style={styles.settingsGroup}>
          <SettingItem
            icon="shield-checkmark-outline"
            label="Privacidade"
            onPress={() => {}}
          />
          <View style={styles.separator} />
          <SettingItem
            icon="information-circle-outline"
            label="Versão"
            value="1.0.0"
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Mascot size={32} animate={false} />
          <Text style={styles.footerText}>Supli AI • supliai.com</Text>
          <Text style={styles.footerDisclaimer}>
            Este app não substitui orientação médica profissional.
          </Text>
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

  planCard: {
    borderRadius: theme.radius.xl,
    padding: 22,
    gap: 8,
  },
  planTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  planBadgeText: { fontSize: 12, color: theme.white, fontWeight: '700' },
  planTitle: { fontSize: 26, fontWeight: '900', color: theme.white, letterSpacing: -0.8 },
  planSub: { fontSize: 14, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
  planBarTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 8,
  },
  planBarFill: {
    height: 6,
    backgroundColor: theme.white,
    borderRadius: 3,
  },
  planProgress: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '600',
  },

  statsRow: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  statBox: { flex: 1, alignItems: 'center', gap: 4 },
  statDivider: { width: 1, height: 40, backgroundColor: theme.border },
  statNum: { fontSize: 28, fontWeight: '900', color: theme.black, letterSpacing: -1 },
  statLbl: { fontSize: 11, color: theme.grayLight, fontWeight: '600', textAlign: 'center' },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.grayLight,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  settingsGroup: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: theme.accentPale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingIconDanger: { backgroundColor: '#FEE2E2' },
  settingLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: theme.black },
  settingLabelDanger: { color: theme.danger },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  settingValue: { fontSize: 14, color: theme.grayLight, fontWeight: '500' },
  separator: { height: 1, backgroundColor: theme.border, marginLeft: 62 },

  footer: { alignItems: 'center', gap: 8, paddingTop: 8 },
  footerText: { fontSize: 13, color: theme.grayLight, fontWeight: '600' },
  footerDisclaimer: {
    fontSize: 11,
    color: theme.grayLight,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 20,
  },
});
