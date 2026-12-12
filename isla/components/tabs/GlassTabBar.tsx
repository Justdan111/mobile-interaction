import React from 'react';
import { View } from 'react-native';
import { BlurView } from 'expo-blur';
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

/** Space a scrolling screen leaves at its foot so content can scroll clear of the bar. */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return BAR_H + Math.max(insets.bottom, 12) + 16;
}

export function TabItem({ tab, isFocused, onPress, badge }: { tab: TabDef; isFocused: boolean; onPress: () => void; badge?: number }) {
  return (
    <Press
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={badge ? `${tab.label}, ${badge} unread` : tab.label}
      accessibilityState={{ selected: isFocused }}
      style={{ width: ITEM + 8, height: BAR_H, alignItems: 'center', justifyContent: 'center' }}
    >
      <View
        style={{
          width: ITEM,
          height: ITEM,
          borderRadius: ITEM / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isFocused ? C.brand : 'transparent',
        }}
      >
        <Icon name={tab.icon} color={C.white} size={24} strokeWidth={isFocused ? 2 : 1.8} fill={isFocused && tab.icon === 'heart' ? C.white : 'none'} />
      </View>
      {badge ? (
        <View style={{ position: 'absolute', top: 15, right: 16, width: 10, height: 10, borderRadius: 5, backgroundColor: C.heart, borderWidth: 1.5, borderColor: C.white }} />
      ) : null}
    </Press>
  );
}

/**
 * Floating frosted pill. It sits over photos and over the plain grey page, so
 * it carries its own dark tint: white icons must read on both.
 */
export function GlassTabBar({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 12), alignItems: 'center' }}>
      <View
        style={{
          height: BAR_H,
          borderRadius: BAR_H / 2,
          overflow: 'hidden',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 4,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.28)',
        }}
      >
        <BlurView intensity={40} tint="dark" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(40,44,48,0.42)' }} />
        {children}
      </View>
    </View>
  );
}
