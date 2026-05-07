import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Mascot from '../components/Mascot';
import { theme } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();

  const mascotScale = useSharedValue(0.4);
  const mascotOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(20);
  const taglineOpacity = useSharedValue(0);
  const taglineY = useSharedValue(16);
  const dotOpacity = useSharedValue(0);

  useEffect(() => {
    // Mascot enter
    mascotOpacity.value = withTiming(1, { duration: 500 });
    mascotScale.value = withSequence(
      withTiming(1.08, { duration: 500, easing: Easing.out(Easing.back(1.5)) }),
      withTiming(1, { duration: 200 })
    );

    // Title enter
    titleOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
    titleY.value = withDelay(400, withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) }));

    // Tagline enter
    taglineOpacity.value = withDelay(700, withTiming(1, { duration: 500 }));
    taglineY.value = withDelay(700, withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) }));

    // Dots pulse
    dotOpacity.value = withDelay(1000, withTiming(1, { duration: 300 }));

    // Navigate after 2.8s
    const timer = setTimeout(() => {
      router.replace('/onboarding');
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const mascotStyle = useAnimatedStyle(() => ({
    opacity: mascotOpacity.value,
    transform: [{ scale: mascotScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineY.value }],
  }));

  const dotStyle = useAnimatedStyle(() => ({ opacity: dotOpacity.value }));

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Subtle gradient BG */}
      <LinearGradient
        colors={['#EDE9FF', theme.bg, '#D8F0E5']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
      />

      {/* Decorative circles */}
      <View style={styles.circleTopLeft} />
      <View style={styles.circleBottomRight} />

      {/* Content */}
      <View style={styles.content}>
        <Animated.View style={[styles.mascotWrap, mascotStyle]}>
          <Mascot size={120} animate mood="excited" />
        </Animated.View>

        <Animated.View style={titleStyle}>
          <Text style={styles.title}>Supli AI</Text>
        </Animated.View>

        <Animated.View style={taglineStyle}>
          <Text style={styles.tagline}>Seu protocolo personalizado</Text>
        </Animated.View>

        <Animated.View style={[styles.dotsRow, dotStyle]}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { opacity: 0.3 + i * 0.25 },
              ]}
            />
          ))}
        </Animated.View>
      </View>

      {/* Bottom branding */}
      <Text style={styles.footer}>powered by IA generativa</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  circleTopLeft: {
    position: 'absolute',
    top: -80,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: theme.purplePale,
    opacity: 0.6,
  },
  circleBottomRight: {
    position: 'absolute',
    bottom: -60,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: theme.accentPale,
    opacity: 0.7,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  mascotWrap: {
    marginBottom: 8,
  },
  title: {
    fontSize: 42,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -1.5,
  },
  tagline: {
    fontSize: 17,
    color: theme.gray,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.accent,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: theme.grayLight,
    paddingBottom: 48,
    letterSpacing: 0.5,
  },
});
