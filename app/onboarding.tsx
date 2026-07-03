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
  {
    id: 'goals',
    title: 'Quais são seus objetivos?',
    subtitle: 'Selecione todos que se aplicam',
    type: 'multi',
    options: [
      { id: 'energy', label: 'Mais energia', emoji: '⚡' },
      { id: 'focus', label: 'Foco e concentração', emoji: '🧠' },
      { id: 'sleep', label: 'Dormir melhor', emoji: '😴' },
      { id: 'immunity', label: 'Imunidade', emoji: '🛡️' },
      { id: 'weight', label: 'Controle de peso', emoji: '⚖️' },
      { id: 'muscle', label: 'Ganho muscular', emoji: '💪' },
    ],
  },
  {
    id: 'symptoms',
    title: 'Quais sintomas você sente?',
    subtitle: 'Selecione todos que se aplicam',
    type: 'multi',
    options: [
      { id: 'fatigue', label: 'Fadiga constante', emoji: '😮‍💨' },
      { id: 'poor-focus', label: 'Dificuldade de foco', emoji: '😵‍💫' },
      { id: 'hair-loss', label: 'Queda de cabelo', emoji: '💇' },
      { id: 'poor-sleep', label: 'Sono ruim', emoji: '🌙' },
      { id: 'joint-pain', label: 'Dores articulares', emoji: '🦴' },
    ],
  },
  {
    id: 'diet',
    title: 'Qual é sua alimentação?',
    subtitle: 'Escolha uma opção',
    type: 'single',
    options: [
      { id: 'omnivore', label: 'Onívoro', emoji: '🍖' },
      { id: 'vegetarian', label: 'Vegetariano', emoji: '🥦' },
      { id: 'vegan', label: 'Vegano', emoji: '🌱' },
      { id: 'low-carb', label: 'Low carb / Carnívoro', emoji: '🥩' },
    ],
  },
  {
    id: 'exercise',
    title: 'Com que frequência você treina?',
    subtitle: 'Escolha uma opção',
    type: 'single',
    options: [
      { id: '0', label: 'Não pratico', emoji: '🛋️' },
      { id: '1-2', label: '1–2x por semana', emoji: '🚶' },
      { id: '3-4', label: '3–4x por semana', emoji: '🏃' },
      { id: '5+', label: '5+ vezes por semana', emoji: '🏋️' },
    ],
  },
  {
    id: 'bloodTest',
    title: 'Possui exame de sangue recente?',
    subtitle: 'Ajuda a personalizar melhor',
    type: 'single',
    options: [
      { id: 'yes', label: 'Sim, tenho exames', emoji: '🩸' },
      { id: 'no', label: 'Não tenho', emoji: '📋' },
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
      const quiz: QuizAnswers = {
        goals: (answers.goals as string[]) || [],
        symptoms: (answers.symptoms as string[]) || [],
        diet: (answers.diet as string) || 'omnivore',
        exercise: (answers.exercise as string) || '0',
        hasBloodTest: answers.bloodTest === 'yes',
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
