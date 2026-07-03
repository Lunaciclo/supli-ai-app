import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../../../constants/theme';
import { MealAnalysisResult } from '../../../services/mealAnalysis';

const { width } = Dimensions.get('window');

export default function MealResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Safely parse meal data
  let meal: MealAnalysisResult;
  try {
    meal = JSON.parse(params.mealData as string) as MealAnalysisResult;
  } catch (error) {
    console.error('Failed to parse meal details:', error);
    return (
      <View style={styles.errorCenter}>
        <Ionicons name="bug-outline" size={48} color={theme.danger} />
        <Text style={styles.errorTitle}>Erro ao exibir refeição</Text>
        <Text style={styles.errorText}>Os dados enviados estão corrompidos ou inválidos.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Get matching style for rating
  const getRatingStyle = (rating: string) => {
    switch (rating) {
      case 'Excelente':
        return { primary: theme.accent, light: theme.accentPale, icon: 'happy-outline' };
      case 'Bom':
        return { primary: theme.purple, light: theme.purplePale, icon: 'checkmark-circle-outline' };
      case 'Regular':
        return { primary: '#F59E0B', light: '#FEF3C7', icon: 'alert-circle-outline' };
      case 'Inadequado':
      default:
        return { primary: theme.danger, light: '#FEE2E2', icon: 'close-circle-outline' };
    }
  };

  const ratingStyle = getRatingStyle(meal.rating);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.navigate('/(tabs)')}>
          <Ionicons name="chevron-back" size={24} color={theme.black} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Análise do meu Prato</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Meal Rating Card */}
        <View style={styles.mealHero}>
          <View style={styles.heroLeft}>
            <Text style={styles.heroSub}>refeição detectada</Text>
            <Text style={styles.heroTitle}>{meal.mealName}</Text>
            <View style={[styles.badge, { backgroundColor: ratingStyle.light }]}>
              <Ionicons name={ratingStyle.icon as any} size={14} color={ratingStyle.primary} />
              <Text style={[styles.badgeText, { color: ratingStyle.primary }]}>Equilíbrio: {meal.rating}</Text>
            </View>
          </View>
          <View style={[styles.scoreBox, { borderColor: ratingStyle.primary }]}>
            <Text style={[styles.scoreValue, { color: ratingStyle.primary }]}>{meal.score}</Text>
            <Text style={styles.scoreLabel}>Score</Text>
          </View>
        </View>

        {/* Macros Breakdown */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Valor Calórico e Nutrientes</Text>
          
          <View style={styles.calorieRow}>
            <Ionicons name="flame-outline" size={24} color={theme.danger} />
            <View>
              <Text style={styles.calorieValue}>{meal.calories} kcal</Text>
              <Text style={styles.calorieLabel}>Total de calorias estimadas no prato</Text>
            </View>
          </View>

          <View style={styles.macrosContainer}>
            {/* Protein */}
            <View style={styles.macroPill}>
              <Text style={[styles.macroLabel, { color: theme.purple }]}>Proteínas</Text>
              <Text style={styles.macroVal}>{meal.macros.proteins}g</Text>
            </View>

            {/* Carbs */}
            <View style={styles.macroPill}>
              <Text style={[styles.macroLabel, { color: theme.accent }]}>Carboidratos</Text>
              <Text style={styles.macroVal}>{meal.macros.carbs}g</Text>
            </View>

            {/* Fats */}
            <View style={styles.macroPill}>
              <Text style={[styles.macroLabel, { color: theme.warning }]}>Gorduras</Text>
              <Text style={styles.macroVal}>{meal.macros.fats}g</Text>
            </View>

            {/* Fiber */}
            <View style={styles.macroPill}>
              <Text style={[styles.macroLabel, { color: '#6B7280' }]}>Fibras</Text>
              <Text style={styles.macroVal}>{meal.macros.fiber}g</Text>
            </View>
          </View>
        </View>

        {/* Identified Components */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Alimentos Identificados pela IA</Text>
          <View style={styles.itemsList}>
            {meal.components.map((item, idx) => (
              <View key={idx} style={styles.itemRow}>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemMeta}>Porção estimada: {item.amount}</Text>
                </View>
                <View style={styles.itemStats}>
                  <Text style={styles.itemCal}>{item.calories} kcal</Text>
                  {item.protein > 0 && (
                    <Text style={styles.itemProtein}>💪 {item.protein}g prot</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Personalized AI Diet Feedback */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>🥗 Avaliação e Dicas Nutricionais</Text>
          <View style={styles.tipsList}>
            {meal.feedback.map((tip, idx) => (
              <View key={idx} style={styles.tipItem}>
                <Ionicons name="bulb" size={18} color={theme.purple} style={{ marginTop: 2 }} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Medical Sources & Citations */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>📚 Fontes e Referências Médicas</Text>
          <Text style={styles.medicalDisclaimerText}>
            Esta análise é gerada por Inteligência Artificial baseada em literatura científica e não substitui avaliação médica profissional.
          </Text>
          <View style={styles.linksContainer}>
            {meal.sources && meal.sources.map((source, idx) => (
              <TouchableOpacity key={idx} onPress={() => Linking.openURL(source.url)} style={styles.linkRow}>
                <Ionicons name="link" size={14} color={theme.purple} />
                <Text style={styles.linkText}>{source.title}</Text>
              </TouchableOpacity>
            ))}
            {(!meal.sources || meal.sources.length === 0) && (
              <>
                <TouchableOpacity onPress={() => Linking.openURL('https://www.who.int/news-room/fact-sheets/detail/healthy-diet')} style={styles.linkRow}>
                  <Ionicons name="link" size={14} color={theme.purple} />
                  <Text style={styles.linkText}>Diretrizes Nutricionais - OMS</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Linking.openURL('https://ods.od.nih.gov/')} style={styles.linkRow}>
                  <Ionicons name="link" size={14} color={theme.purple} />
                  <Text style={styles.linkText}>Suplementos Dietéticos - NIH</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Linking.openURL('https://pubmed.ncbi.nlm.nih.gov/')} style={styles.linkRow}>
                  <Ionicons name="link" size={14} color={theme.purple} />
                  <Text style={styles.linkText}>Pesquisa Clínica - PubMed</Text>
                </TouchableOpacity>
              </  >
            )}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.navigate('/scanner');
            }}
          >
            <Ionicons name="camera-outline" size={18} color={theme.purple} />
            <Text style={[styles.btnSecondaryText, { color: theme.purple }]}>Escanear Outro</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btnPrimary, { backgroundColor: theme.purple }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.navigate('/(tabs)');
            }}
          >
            <Ionicons name="checkmark" size={18} color={theme.white} />
            <Text style={styles.btnPrimaryText}>Fechar</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 64 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  errorCenter: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  errorTitle: { fontSize: 20, fontWeight: '800', color: theme.black },
  errorText: { fontSize: 14, color: theme.gray, textAlign: 'center', marginBottom: 16 },

  header: {
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.white,
    borderBottomWidth: 1,
    borderColor: theme.border,
  },
  closeBtn: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: theme.black,
    fontSize: 17,
    fontWeight: '800',
  },

  scroll: {
    padding: 16,
    gap: 16,
  },

  // Meal Hero Card
  mealHero: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  heroLeft: {
    flex: 1,
    gap: 4,
  },
  heroSub: {
    fontSize: 10,
    fontWeight: '700',
    color: theme.grayLight,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  scoreBox: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 24,
  },
  scoreLabel: {
    fontSize: 8,
    color: theme.grayLight,
    fontWeight: '800',
    textTransform: 'uppercase',
  },

  // Card general
  card: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Calorie Stat
  calorieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.bg,
    padding: 14,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.border,
  },
  calorieValue: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.black,
  },
  calorieLabel: {
    fontSize: 11,
    color: theme.gray,
    fontWeight: '600',
  },

  // Macros pills
  macrosContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  macroPill: {
    flex: 1,
    backgroundColor: theme.bg,
    borderRadius: theme.radius.md,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
    gap: 2,
  },
  macroLabel: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  macroVal: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.black,
  },

  // Identified items list
  itemsList: {
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 10,
  },
  itemDetails: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.black,
  },
  itemMeta: {
    fontSize: 11,
    color: theme.gray,
    fontWeight: '500',
  },
  itemStats: {
    alignItems: 'flex-end',
    gap: 2,
  },
  itemCal: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.black,
  },
  itemProtein: {
    fontSize: 11,
    color: theme.purple,
    fontWeight: '700',
  },

  // Feedback tips list
  tipsList: { gap: 12 },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  tipText: {
    fontSize: 13,
    color: theme.black,
    lineHeight: 19,
    flex: 1,
  },

  // Actions
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  medicalDisclaimerText: {
    fontSize: 12,
    color: theme.gray,
    lineHeight: 18,
    marginBottom: 8,
  },
  linksContainer: { gap: 6 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linkText: {
    fontSize: 13,
    color: theme.purple,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  btnSecondary: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: theme.purple,
    borderRadius: theme.radius.full,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnSecondaryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  btnPrimary: {
    flex: 1,
    borderRadius: theme.radius.full,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnPrimaryText: {
    color: theme.white,
    fontSize: 14,
    fontWeight: '700',
  },
  backBtn: {
    backgroundColor: theme.purple,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: theme.radius.full,
  },
  backBtnText: { color: theme.white, fontWeight: '700' },
});
