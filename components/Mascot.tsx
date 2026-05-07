import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

interface MascotProps {
  size?: number;
  animate?: boolean;
  mood?: 'neutral' | 'happy' | 'excited';
}

export default function Mascot({ size = 80, animate = true, mood = 'neutral' }: MascotProps) {
  const W = size * 0.52;
  const H = size;

  const eyeScaleY = useSharedValue(1);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (!animate) return;

    // Blink
    eyeScaleY.value = withRepeat(
      withSequence(
        withDelay(2400, withTiming(0.08, { duration: 80, easing: Easing.linear })),
        withTiming(1, { duration: 80, easing: Easing.linear })
      ),
      -1,
      false
    );

    // Float
    const amplitude = mood === 'excited' ? 10 : 6;
    const speed = mood === 'excited' ? 400 : 700;
    translateY.value = withRepeat(
      withSequence(
        withTiming(-amplitude, { duration: speed, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: speed, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );

    // Slight tilt when happy
    if (mood === 'happy' || mood === 'excited') {
      rotate.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 600 }),
          withTiming(4, { duration: 600 }),
          withTiming(0, { duration: 300 })
        ),
        -1,
        false
      );
    }
  }, [animate, mood]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: eyeScaleY.value }],
  }));

  const eyeSize = W * 0.22;
  const pupilSize = eyeSize * 0.5;

  return (
    <Animated.View style={[{ width: W, height: H }, containerStyle]}>
      {/* Pill capsule shape */}
      <View
        style={{
          width: W,
          height: H,
          borderRadius: W / 2,
          overflow: 'hidden',
        }}
      >
        {/* Purple top half */}
        <View style={{ width: W, height: H / 2, backgroundColor: '#8B7FD4' }}>
          {/* Gloss highlight */}
          <View
            style={{
              position: 'absolute',
              top: H * 0.04,
              left: W * 0.15,
              width: W * 0.22,
              height: H * 0.18,
              backgroundColor: 'rgba(255,255,255,0.28)',
              borderRadius: W * 0.1,
              transform: [{ rotate: '-15deg' }],
            }}
          />
          {/* Eyes */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: W * 0.14,
              position: 'absolute',
              bottom: H * 0.04,
              left: 0,
              right: 0,
            }}
          >
            {[0, 1].map((i) => (
              <Animated.View
                key={i}
                style={[
                  {
                    width: eyeSize,
                    height: eyeSize,
                    borderRadius: eyeSize / 2,
                    backgroundColor: 'white',
                    justifyContent: 'center',
                    alignItems: 'center',
                  },
                  eyeStyle,
                ]}
              >
                <View
                  style={{
                    width: pupilSize,
                    height: pupilSize,
                    borderRadius: pupilSize / 2,
                    backgroundColor: '#1a1a1a',
                    marginTop: 1,
                    marginLeft: mood === 'happy' ? 1 : 0,
                  }}
                />
              </Animated.View>
            ))}
          </View>
        </View>

        {/* Divider */}
        <View style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.25)' }} />

        {/* Green bottom half */}
        <View style={{ width: W, flex: 1, backgroundColor: '#2D6A4F' }}>
          {/* Subtle shine */}
          <View
            style={{
              position: 'absolute',
              bottom: H * 0.06,
              right: W * 0.12,
              width: W * 0.15,
              height: H * 0.12,
              backgroundColor: 'rgba(255,255,255,0.12)',
              borderRadius: W * 0.08,
            }}
          />
        </View>
      </View>

      {/* Shadow under pill */}
      <View
        style={{
          position: 'absolute',
          bottom: -6,
          alignSelf: 'center',
          width: W * 0.7,
          height: 8,
          backgroundColor: 'rgba(0,0,0,0.08)',
          borderRadius: 4,
        }}
      />
    </Animated.View>
  );
}
