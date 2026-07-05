import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { useAppStore } from '../context/AppContext';
import { QuizAnswers } from '../constants/supplements';

const { width } = Dimensions.get('window');

interface Question {
  id: string;
  title: string;
  subtitle: string;
  type: 'multi' | 'single';
  options: { id: string; label: string; emoji: string }[];
}

const QUESTIONS: Question[] = [
  // ── BLOCO 1: PERFIL ──
  {
    id: 'sex',
    title: 'Qual é o seu sexo biológico?',
    subtitle: 'Hormônios e metabolismo são diferentes — isso muda o protocolo.',
    type: 'single',
    options: [
      { id: 'm', label: 'Masculino', emoji: '♂️' },
      { id: 'f', label: 'Feminino', emoji: '♀️' },
      { id: 'nd', label: 'Prefiro não informar', emoji: '◎' },
    ],
  },
  {
    id: 'age',
    title: 'Qual é a sua faixa etária?',
    subtitle: 'Dosagens e prioridades mudam com a idade.',
    type: 'single',
    options: [
      { id: '15', label: '15–24 anos', emoji: '🌱' },
      { id: '25', label: '25–34 anos', emoji: '⚡' },
      { id: '35', label: '35–44 anos', emoji: '🔥' },
      { id: '45', label: '45–54 anos', emoji: '🌿' },
      { id: '55', label: '55+ anos', emoji: '🌳' },
    ],
  },
  // ── BLOCO 2: OBJETIVOS / QUEIXAS ──
  {
    id: 'goals',
    title: 'Quais são suas principais queixas?',
    subtitle: 'Selecione todos que se aplicam',
    type: 'multi',
    options: [
      { id: 'energia', label: 'Me sinto cansado(a) mesmo dormindo', emoji: '⚡' },
      { id: 'sono', label: 'Durmo mal ou acordo sem energia', emoji: '🌙' },
      { id: 'ansiedade', label: 'Ansiedade e cabeça que não para', emoji: '🌊' },
      { id: 'foco', label: 'Foco zero, não consigo me concentrar', emoji: '🧠' },
      { id: 'intestino', label: 'Intestino e digestão desregulados', emoji: '🫁' },
      { id: 'articulacoes', label: 'Dores no corpo e articulações', emoji: '🦴' },
      { id: 'metabolismo', label: 'Não consigo emagrecer ou manter o peso', emoji: '⚖️' },
      { id: 'pele', label: 'Cabelo caindo, pele seca ou unhas fracas', emoji: '💇' },
      { id: 'imunidade', label: 'Fico doente com frequência', emoji: '🛡️' },
      { id: 'hormonal', label: 'Desequilíbrio hormonal', emoji: '🔥' },
    ],
  },
  // ── BLOCO 3: SAÚDE & SEGURANÇA ──
  {
    id: 'healthConditions',
    title: 'Tem alguma condição de saúde diagnosticada?',
    subtitle: 'Garante que seu protocolo seja 100% seguro para você.',
    type: 'multi',
    options: [
      { id: 'cancer', label: 'Câncer (em tratamento ou histórico recente)', emoji: '🎗️' },
      { id: 'autoimune', label: 'Doença autoimune (lúpus, artrite, Hashimoto...)', emoji: '🔬' },
      { id: 'cardiaco', label: 'Doença cardíaca ou pressão alta', emoji: '❤️' },
      { id: 'diabetes', label: 'Diabetes tipo 1 ou 2', emoji: '🩺' },
      { id: 'renal', label: 'Problema renal ou hepático', emoji: '🫀' },
      { id: 'nenhum', label: 'Nenhuma das acima', emoji: '✅' },
    ],
  },
  {
    id: 'medications',
    title: 'Usa algum remédio todo dia?',
    subtitle: 'Alguns suplementos interagem com medicamentos.',
    type: 'multi',
    options: [
      { id: 'anticoag', label: 'Anticoagulante (warfarina, AAS...)', emoji: '💊' },
      { id: 'antidep', label: 'Antidepressivo ou ansiolítico', emoji: '🧠' },
      { id: 'imunosupr', label: 'Imunossupressor', emoji: '🔬' },
      { id: 'hormonio', label: 'Reposição hormonal ou contraceptivo', emoji: '🌸' },
      { id: 'nenhum', label: 'Não uso remédio contínuo', emoji: '✅' },
    ],
  },
  // ── BLOCO 4: SINAIS DO CORPO ──
  {
    id: 'weight',
    title: 'Qual é a sua relação com peso e gordura corporal?',
    subtitle: 'Direciona para suplementos metabólicos e hormonais específicos.',
    type: 'single',
    options: [
      { id: 'perder', label: 'Quero emagrecer e tenho muita dificuldade', emoji: '⚖️' },
      { id: 'acumulo', label: 'Acumulo gordura fácil, principalmente na barriga', emoji: '🫁' },
      { id: 'manter', label: 'Consigo manter, mas o metabolismo está lento', emoji: '🔄' },
      { id: 'ganhar', label: 'Quero ganhar massa muscular', emoji: '💪' },
      { id: 'ok', label: 'Estou satisfeito(a) com minha composição', emoji: '✅' },
    ],
  },
  {
    id: 'stress',
    title: 'Como está seu nível de estresse nos últimos 3 meses?',
    subtitle: 'Estresse crônico desequilibra hormônios e dificulta perda de peso.',
    type: 'single',
    options: [
      { id: 'alto', label: 'Muito alto, sensação de estar no limite', emoji: '🔥' },
      { id: 'mod', label: 'Moderado, estressado(a) a maior parte do tempo', emoji: '😤' },
      { id: 'occ', label: 'Oscilante, vai e vem conforme as situações', emoji: '🌊' },
      { id: 'baixo', label: 'Baixo, consigo gerenciar bem', emoji: '😌' },
    ],
  },
  // ── BLOCO 5: TRIAGEM ESPECIAL / DIETA ──
  {
    id: 'diet',
    title: 'Como é sua dieta?',
    subtitle: 'Dieta vegana ou vegetariana cria deficiências específicas.',
    type: 'single',
    options: [
      { id: 'vegano', label: 'Vegana, sem nenhum produto animal', emoji: '🌱' },
      { id: 'veg', label: 'Vegetariana, como ovos ou laticínios', emoji: '🥦' },
      { id: 'onivoro', label: 'Onívora, como de tudo', emoji: '🍖' },
      { id: 'carnivora', label: 'Carnívora ou low carb', emoji: '🥩' },
    ],
  },
  {
    id: 'exercise',
    title: 'Como é sua rotina de exercícios?',
    subtitle: 'Isso muda as necessidades de magnésio, proteína e recuperação.',
    type: 'single',
    options: [
      { id: 'alto', label: 'Treino pesado, musculação ou cardio intenso', emoji: '🏋️' },
      { id: 'mod', label: 'Treino moderado, 2 a 3 vezes por semana', emoji: '🏃' },
      { id: 'leve', label: 'Exercício leve, caminhadas ou alongamento', emoji: '🚶' },
      { id: 'nao', label: 'Não me exercito no momento', emoji: '🛋️' },
    ],
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { setQuizAnswers } = useAppStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const progressWidth = useSharedValue(20);

  const question = QUESTIONS[step];

  const toggleOption = (optionId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (question.type === 'single') {
      setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
    } else {
      const current = (answers[question.id] as string[]) || [];
      const next = current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
      setAnswers((prev) => ({ ...prev, [question.id]: next }));
    }
  };

  const isSelected = (optionId: string) => {
    const val = answers[question.id];
    if (!val) return false;
    if (Array.isArray(val)) return val.includes(optionId);
    return val === optionId;
  };

  const canProceed = () => {
    const val = answers[question.id];
    if (!val) return false;
    if (Array.isArray(val)) return val.length > 0;
    return true;
  };

  const handleNext = () => {
    if (!canProceed()) return;

    if (step < QUESTIONS.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const nextStep = step + 1;
      progressWidth.value = withTiming(((nextStep + 1) / QUESTIONS.length) * 100, {
        duration: 400,
        easing: Easing.out(Easing.quad),
      });
      setStep(nextStep);
    } else {
      const queixas = (answers.goals as string[]) || [];
      // Map new diet values to legacy keys expected by supplements engine
      const dietMap: Record<string, string> = {
        vegano: 'vegan',
        veg: 'vegetarian',
        onivoro: 'omnivore',
        carnivora: 'low-carb',
      };
      // Map new exercise values to legacy keys
      const exMap: Record<string, string> = {
        alto: '5+',
        mod: '3-4',
        leve: '1-2',
        nao: '0',
      };
      const quiz: QuizAnswers = {
        goals: queixas,
        symptoms: queixas,
        diet: dietMap[(answers.diet as string) || 'onivoro'] || 'omnivore',
        exercise: exMap[(answers.exercise as string) || 'nao'] || '0',
        hasBloodTest: false,
      };
      setQuizAnswers(quiz);
      router.push('/loading');
    }
  };

  const handleBack = () => {
    if (step === 0) {
      router.back();
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const prevStep = step - 1;
    progressWidth.value = withTiming(((prevStep + 1) / QUESTIONS.length) * 100, {
      duration: 300,
    });
    setStep(prevStep);
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={theme.black} />
        </TouchableOpacity>

        <View style={styles.progressBar}>
          <Animated.View style={[styles.progressFill, progressStyle]} />
        </View>

        <Text style={styles.stepLabel}>{step + 1}/{QUESTIONS.length}</Text>
      </View>

      {/* Question */}
      <View style={styles.questionWrap}>
        <Text style={styles.title}>{question.title}</Text>
        <Text style={styles.subtitle}>{question.subtitle}</Text>
      </View>

      {/* Options */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.optionsGrid}
        showsVerticalScrollIndicator={false}
      >
        {question.options.map((opt) => {
          const selected = isSelected(opt.id);
          return (
            <TouchableOpacity
              key={opt.id}
              style={[styles.option, selected && styles.optionSelected]}
              onPress={() => toggleOption(opt.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.optionEmoji}>{opt.emoji}</Text>
              <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                {opt.label}
              </Text>
              {selected && question.type === 'multi' && (
                <View style={styles.checkmark}>
                  <Ionicons name="checkmark" size={12} color={theme.white} />
                </View>
              )}
              {selected && question.type === 'single' && (
                <View style={styles.checkmark}>
                  <Ionicons name="checkmark" size={12} color={theme.white} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextBtn, !canProceed() && styles.nextBtnDisabled]}
          onPress={handleNext}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>
            {step === QUESTIONS.length - 1 ? 'Gerar protocolo' : 'Continuar'}
          </Text>
          <Ionicons name="arrow-forward" size={20} color={theme.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const OPTION_W = (width - 48 - 10) / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 28,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: theme.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: theme.accent,
    borderRadius: 3,
  },
  stepLabel: {
    fontSize: 13,
    color: theme.grayLight,
    fontWeight: '600',
    minWidth: 30,
  },
  questionWrap: {
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 14,
    color: theme.grayLight,
    fontWeight: '500',
  },
  scroll: {
    flex: 1,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 10,
    paddingBottom: 20,
  },
  option: {
    width: OPTION_W,
    backgroundColor: theme.white,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1.5,
    borderColor: theme.border,
    alignItems: 'flex-start',
    gap: 8,
    position: 'relative',
  },
  optionSelected: {
    borderColor: theme.accent,
    backgroundColor: theme.accentPale,
  },
  optionEmoji: {
    fontSize: 26,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.black,
    lineHeight: 18,
  },
  optionLabelSelected: {
    color: theme.accent,
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 44,
    paddingTop: 12,
  },
  nextBtn: {
    backgroundColor: theme.accent,
    borderRadius: theme.radius.full,
    paddingVertical: 18,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nextBtnDisabled: {
    opacity: 0.4,
  },
  nextBtnText: {
    color: theme.white,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
});
