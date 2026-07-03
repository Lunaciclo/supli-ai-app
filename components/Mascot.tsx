import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Stop,
  G,
  Path,
  Rect,
  Ellipse,
  Circle,
} from 'react-native-svg';

interface MascotProps {
  size?: number;
  animate?: boolean;
  mood?: 'neutral' | 'happy' | 'excited';
}

export default function Mascot({ size = 80, animate = true, mood = 'neutral' }: MascotProps) {
  // Aspect ratio is 230:300, so width = size * (230/300) = size * 0.767
  const W = size * 0.767;
  const H = size;

  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (!animate) {
      translateY.value = 0;
      rotate.value = 0;
      return;
    }

    // Float animation
    const amplitude = mood === 'excited' ? 8 : 5;
    const speed = mood === 'excited' ? 500 : 800;
    translateY.value = withRepeat(
      withSequence(
        withTiming(-amplitude, { duration: speed, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: speed, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );

    // Subtle tilt animation
    rotate.value = withRepeat(
      withSequence(
        withTiming(-1.5, { duration: speed * 1.2, easing: Easing.inOut(Easing.quad) }),
        withTiming(1.5, { duration: speed * 1.2, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      true
    );
  }, [animate, mood]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  // Select top gradient stop colors based on mood/state
  const getTopGradientColors = () => {
    if (mood === 'excited') {
      return ['#8B7FD4', '#F0D090']; // Gold/orange celebration
    }
    return ['#8B7FD4', '#5B9BD5', '#74C69D']; // Standard indigo-blue-green
  };

  const topColors = getTopGradientColors();

  return (
    <Animated.View style={[{ width: W, height: H, position: 'relative' }, containerStyle]}>
      <Svg width="100%" height="100%" viewBox="0 0 230 300" fill="none">
        <Defs>
          {topColors.length === 3 ? (
            <LinearGradient id="mct" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={topColors[0]} />
              <Stop offset="60%" stopColor={topColors[1]} />
              <Stop offset="100%" stopColor={topColors[2]} />
            </LinearGradient>
          ) : (
            <LinearGradient id="mct" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={topColors[0]} />
              <Stop offset="100%" stopColor={topColors[1]} />
            </LinearGradient>
          )}
          <LinearGradient id="mcb" x1="0" y1="0" x2="0.5" y2="1">
            <Stop offset="0%" stopColor="#74C69D" />
            <Stop offset="100%" stopColor="#40916C" />
          </LinearGradient>
          <LinearGradient id="mcshine" x1="0.1" y1="0" x2="0.5" y2="1">
            <Stop offset="0%" stopColor="white" stopOpacity="0.3" />
            <Stop offset="100%" stopColor="white" stopOpacity="0" />
          </LinearGradient>
          <RadialGradient id="mig" cx="35%" cy="30%" r="65%">
            <Stop offset="0%" stopColor="#2D6A4F" />
            <Stop offset="100%" stopColor="#081C15" />
          </RadialGradient>
        </Defs>

        {/* ── FOOT / PEET ── */}
        <Ellipse cx="92" cy="261" rx="24" ry="11" fill="url(#mcb)" opacity="0.9" />
        <Ellipse cx="138" cy="261" rx="24" ry="11" fill="url(#mcb)" opacity="0.9" />

        {/* ── LEFT ARM (Waving) ── */}
        <G>
          <Path
            d="M 58 132 Q 26 124 20 140 Q 14 158 32 157 Q 44 156 56 147"
            fill="url(#mct)"
            stroke="rgba(139,127,212,0.25)"
            strokeWidth="1.5"
          />
          <Ellipse
            cx="18"
            cy="150"
            rx="14"
            ry="11"
            fill="url(#mct)"
            transform="rotate(-12,18,150)"
          />
          <Path
            d="M 9 143 Q 6 134 9 129"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 13 140 Q 11 131 14 125"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 18 138 Q 17 129 20 124"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 23 139 Q 23 131 25 127"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </G>

        {/* ── RIGHT ARM ── */}
        <G>
          <Path
            d="M 172 132 Q 204 124 210 140 Q 216 158 198 157 Q 186 156 174 147"
            fill="url(#mcb)"
            stroke="rgba(64,145,108,0.25)"
            strokeWidth="1.5"
          />
          <Ellipse
            cx="212"
            cy="150"
            rx="14"
            ry="11"
            fill="url(#mcb)"
            transform="rotate(12,212,150)"
          />
        </G>

        {/* ── CAPSULE BODY ── */}
        {/* Lower green half */}
        <Path d="M 56 152 Q 56 266 115 266 Q 174 266 174 152 Z" fill="url(#mcb)" />

        {/* Middle divider */}
        <Rect x="52" y="144" width="126" height="16" fill="#111111" rx="5" />

        {/* Upper purple/indigo half */}
        <Path d="M 56 152 Q 56 38 115 38 Q 174 38 174 152 Z" fill="url(#mct)" />

        {/* Shine highlight */}
        <Path d="M 74 76 Q 74 44 115 40 Q 150 40 158 72 Q 115 60 74 76 Z" fill="url(#mcshine)" />

        {/* ── EXPRESSIONS / FACE ── */}
        {mood === 'neutral' && (
          <G>
            {/* Eyes */}
            <Ellipse cx="86" cy="110" rx="22" ry="24" fill="white" />
            <Ellipse cx="144" cy="110" rx="22" ry="24" fill="white" />

            <Ellipse cx="86" cy="112" rx="14" ry="15" fill="url(#mig)" />
            <Ellipse cx="144" cy="112" rx="14" ry="15" fill="url(#mig)" />

            <Ellipse cx="86" cy="113" rx="8.5" ry="9" fill="#040e06" />
            <Ellipse cx="144" cy="113" rx="8.5" ry="9" fill="#040e06" />

            <Ellipse cx="92" cy="106" rx="5.5" ry="5" fill="white" opacity="0.95" />
            <Ellipse cx="150" cy="106" rx="5.5" ry="5" fill="white" opacity="0.95" />

            {/* Eyebrows */}
            <Path
              d="M 67 90 Q 78 84 96 88"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M 134 88 Q 152 84 163 90"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />

            {/* Smile */}
            <Path d="M 88 136 Q 115 155 142 136" fill="white" />

            {/* Cheek blush */}
            <Ellipse cx="69" cy="126" rx="11" ry="6" fill="#D4A8A0" opacity="0.28" />
            <Ellipse cx="161" cy="126" rx="11" ry="6" fill="#D4A8A0" opacity="0.28" />
          </G>
        )}

        {mood === 'happy' && (
          <G>
            {/* Happy curved up closed eyes */}
            <Path
              d="M66 108Q86 93 106 108"
              stroke="white"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M124 108Q144 93 164 108"
              stroke="white"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Smile */}
            <Path d="M 88 132 Q 115 152 142 132" fill="white" />
            <Path
              d="M 88 132 Q 115 152 142 132"
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="1.5"
              fill="none"
            />

            {/* Cheek blush */}
            <Ellipse cx="69" cy="126" rx="11" ry="6" fill="#D4A8A0" opacity="0.3" />
            <Ellipse cx="161" cy="126" rx="11" ry="6" fill="#D4A8A0" opacity="0.3" />
          </G>
        )}

        {mood === 'excited' && (
          <G>
            {/* Celebration eyes */}
            <Path
              d="M66 110Q86 96 106 110"
              stroke="white"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M124 110Q144 96 164 110"
              stroke="white"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Big Smile */}
            <Path d="M 88 132 Q 115 152 142 132" fill="white" />
            <Path
              d="M 88 132 Q 115 152 142 132"
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="1.5"
              fill="none"
            />

            {/* Stronger cheeks */}
            <Ellipse cx="69" cy="126" rx="13" ry="7" fill="#D4A8A0" opacity="0.4" />
            <Ellipse cx="161" cy="126" rx="13" ry="7" fill="#D4A8A0" opacity="0.4" />

            {/* Confetti inside SVG viewbox */}
            <Circle cx="46" cy="54" r="6" fill="#F0D090" opacity="0.85" />
            <Circle cx="178" cy="44" r="5" fill="#F0C4B0" opacity="0.85" />
            <Circle cx="188" cy="72" r="4" fill="#74C69D" opacity="0.85" />
            <Circle cx="34" cy="78" r="4" fill="#8B7FD4" opacity="0.85" />
          </G>
        )}
      </Svg>

      {/* Shadow under mascot */}
      <View
        style={{
          position: 'absolute',
          bottom: 2,
          alignSelf: 'center',
          width: W * 0.52,
          height: 6,
          backgroundColor: 'rgba(0,0,0,0.08)',
          borderRadius: 3,
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({});

