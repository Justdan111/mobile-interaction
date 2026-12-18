import React, { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import { C } from '../../theme/colors';
import { Icon } from '../ui/icons';
import { Glass, T } from '../ui/kit';
import { Press } from '../ui/Press';

const H = 62;

/** One chevron of the hint; its brightness wave runs left to right. */
function Chevron({ index, run }: { index: number; run: boolean }) {
  const o = useSharedValue(0.35 + index * 0.3);
  React.useEffect(() => {
    if (!run) return;
    o.value = withDelay(
      index * 160,
      withRepeat(withSequence(withTiming(1, { duration: 360 }), withTiming(0.3, { duration: 520 }), withTiming(0.3, { duration: 400 })), -1)
    );
  }, [o, index, run]);
  const style = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Animated.View style={[{ marginLeft: index ? -11 : 0 }, style]}>
      <Icon name="chevronRight" color={C.white} size={18} strokeWidth={2} />
    </Animated.View>
  );
}

function Chevrons() {
  const run = !useReducedMotion();
  return (
    <View style={{ paddingRight: 18, flexDirection: 'row' }}>
      {[0, 1, 2].map((i) => (
        <Chevron key={i} index={i} run={run} />
      ))}
    </View>
  );
}

const THUMB = 62;
/** Share of the track the thumb must cross before release completes the swipe. */
const COMMIT = 0.72;

/**
 * Drag the blue disc to the end of the track to continue: it completes on arrival,
 * or on release once past COMMIT. A tap on the track
 * nudges the disc to show it moves; screen readers get an "activate" action.
 */
export function SwipeToStart({ label, onComplete }: { label: string; onComplete: () => void }) {
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const start = useSharedValue(0);
  const done = useSharedValue(false);
  const max = Math.max(0, width - THUMB);

  const finish = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onComplete();
    // Back on this screen later, the disc is home again.
    setTimeout(() => {
      x.value = 0;
      done.value = false;
    }, 600);
  };

  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    onBegin: () => {
      'worklet';
      start.value = x.value;
    },
    onUpdate: (e) => {
      'worklet';
      if (done.value) return;
      x.value = Math.min(max, Math.max(0, start.value + e.translationX));
      // Reaching the end is the commitment; don't wait for the finger to lift.
      if (max > 0 && x.value >= max) {
        done.value = true;
        scheduleOnRN(finish);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      if (done.value) return;
      if (max > 0 && (x.value > max * COMMIT || (e.velocityX > 900 && x.value > max * 0.35))) {
        done.value = true;
        x.value = withTiming(max, { duration: 160, easing: Easing.out(Easing.quad) }, () => scheduleOnRN(finish));
      } else {
        x.value = withSpring(0, { damping: 18, stiffness: 220 });
      }
    },
  });

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const fill = useAnimatedStyle(() => ({ width: x.value + THUMB }));
  const fade = useAnimatedStyle(() => ({ opacity: max ? interpolate(x.value, [0, max * 0.6], [1, 0], 'clamp') : 1 }));

  const nudge = () => {
    x.value = withSequence(withTiming(Math.min(56, max), { duration: 220 }), withSpring(0, { damping: 12, stiffness: 200 }));
  };

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Swipe right, or double-tap, to continue"
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => onComplete()}
      style={{ height: H }}
    >
      <Glass style={{ height: H, borderRadius: H / 2 }} tint="rgba(255,255,255,0.08)">
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: H / 2, backgroundColor: 'rgba(77,161,230,0.28)' }, fill]} />
        <Press onPress={nudge} scaleTo={1} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }} accessible={false}>
          <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingLeft: THUMB }, fade]}>
            <T size={17} color={C.white} style={{ flex: 1, textAlign: 'center' }}>
              {label}
            </T>
            <Chevrons />
          </Animated.View>
        </Press>
      </Glass>
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[
            { position: 'absolute', left: 0, top: 0, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' },
            thumb,
          ]}
        >
          <Icon name="arrowRight" color={C.onBrand} size={24} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
