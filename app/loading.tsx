import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
  SharedValue,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import Mascot from '../components/Mascot';
import { theme } from '../constants/theme';
import { useAppStore } from '../context/AppContext';
import { generateProtocol } from '../constants/supplements';

const STEPS = [
  'Analisando seus objetivos...',
  'Verificando deficiências comuns...',
  'Calculando doses ideais...',
  'Montando seu protocolo...',
];

export default function LoadingScreen() {
  const router = useRouter();
  const { quizAnswers, setProtocol } = useAppStore();
  const [stepIndex, setStepIndex] = React.useState(0);

  const dot1 = useSharedValue(0.3);
  const dot2 = useSharedValue(0.3);
  const dot3 = useSharedValue(0.3);
  const barWidth = useSharedValue(0);
  const textOpacity = useSharedValue(1);

  useEffect(() => {
    // Animated loading bar
    barWidth.value = withTiming(100, { duration: 2400, easing: Easing.out(Easing.quad) });

    // Pulsing dots
    const animDot = (shared: SharedValue<number>, delay: number) => {
      shared.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 300 }),
            withTiming(0.3, { duration: 300 })
          ),
          -1,
          false
        )
      );
    };
    animDot(dot1, 0);
    animDot(dot2, 200);
    animDot(dot3, 400);

    // Cycle step text
    const timers = STEPS.map((_, i) =>
      setTimeout(() => {
        textOpacity.value = withSequence(
          withTiming(0, { duration: 150 }),
          withTiming(1, { duration: 150 })
        );
        setStepIndex(i);
      }, i * 650)
    );

    // Navigate after 2.8s
    const nav = setTimeout(() => {
      if (quizAnswers) {
        const protocol = generateProtocol(quizAnswers);
        setProtocol(protocol);
      }
      router.replace('/protocol');
    }, 2800);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(nav);
    };
  }, []);

  const barStyle = useAnimatedStyle(() => ({ width: `${barWidth.value}%` }));
  const textStyle = useAnimatedStyle(() => ({ opacity: textOpacity.value }));
  const d1Style = useAnimatedStyle(() => ({ opacity: dot1.value }));
  const d2Style = useAnimatedStyle(() => ({ opacity: dot2.value }));
  const d3Style = useAnimatedStyle(() => ({ opacity: dot3.value }));

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.content}>
        <Mascot size={100} animate mood="excited" />

        <Text style={styles.title}>Gerando seu protocolo</Text>

        <View style={styles.dotsRow}>
          {[d1Style, d2Style, d3Style].map((s, i) => (
            <Animated.View key={i} style={[styles.dot, s]} />
          ))}
        </View>

        <View style={styles.barTrack}>
          <Animated.View style={[styles.barFill, barStyle]} />
        </View>

        <Animated.Text style={[styles.stepText, textStyle]}>
          {STEPS[stepIndex]}
        </Animated.Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🔒 Seus dados ficam apenas no seu dispositivo
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.accent,
  },
  barTrack: {
    width: '100%',
    height: 6,
    backgroundColor: theme.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    backgroundColor: theme.accent,
    borderRadius: 3,
  },
  stepText: {
    fontSize: 14,
    color: theme.grayLight,
    fontWeight: '500',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 52,
  },
  footerText: {
    fontSize: 13,
    color: theme.grayLight,
    fontWeight: '500',
  },
});
