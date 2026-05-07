import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Share,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { useAppStore } from '../context/AppContext';
import SupplementCard from '../components/SupplementCard';
import Mascot from '../components/Mascot';

const { width } = Dimensions.get('window');

export default function ProtocolScreen() {
  const router = useRouter();
  const { protocol } = useAppStore();

  const headerOpacity = useSharedValue(0);
  const headerY = useSharedValue(-20);
  const mascotScale = useSharedValue(0);

  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 500 });
    headerY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.quad) });
    mascotScale.value = withDelay(200, withSpring(1, { damping: 12, stiffness: 120 }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerY.value }],
  }));

  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: mascotScale.value }],
  }));

  const handleShare = async () => {
    if (!protocol) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const lines = protocol
      .map((s) => `${s.emoji} ${s.name} — ${s.dose} (${s.timing})`)
      .join('\n');
    await Share.share({
      title: 'Meu Protocolo Supli AI',
      message: `🧬 Meu Protocolo Personalizado — Supli AI\n\n${lines}\n\n✨ Crie o seu em supliai.com`,
    });
  };

  const handleStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Hero header */}
        <Animated.View style={[styles.hero, headerStyle]}>
          <Animated.View style={mascotStyle}>
            <Mascot size={72} animate mood="happy" />
          </Animated.View>
          <View style={styles.heroText}>
            <View style={styles.badgePill}>
              <Ionicons name="sparkles" size={13} color={theme.purple} />
              <Text style={styles.badgeLabel}>Protocolo pronto</Text>
            </View>
            <Text style={styles.heroTitle}>Seu protocolo{'\n'}personalizado</Text>
            <Text style={styles.heroSub}>
              {protocol?.length ?? 0} suplementos selecionados por IA
            </Text>
          </View>
        </Animated.View>

        {/* Supplements */}
        <View style={styles.cardsWrap}>
          {protocol?.map((supp, i) => (
            <AnimatedCard key={supp.id} supplement={supp} index={i} />
          ))}
        </View>

        {/* Share card */}
        <View style={styles.shareCard}>
          <View style={styles.shareCardInner}>
            <Ionicons name="share-social-outline" size={22} color={theme.purple} />
            <View style={{ flex: 1 }}>
              <Text style={styles.shareTitle}>Compartilhe seu protocolo</Text>
              <Text style={styles.shareSub}>
                Mostre para amigos e inspire mais pessoas a cuidar da saúde
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.shareBtn}
            onPress={handleShare}
            activeOpacity={0.8}
          >
            <Ionicons name="share-outline" size={18} color={theme.white} />
            <Text style={styles.shareBtnText}>Compartilhar meu protocolo</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Sticky CTA */}
      <View style={styles.stickyFooter}>
        <TouchableOpacity style={styles.startBtn} onPress={handleStart} activeOpacity={0.85}>
          <Text style={styles.startBtnText}>Começar minha jornada</Text>
          <Ionicons name="arrow-forward" size={20} color={theme.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function AnimatedCard({
  supplement,
  index,
}: {
  supplement: any;
  index: number;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(24);

  useEffect(() => {
    opacity.value = withDelay(300 + index * 120, withTiming(1, { duration: 400 }));
    translateY.value = withDelay(
      300 + index * 120,
      withTiming(0, { duration: 400, easing: Easing.out(Easing.quad) })
    );
  }, [index]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={style}>
      <SupplementCard supplement={supplement} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  scroll: {
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 28,
  },
  heroText: {
    flex: 1,
    gap: 6,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: theme.purplePale,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
    marginBottom: 2,
  },
  badgeLabel: {
    fontSize: 12,
    color: theme.purple,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.black,
    letterSpacing: -0.8,
    lineHeight: 34,
  },
  heroSub: {
    fontSize: 13,
    color: theme.grayLight,
    fontWeight: '500',
  },
  cardsWrap: {
    gap: 12,
    marginBottom: 20,
  },
  shareCard: {
    backgroundColor: theme.white,
    borderRadius: theme.radius.xl,
    padding: 20,
    borderWidth: 1.5,
    borderColor: theme.purpleLight,
    gap: 14,
    shadowColor: theme.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  shareCardInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  shareTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.black,
    marginBottom: 3,
  },
  shareSub: {
    fontSize: 13,
    color: theme.grayLight,
    lineHeight: 18,
  },
  shareBtn: {
    backgroundColor: theme.purple,
    borderRadius: theme.radius.full,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shareBtnText: {
    color: theme.white,
    fontSize: 15,
    fontWeight: '700',
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 44,
    paddingTop: 12,
    backgroundColor: theme.bg,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  startBtn: {
    backgroundColor: theme.accent,
    borderRadius: theme.radius.full,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  startBtnText: {
    color: theme.white,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
});
