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
import { ScoredProduct } from '../../../services/localScoring';

const { width } = Dimensions.get('window');

export default function ResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Safely parse product data
  let product: ScoredProduct;
  try {
    product = JSON.parse(params.productData as string) as ScoredProduct;
  } catch (error) {
    console.error('Failed to parse product details:', error);
    return (
      <View style={styles.errorCenter}>
        <Ionicons name="bug-outline" size={48} color={theme.danger} />
        <Text style={styles.errorTitle}>Erro ao exibir produto</Text>
        <Text style={styles.errorText}>Os dados enviados estão corrompidos ou inválidos.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Get matching style for score
  const getScoreColor = (score: number) => {
    if (score >= 85) return { primary: theme.accent, light: theme.accentPale, text: 'Excelente' };
    if (score >= 70) return { primary: theme.warning, light: '#FEF3C7', text: 'Bom' };
    if (score >= 50) return { primary: '#F59E0B', light: '#FFFBEB', text: 'Regular' };
    return { primary: theme.danger, light: '#FEE2E2', text: 'Ruim' };
  };

  const scoreStyle = getScoreColor(product.score);

  // NOVA labels
  const getNovaDetails = (nova: 1 | 2 | 3 | 4) => {
    switch (nova) {
      case 1:
        return {
          title: 'Alimento In Natura ou Minimamente Processado',
          color: theme.accent,
          desc: 'Alimentos obtidos diretamente de plantas ou animais que não sofrem alteração. Excelente para a saúde!'
        };
      case 2:
        return {
          title: 'Ingrediente Culinário Processado',
          color: '#10B981',
          desc: 'Substâncias extraídas de alimentos naturais, como óleos, sal e açúcar, para preparar refeições.'
        };
      case 3:
        return {
          title: 'Alimento Processado',
          color: '#F59E0B',
          desc: 'Alimentos fabricados com adição de sal, açúcar ou óleo a alimentos in natura para aumentar durabilidade.'
        };
      case 4:
      default:
        return {
          title: 'Alimento Ultraprocessado',
          color: theme.danger,
          desc: 'Formulações industriais com aditivos, espessantes e conservantes químicos. Evite o consumo frequente!'
        };
    }
  };

  const novaDetails = getNovaDetails(product.novaClass);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.navigate('/(tabs)')}>
          <Ionicons name="chevron-back" size={24} color={theme.black} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Análise do Alimento</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Score Card Hero */}
        <View style={styles.scoreHero}>
          {/* Circular progress simulated via styling */}
          <View style={[styles.circleOuter, { borderColor: scoreStyle.light }]}>
            <View style={[styles.circleInner, { backgroundColor: scoreStyle.primary }]}>
              <Text style={styles.scoreNumber}>{product.score}</Text>
              <Text style={styles.scoreLabel}>Score</Text>
            </View>
          </View>
          
          <View style={styles.productMeta}>
            <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
            <Text style={styles.productBrand}>{product.brand}</Text>
            <View style={[styles.verdictBadge, { backgroundColor: scoreStyle.light }]}>
              <Text style={[styles.verdictText, { color: scoreStyle.primary }]}>Verdict: {scoreStyle.text}</Text>
            </View>
          </View>
        </View>

        {/* ANVISA Warnings */}
        {product.anvisaAlerts.length > 0 && (
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>⚠️ Alertas de Composição (ANVISA)</Text>
            <View style={styles.alertList}>
              {product.anvisaAlerts.map((alert, idx) => (
                <View key={idx} style={styles.alertItem}>
                  <Ionicons name="warning" size={16} color={theme.danger} />
                  <Text style={styles.alertItemText}>{alert}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* NOVA Classification */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Grau de Processamento</Text>
          <View style={styles.novaRow}>
            <View style={[styles.novaBadge, { backgroundColor: novaDetails.color }]}>
              <Text style={styles.novaBadgeText}>NOVA {product.novaClass}</Text>
            </View>
            <View style={styles.novaTextWrap}>
              <Text style={[styles.novaTitle, { color: novaDetails.color }]}>{novaDetails.title}</Text>
              <Text style={styles.novaDesc}>{novaDetails.desc}</Text>
            </View>
          </View>
        </View>

        {/* Ingredients Block */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Ingredientes</Text>
          <Text style={styles.ingredientsList}>{product.ingredients}</Text>
        </View>

        {/* Nutritional Facts Table */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Tabela Nutricional (por 100g)</Text>
          
          <View style={styles.nutritionList}>
            {/* Calories */}
            <View style={styles.nutriRow}>
              <View style={styles.nutriLabelWrap}>
                <Text style={styles.nutriName}>Valor Energético</Text>
                <Text style={styles.nutriVal}>{product.nutrition.energyCal} kcal</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min((product.nutrition.energyCal || 0) / 600 * 100, 100)}%`, backgroundColor: '#3B82F6' }]} />
              </View>
            </View>

            {/* Carbs */}
            <View style={styles.nutriRow}>
              <View style={styles.nutriLabelWrap}>
                <Text style={styles.nutriName}>Carboidratos</Text>
                <Text style={styles.nutriVal}>{product.nutrition.carbs}g</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min((product.nutrition.carbs || 0) / 80 * 100, 100)}%`, backgroundColor: '#10B981' }]} />
              </View>
            </View>

            {/* Sugars */}
            <View style={styles.nutriRow}>
              <View style={styles.nutriLabelWrap}>
                <Text style={styles.nutriName}>   Açúcares Adicionados</Text>
                <Text style={styles.nutriVal}>{product.nutrition.sugars}g</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min((product.nutrition.sugars || 0) / 40 * 100, 100)}%`, backgroundColor: theme.danger }]} />
              </View>
            </View>

            {/* Proteins */}
            <View style={styles.nutriRow}>
              <View style={styles.nutriLabelWrap}>
                <Text style={styles.nutriName}>Proteínas</Text>
                <Text style={styles.nutriVal}>{product.nutrition.proteins}g</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min((product.nutrition.proteins || 0) / 30 * 100, 100)}%`, backgroundColor: theme.accent }]} />
              </View>
            </View>

            {/* Fats */}
            <View style={styles.nutriRow}>
              <View style={styles.nutriLabelWrap}>
                <Text style={styles.nutriName}>Gorduras Totais</Text>
                <Text style={styles.nutriVal}>{product.nutrition.fats}g</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min((product.nutrition.fats || 0) / 30 * 100, 100)}%`, backgroundColor: '#F59E0B' }]} />
              </View>
            </View>

            {/* Saturated Fats */}
            <View style={styles.nutriRow}>
              <View style={styles.nutriLabelWrap}>
                <Text style={styles.nutriName}>   Gorduras Saturadas</Text>
                <Text style={styles.nutriVal}>{product.nutrition.saturatedFats}g</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min((product.nutrition.saturatedFats || 0) / 12 * 100, 100)}%`, backgroundColor: '#EF4444' }]} />
              </View>
            </View>

            {/* Sodium */}
            <View style={styles.nutriRow}>
              <View style={styles.nutriLabelWrap}>
                <Text style={styles.nutriName}>Sódio</Text>
                <Text style={styles.nutriVal}>{product.nutrition.sodium}mg</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min((product.nutrition.sodium || 0) / 1000 * 100, 100)}%`, backgroundColor: '#6B7280' }]} />
              </View>
            </View>

            {/* Fiber */}
            <View style={styles.nutriRow}>
              <View style={styles.nutriLabelWrap}>
                <Text style={styles.nutriName}>Fibra Alimentar</Text>
                <Text style={styles.nutriVal}>{product.nutrition.fiber}g</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min((product.nutrition.fiber || 0) / 10 * 100, 100)}%`, backgroundColor: theme.purple }]} />
              </View>
            </View>
          </View>
        </View>

        {/* AI Health Tips */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>🧬 Recomendações de Consumo</Text>
          <View style={styles.tipsList}>
            {product.tips.map((tip, idx) => (
              <View key={idx} style={styles.tipItem}>
                <Ionicons name="checkmark-circle-outline" size={18} color={theme.accent} style={{ marginTop: 2 }} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>🔬 Evidências Científicas</Text>
          <View style={styles.studiesList}>
            {product.studies.map((study, idx) => {
              const StudyComponent = study.url ? TouchableOpacity : View;
              return (
                <StudyComponent 
                  key={idx} 
                  style={styles.studyItem}
                  onPress={study.url ? () => Linking.openURL(study.url!) : undefined}
                >
                  <View style={styles.studyHeader}>
                    <Ionicons name="book" size={16} color={theme.purple} />
                    <Text style={styles.studyJournal}>{study.journal} ({study.year})</Text>
                  </View>
                  <Text style={[styles.studyTitle, study.url && { color: theme.accent, textDecorationLine: 'underline' }]}>
                    {study.title}
                  </Text>
                  {study.url && (
                    <View style={styles.studyLinkRow}>
                      <Ionicons name="link" size={12} color={theme.accent} />
                      <Text style={styles.studyLinkText}>Ler o estudo</Text>
                    </View>
                  )}
                </StudyComponent>
              );
            })}
          </View>
        </View>
        */}


        {/* Medical Sources & Citations */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>📚 Fontes e Referências Médicas</Text>
          <Text style={styles.medicalDisclaimerText}>
            Esta análise é gerada por Inteligência Artificial baseada em literatura científica e não substitui avaliação médica profissional.
          </Text>
          <View style={styles.linksContainer}>
            <TouchableOpacity onPress={() => Linking.openURL('https://www.who.int/news-room/fact-sheets/detail/healthy-diet')} style={styles.linkRow}>
              <Ionicons name="link" size={14} color={theme.accent} />
              <Text style={styles.linkText}>Diretrizes Nutricionais - OMS</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL('https://ods.od.nih.gov/')} style={styles.linkRow}>
              <Ionicons name="link" size={14} color={theme.accent} />
              <Text style={styles.linkText}>Suplementos Dietéticos - NIH</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL('https://pubmed.ncbi.nlm.nih.gov/')} style={styles.linkRow}>
              <Ionicons name="link" size={14} color={theme.accent} />
              <Text style={styles.linkText}>Pesquisa Clínica - PubMed</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.navigate('/scanner');
            }}
          >
            <Ionicons name="scan" size={18} color={theme.accent} />
            <Text style={styles.btnSecondaryText}>Novo Scan</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.navigate('/(tabs)');
            }}
          >
            <Ionicons name="checkmark" size={18} color={theme.white} />
            <Text style={styles.btnPrimaryText}>Concluído</Text>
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

  // Hero Card
  scoreHero: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  circleOuter: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    color: theme.white,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 30,
  },
  scoreLabel: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  productMeta: {
    flex: 1,
    gap: 4,
  },
  productName: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.4,
  },
  productBrand: {
    fontSize: 13,
    color: theme.gray,
    fontWeight: '600',
  },
  verdictBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  verdictText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  // Alerts
  alertBox: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: theme.radius.lg,
    padding: 16,
    gap: 10,
  },
  alertTitle: {
    color: '#B91C1C',
    fontSize: 14,
    fontWeight: '800',
  },
  alertList: { gap: 6 },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    padding: 10,
    borderRadius: theme.radius.sm,
  },
  alertItemText: {
    fontSize: 13,
    color: '#991B1B',
    fontWeight: '700',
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

  // NOVA UI
  novaRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  novaBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  novaBadgeText: {
    color: theme.white,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
  },
  novaTextWrap: {
    flex: 1,
    gap: 4,
  },
  novaTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  novaDesc: {
    fontSize: 12,
    color: theme.gray,
    lineHeight: 17,
  },

  ingredientsList: {
    fontSize: 13,
    color: theme.black,
    lineHeight: 20,
  },

  // Nutrition Bars
  nutritionList: {
    gap: 12,
  },
  nutriRow: {
    gap: 5,
  },
  nutriLabelWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nutriName: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.black,
  },
  nutriVal: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.black,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },

  // Tips
  tipsList: { gap: 10 },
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


  studyLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  studyLinkText: {
    fontSize: 11,
    color: theme.accent,
    fontWeight: '700',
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
    color: theme.accent,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  btnSecondary: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: theme.accent,
    borderRadius: theme.radius.full,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnSecondaryText: {
    color: theme.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  btnPrimary: {
    flex: 1,
    backgroundColor: theme.accent,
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
    backgroundColor: theme.accent,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: theme.radius.full,
  },
  backBtnText: { color: theme.white, fontWeight: '700' },
});
