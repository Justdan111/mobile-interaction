import React, { useEffect } from 'react';
import { View } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../../theme/colors';
import { Icon, type IconName } from '../ui/icons';
import { Press } from '../ui/Press';

export type TabDef = { name: string; href: string; label: string; icon: IconName };

export const TABS: readonly TabDef[] = [
  { name: 'home', href: '/home', label: 'Home', icon: 'home' },
  { name: 'saved', href: '/saved', label: 'Saved', icon: 'heart' },
  { name: 'bookings', href: '/bookings', label: 'Bookings', icon: 'calendar' },
  { name: 'messages', href: '/messages', label: 'Messages', icon: 'chat' },
];

const BAR_H = 60;
const ITEM = 48;
const SLOT = ITEM + 8;
const PAD = 4;

/** Space a scrolling screen leaves at its foot so content can scroll clear of the bar. */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return BAR_H + Math.max(insets.bottom, 12) + 16;
}

export function TabItem({ tab, isFocused, onPress, badge }: { tab: TabDef; isFocused: boolean; onPress: () => void; badge?: number }) {
  const bump = useSharedValue(1);
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));
  useEffect(() => {
    if (isFocused) bump.value = withSequence(withTiming(0.82, { duration: 90 }), withSpring(1, { damping: 9, stiffness: 300 }));
  }, [isFocused, bump]);

  return (
    <Press
      onPress={() => {
        if (!isFocused) Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      scaleTo={0.9}
      accessibilityRole="tab"
      accessibilityLabel={badge ? `${tab.label}, ${badge} unread` : tab.label}
      accessibilityState={{ selected: isFocused }}
      style={{ width: SLOT, height: BAR_H, alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View style={iconStyle}>
        <Icon name={tab.icon} color={C.white} size={24} strokeWidth={isFocused ? 2 : 1.8} fill={isFocused && tab.icon === 'heart' ? C.white : 'none'} />
      </Animated.View>
      {badge ? (
        <View style={{ position: 'absolute', top: 15, right: 16, width: 10, height: 10, borderRadius: 5, backgroundColor: C.heart, borderWidth: 1.5, borderColor: C.white }} />
      ) : null}
    </Press>
  );
}

/**
 * Floating frosted pill. It sits over photos and over the plain grey page, so
 * it carries its own dark tint: white icons must read on both. One blue disc
 * springs between the tabs rather than each tab owning its own highlight.
 */
export function GlassTabBar({ activeIndex, children }: { activeIndex: number; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const x = useSharedValue(activeIndex * SLOT);
  const stretch = useSharedValue(1);
  useEffect(() => {
    x.value = withSpring(Math.max(0, activeIndex) * SLOT, { damping: 17, stiffness: 190, mass: 0.8 });
    // The disc widens slightly while it travels, then settles round.
    stretch.value = withSequence(withTiming(1.22, { duration: 110 }), withSpring(1, { damping: 12, stiffness: 220 }));
  }, [activeIndex, x, stretch]);
  const disc = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { scaleX: stretch.value }] }));

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 12), alignItems: 'center' }}>
      <View
        style={{
          height: BAR_H,
          borderRadius: BAR_H / 2,
          overflow: 'hidden',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: PAD,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.28)',
        }}
      >
        <BlurView intensity={40} tint="dark" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(40,44,48,0.42)' }} />
        {activeIndex >= 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[{ position: 'absolute', left: PAD + (SLOT - ITEM) / 2, top: (BAR_H - 2 - ITEM) / 2, width: ITEM, height: ITEM, borderRadius: ITEM / 2, backgroundColor: C.brand }, disc]}
          />
        ) : null}
        {children}
      </View>
    </View>
  );
}
