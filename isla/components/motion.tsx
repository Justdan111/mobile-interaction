import React, { useCallback } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

/** Shared easing for content arriving on screen: quick start, long soft landing. */
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** Staggered rise for the n-th item of a list. Later items wait less, so long lists still settle fast. */
export function rise(index: number, base = 0) {
  const delay = base + Math.round(70 * Math.min(index, 6) + 25 * Math.max(0, index - 6));
  return FadeInDown.delay(delay).duration(520).easing(EASE_OUT).withInitialValues({ opacity: 0, transform: [{ translateY: 24 }] });
}

/**
 * Wraps a tab's root. Every time the tab gains focus its content fades up a
 * few points, so switching tabs reads as a change of place rather than a cut.
 */
export function TabScene({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(1);
  useFocusEffect(
    useCallback(() => {
      if (reduce) return;
      p.value = 0;
      p.value = withTiming(1, { duration: 420, easing: EASE_OUT });
    }, [p, reduce])
  );
  const a = useAnimatedStyle(() => ({ opacity: 0.2 + p.value * 0.8, transform: [{ translateY: (1 - p.value) * 14 }] }));
  return <Animated.View style={[{ flex: 1 }, style, a]}>{children}</Animated.View>;
}

/** Rises each child in turn. Returns a fragment, so the parent's gap and layout still apply. */
export function Stagger({ children, base = 0 }: { children: React.ReactNode; base?: number }) {
  return (
    <>
      {React.Children.toArray(children)
        .filter(Boolean)
        .map((child, i) => (
          <Animated.View key={React.isValidElement(child) && child.key != null ? child.key : i} entering={rise(i, base)}>
            {child}
          </Animated.View>
        ))}
    </>
  );
}
