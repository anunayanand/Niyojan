import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  AccessibilityInfo,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import Svg, { Rect, Path, Circle } from 'react-native-svg';
import { THEME } from '../src/constants/theme';

interface OpeningAnimationScreenProps {
  onAnimationComplete: () => void;
}

const { width, height } = Dimensions.get('window');

export const OpeningAnimationScreen: React.FC<OpeningAnimationScreenProps> = ({
  onAnimationComplete,
}) => {
  // Animation shared values
  const logoScale = useSharedValue(0.7);
  const logoOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.6);
  const glowOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(12);
  const taglineOpacity = useSharedValue(0);
  const containerOpacity = useSharedValue(1);

  useEffect(() => {
    // Check reduced motion accessibility
    AccessibilityInfo.isReduceMotionEnabled().then((isReduced) => {
      if (isReduced) {
        // Fast path for reduced motion
        setTimeout(() => {
          onAnimationComplete();
        }, 500);
        return;
      }

      // Phase 1 & 2: Ambient glow and logo reveal (0 to 600ms)
      glowOpacity.value = withTiming(0.4, { duration: 600 });
      glowScale.value = withTiming(1.15, { duration: 900, easing: Easing.out(Easing.ease) });

      logoOpacity.value = withTiming(1, { duration: 650 });
      logoScale.value = withSpring(1, { damping: 14, stiffness: 100 });

      // Phase 3: Brand name & tagline reveal (500 to 1200ms)
      textOpacity.value = withDelay(450, withTiming(1, { duration: 500 }));
      textTranslateY.value = withDelay(450, withSpring(0, { damping: 15, stiffness: 120 }));

      taglineOpacity.value = withDelay(850, withTiming(1, { duration: 550 }));

      // Phase 4: Smooth transition out at ~1.7s
      const timeout = setTimeout(() => {
        containerOpacity.value = withTiming(
          0,
          { duration: 350, easing: Easing.in(Easing.ease) },
          (finished) => {
            if (finished) {
              runOnJS(onAnimationComplete)();
            }
          }
        );
      }, 1650);

      return () => clearTimeout(timeout);
    });
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
  }));

  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const taglineAnimatedStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, containerAnimatedStyle]}>
      {/* Subtle blue ambient light circle */}
      <Animated.View style={[styles.ambientGlow, glowAnimatedStyle]} />

      {/* Centered Minimal App Icon */}
      <Animated.View style={[styles.logoWrapper, logoAnimatedStyle]}>
        <View style={styles.iconShadowContainer}>
          <Svg width={88} height={88} viewBox="0 0 40 40" fill="none">
            <Rect width="40" height="40" rx="10" fill="#173B70" />
            <Path
              d="M12 29V11L21 23.5V11H27V29L18 16.5V29H12Z"
              fill="#FFFFFF"
            />
            <Circle cx="27" cy="12" r="3.2" fill="#2563EB" />
          </Svg>
        </View>
      </Animated.View>

      {/* Brand Title */}
      <Animated.View style={[styles.textWrapper, textAnimatedStyle]}>
        <Text style={styles.brandTitle}>NIYOJAN</Text>
      </Animated.View>

      {/* Brand Tagline */}
      <Animated.View style={[styles.taglineWrapper, taglineAnimatedStyle]}>
        <Text style={styles.brandTagline}>
          Every Worker • Every Day • Every Rupee
        </Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#F8FAFD',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 99999,
  },
  ambientGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#E2EDFE',
    alignSelf: 'center',
  },
  logoWrapper: {
    marginBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconShadowContainer: {
    shadowColor: '#173B70',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
  },
  textWrapper: {
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#173B70',
    letterSpacing: 3,
  },
  taglineWrapper: {
    marginTop: 8,
    alignItems: 'center',
  },
  brandTagline: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#7B8496',
    letterSpacing: 0.8,
  },
});
