import React from 'react';
import { View } from 'react-native';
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

/** Pill segmented control. */
export function Segments<K extends string>({ value, options, onChange }: { value: K; options: { id: K; label: string; count?: number }[]; onChange: (k: K) => void }) {
  return (
    <View style={{ flexDirection: 'row', marginHorizontal: GUTTER, padding: 4, borderRadius: 26, backgroundColor: '#E3E3E3' }} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Press
            key={o.id}
            onPress={() => onChange(o.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.count != null ? `${o.label}, ${o.count}` : o.label}
            style={{ flex: 1, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.card : 'transparent' }}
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
