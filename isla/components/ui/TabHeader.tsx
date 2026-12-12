import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../../theme/colors';
import { GUTTER, T } from './kit';
import { Press } from './Press';

/** Title row for a tab's root screen. */
export function TabHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 10, paddingHorizontal: GUTTER, paddingBottom: 14, flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1 }}>
        <T size={28} weight="semibold" color={C.ink} style={{ lineHeight: 34, letterSpacing: -0.3 }} accessibilityRole="header">
          {title}
        </T>
        {subtitle ? <T size={14} color={C.muted}>{subtitle}</T> : null}
      </View>
      {right}
    </View>
  );
}

/** Pill segmented control. The white pill slides to the chosen segment. */
export function Segments<K extends string>({ value, options, onChange }: { value: K; options: { id: K; label: string; count?: number }[]; onChange: (k: K) => void }) {
  const [w, setW] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.id === value));
  const seg = w ? (w - 8) / options.length : 0;
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = withSpring(index * seg, { damping: 18, stiffness: 210, mass: 0.8 });
  }, [index, seg, x]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', marginHorizontal: GUTTER, padding: 4, borderRadius: 26, backgroundColor: '#E3E3E3' }}
      accessibilityRole="tablist"
    >
      {seg ? (
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', top: 4, left: 4, width: seg, height: 40, borderRadius: 20, backgroundColor: C.card, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } }, pill]}
        />
      ) : null}
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Press
            key={o.id}
            onPress={() => {
              if (!on) Haptics.selectionAsync().catch(() => {});
              onChange(o.id);
            }}
            scaleTo={0.95}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.count != null ? `${o.label}, ${o.count}` : o.label}
            style={{ flex: 1, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}
          >
            <T size={14} weight={on ? 'semibold' : 'medium'} color={on ? C.ink : C.body}>
              {o.label}
              {o.count ? ` · ${o.count}` : ''}
            </T>
          </Press>
        );
      })}
    </View>
  );
}
