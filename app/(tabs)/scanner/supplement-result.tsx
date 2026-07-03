import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../../../constants/theme';
import { useAppStore } from '../../../context/AppContext';
import { ScoredProduct } from '../../../services/localScoring';
import { Supplement } from '../../../constants/supplements';

const { width } = Dimensions.get('window');

export default function SupplementResultScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { protocol, setProtocol } = useAppStore();

  // Safely parse supplement data
  let product: ScoredProduct;
  try {
    product = JSON.parse(params.productData as string) as ScoredProduct;
  } catch (error) {
    console.error('Failed to parse supplement details:', error);
    return (
      <View style={styles.errorCenter}>
        <Ionicons name="bug-outline" size={48} color={theme.danger} />
        <Text style={styles.errorTitle}>Erro ao exibir suplemento</Text>
        <Text style={styles.errorText}>Os dados enviados estão corrompidos ou inválidos.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Get matching style for score
  const getScoreColor = (score: number) => {
    if (score >= 85) return { primary: theme.purple, light: theme.purplePale, text: 'Pureza Excelente' };
    if (score >= 70) return { primary: '#10B981', light: '#D8F0E5', text: 'Boa Qualidade' };
    if (score >= 50) return { primary: '#F59E0B', light: '#FEF3C7', text: 'Regular' };
    return { primary: theme.danger, light: '#FEE2E2', text: 'Com Aditivos' };
  };

  const scoreStyle = getScoreColor(product.score);

  // Add parsed supplement directly to the user protocol
  const handleAddToProtocol = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Determine supplement details based on name
    const lowerName = product.name.toLowerCase();
    let emoji = '💊';
    let defaultTiming = 'Manhã com refeição';
    let defaultDose = '1 porção';
    let reason = product.tips[0] || 'Suporte complementar ao seu protocolo.';

    if (lowerName.includes('whey') || lowerName.includes('proteina') || lowerName.includes('protein')) {
      emoji = '💪';
      defaultTiming = 'Pós-treino ou no lanche';
      defaultDose = product.nutrition.proteins ? `${product.nutrition.proteins}g (Proteína)` : '30g';
    } else if (lowerName.includes('creatina') || lowerName.includes('creatine')) {
      emoji = '⚡';
      defaultTiming = 'Todos os dias, pós-treino ou manhã';
      defaultDose = '5g';
    } else if (lowerName.includes('magnesio') || lowerName.includes('magnesium')) {
      emoji = '🌙';
      defaultTiming = 'Noite, 1h antes de dormir';
      defaultDose = '400mg';
    } else if (lowerName.includes('omega') || lowerName.includes('oleo')) {
      emoji = '🐟';
      defaultTiming = 'Almoço ou Jantar';
      defaultDose = '2g';
    }

    const newSupplement: Supplement = {
      id: `scanned-${product.barcode}-${Date.now().toString().slice(-4)}`,
      name: product.name,
      brand: product.brand,
      dose: defaultDose,
      timing: defaultTiming,
      emoji: emoji,
      reason: reason,
      priority: 'media'
    };

    const currentProtocol = protocol || [];
    
    // Check if already in protocol to prevent duplicates
    const exists = currentProtocol.some(s => s.name.toLowerCase() === product.name.toLowerCase());
    if (exists) {
      Alert.alert(
        'Já adicionado',
        'Este suplemento já consta no seu protocolo diário!',
        [{ text: 'Entendido' }]
      );
      return;
    }

    setProtocol([...currentProtocol, newSupplement]);

    Alert.alert(
      'Sucesso! 🎉',
      `${product.name} foi adicionado ao seu protocolo diário na tela inicial!`,
      [{ text: 'Ir para Home', onPress: () => router.navigate('/(tabs)') }]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.navigate('/(tabs)')}>
          <Ionicons name="chevron-back" size={24} color={theme.black} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Análise de Suplemento</Text>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* Supplement Score Card */}
        <View style={styles.scoreHero}>
          <View style={[styles.circleOuter, { borderColor: scoreStyle.light }]}>
            <View style={[styles.circleInner, { backgroundColor: scoreStyle.primary }]}>
              <Text style={styles.scoreNumber}>{product.score}</Text>
              <Text style={styles.scoreLabel}>Pureza</Text>
            </View>
          </View>
          
          <View style={styles.productMeta}>
            <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
            <Text style={styles.productBrand}>{product.brand}</Text>
            <View style={[styles.verdictBadge, { backgroundColor: scoreStyle.light }]}>
              <Text style={[styles.verdictText, { color: scoreStyle.primary }]}>{scoreStyle.text}</Text>
            </View>
          </View>
        </View>

        {/* ANVISA Warnings */}
        {product.anvisaAlerts.length > 0 && (
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>⚠️ Alertas Importantes</Text>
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

        {/* Quick Insights Cards */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>⚡ Análise de Pureza e Ingredientes</Text>
          <View style={styles.purityRow}>
            {product.ingredients.toLowerCase().includes('sucralose') || product.ingredients.toLowerCase().includes('aspartame') ? (
              <View style={styles.purityBad}>
                <Ionicons name="alert-circle" size={20} color={theme.warning} />
                <Text style={styles.purityTitle}>Contém Adoçantes Artificiais</Text>
                <Text style={styles.purityText}>Adoçantes como sucralose podem causar pequenos desconfortos intestinais em indivíduos sensíveis.</Text>
              </View>
            ) : (
              <View style={styles.purityGood}>
                <Ionicons name="checkmark-circle" size={20} color={theme.accent} />
                <Text style={styles.purityTitle}>Sem Adoçantes Nocivos</Text>
                <Text style={styles.purityText}>Este produto possui perfil limpo livre de substâncias químicas prejudiciais.</Text>
              </View>
            )}
          </View>
        </View>

        {/* Nutritional facts specifically designed for supplements (emphasis on proteins & purity ratios) */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Macro Composição (por 100g)</Text>
          <View style={styles.supplementNutriGrid}>
            <View style={styles.nutriGridItem}>
              <Text style={styles.nutriGridLabel}>Proteína</Text>
              <Text style={[styles.nutriGridValue, { color: theme.purple }]}>{product.nutrition.proteins}g</Text>
            </View>
            <View style={styles.nutriGridItem}>
              <Text style={styles.nutriGridLabel}>Carboidratos</Text>
              <Text style={[styles.nutriGridValue, { color: theme.accent }]}>{product.nutrition.carbs}g</Text>
            </View>
            <View style={styles.nutriGridItem}>
              <Text style={styles.nutriGridLabel}>Gorduras</Text>
              <Text style={[styles.nutriGridValue, { color: theme.warning }]}>{product.nutrition.fats}g</Text>
            </View>
            <View style={styles.nutriGridItem}>
              <Text style={styles.nutriGridLabel}>Sódio</Text>
              <Text style={[styles.nutriGridValue, { color: '#6B7280' }]}>{product.nutrition.sodium}mg</Text>
            </View>
          </View>
        </View>

        {/* Full Ingredients list */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Lista Completa de Compostos</Text>
          <Text style={styles.ingredientsList}>{product.ingredients}</Text>
        </View>

        {/* AI Scientific Tips */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>🧬 Recomendações Clínicas da IA</Text>
          <View style={styles.tipsList}>
            {product.tips.map((tip, idx) => (
              <View key={idx} style={styles.tipItem}>
                <Ionicons name="sparkles" size={16} color={theme.purple} style={{ marginTop: 2 }} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>🔬 Estudos Clínicos e Suporte Científico</Text>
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
                    <Ionicons name="journal" size={14} color={theme.purple} />
                    <Text style={styles.studyJournal}>{study.journal} ({study.year})</Text>
                  </View>
                  <Text style={[styles.studyTitle, study.url && { color: theme.purple, textDecorationLine: 'underline' }]}>
                    {study.title}
                  </Text>
                  {study.url && (
                    <View style={styles.studyLinkRow}>
                      <Ionicons name="link" size={12} color={theme.purple} />
                      <Text style={styles.studyLinkText}>Ler o estudo</Text>
                    </View>
                  )}
                </StudyComponent>
              );
            })}
          </View>
        </View>
        */}



        {/* Supplement Specific Protocol CTA */}
        <TouchableOpacity style={styles.protocolCta} onPress={handleAddToProtocol}>
          <View style={styles.protocolCtaLeft}>
            <Ionicons name="add-circle" size={24} color={theme.white} />
            <View>
              <Text style={styles.protocolCtaTitle}>Adicionar ao meu Protocolo</Text>
              <Text style={styles.protocolCtaDesc}>Salvar na checklist diária na Home</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={theme.white} />
        </TouchableOpacity>

        {/* Medical Sources & Citations */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>📚 Fontes e Referências Médicas</Text>
          <Text style={styles.medicalDisclaimerText}>
            Esta análise é gerada por Inteligência Artificial baseada em literatura científica e não substitui avaliação médica profissional.
          </Text>
          <View style={styles.linksContainer}>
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
          </View>
        </View>

        {/* Secondary Navigation Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.navigate('/scanner');
            }}
          >
            <Ionicons name="scan-outline" size={18} color={theme.purple} />
            <Text style={[styles.btnSecondaryText, { color: theme.purple }]}>Novo Scan</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btnPrimary, { backgroundColor: theme.purple }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.navigate('/(tabs)');
            }}
          >
            <Ionicons name="home-outline" size={18} color={theme.white} />
            <Text style={styles.btnPrimaryText}>Ir para Home</Text>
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
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.15)',
    borderRadius: theme.radius.lg,
    padding: 16,
    gap: 10,
  },
  alertTitle: {
    color: '#D97706',
    fontSize: 14,
    fontWeight: '800',
  },
  alertList: { gap: 6 },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
    padding: 10,
    borderRadius: theme.radius.sm,
  },
  alertItemText: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '700',
  },

  // General Card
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

  // Purity
  purityRow: {
    width: '100%',
  },
  purityGood: {
    backgroundColor: theme.accentPale,
    borderRadius: theme.radius.md,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(45, 106, 79, 0.1)',
  },
  purityBad: {
    backgroundColor: '#FEF3C7',
    borderRadius: theme.radius.md,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.1)',
  },
  purityTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.black,
  },
  purityText: {
    fontSize: 12,
    color: theme.gray,
    lineHeight: 18,
  },

  // Supplement grid facts
  supplementNutriGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  nutriGridItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: theme.bg,
    borderRadius: theme.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    gap: 4,
  },
  nutriGridLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.gray,
    textTransform: 'uppercase',
  },
  nutriGridValue: {
    fontSize: 22,
    fontWeight: '900',
  },

  ingredientsList: {
    fontSize: 13,
    color: theme.black,
    lineHeight: 20,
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

  // Studies
  studiesList: { gap: 12 },
  studyItem: {
    padding: 12,
    backgroundColor: theme.bg,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 4,
  },
  studyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  studyJournal: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.gray,
  },
  studyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.black,
    lineHeight: 18,
  },
  studyLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  studyLinkText: {
    fontSize: 11,
    color: theme.purple,
    fontWeight: '700',
  },

  // Protocol CTA Button
  protocolCta: {
    backgroundColor: theme.purple,
    borderRadius: theme.radius.lg,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: theme.purple,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
  },
  protocolCtaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  protocolCtaTitle: {
    color: theme.white,
    fontSize: 16,
    fontWeight: '800',
  },
  protocolCtaDesc: {
    color: theme.purplePale,
    fontSize: 12,
    fontWeight: '500',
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
