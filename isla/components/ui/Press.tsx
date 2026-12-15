import React, { useState } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type AnimatedStyle } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const IN = { damping: 22, stiffness: 420, mass: 0.6 };
const OUT = { damping: 13, stiffness: 260, mass: 0.6 };

/**
 * Pressable that springs down while a finger is on it and springs back past
 * rest on release. NativeWind's css-interop drops a `style` function on
 * Pressable, so pressed styling is tracked here and passed as plain objects.
 */
export function Press({
  style,
  pressedStyle,
  scaleTo = 0.96,
  onPressIn,
  onPressOut,
  ...rest
}: Omit<PressableProps, 'style'> & {
  /** Plain or animated styles; a function is not accepted (see above). */
  style?: StyleProp<AnimatedStyle<ViewStyle>>;
  /** Merged over `style` while a finger is down, e.g. a background tint. */
  pressedStyle?: StyleProp<ViewStyle>;
  /** Scale while held; 1 turns the shrink off. */
  scaleTo?: number;
}) {
  const [down, setDown] = useState(false);
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        if (pressedStyle) setDown(true);
        if (scaleTo !== 1) scale.value = withSpring(scaleTo, IN);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (pressedStyle) setDown(false);
        if (scaleTo !== 1) scale.value = withSpring(1, OUT);
        onPressOut?.(e);
      }}
      style={[style, down ? pressedStyle : null, scaleTo !== 1 ? animated : null]}
    />
  );
}
