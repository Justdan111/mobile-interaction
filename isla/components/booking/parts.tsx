import React, { useRef } from 'react';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { View } from 'react-native';
import { money, type Quote } from '../../lib/pricing';
import { C } from '../../theme/colors';
import { Icon, type IconName } from '../ui/icons';
import { T } from '../ui/kit';
import { Press } from '../ui/Press';

export function Stepper({ label, hint, value, min, max, onChange }: { label: string; hint?: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const btn = (icon: IconName, next: number, disabled: boolean, a11y: string) => (
    <Press
      onPress={() => onChange(next)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.35 : 1 }}
    >
      <Icon name={icon} color={C.ink} size={18} />
    </Press>
  );
  // The number rolls up when it grows and down when it shrinks.
  const prev = useRef(value);
  const up = value >= prev.current;
  prev.current = value;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View style={{ flex: 1 }}>
        <T size={16} weight="medium" color={C.ink}>{label}</T>
        {hint ? <T size={13} color={C.muted}>{hint}</T> : null}
      </View>
      {btn('minus', value - 1, value <= min, `Fewer ${label.toLowerCase()}`)}
      <View style={{ width: 40, height: 26, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View key={value} entering={(up ? FadeInUp : FadeInDown).duration(220)}>
          <T size={17} weight="semibold" color={C.ink} accessibilityLiveRegion="polite">
            {value}
          </T>
        </Animated.View>
      </View>
      {btn('plus', value + 1, value >= max, `More ${label.toLowerCase()}`)}
    </View>
  );
}

/** One row of a single-choice list (room, cabin, payment method). */
export function Choice({ title, detail, right, selected, onPress, icon }: { title: string; detail?: string; right?: string; selected: boolean; onPress: () => void; icon?: IconName }) {
  return (
    <Press
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={[title, detail, right].filter(Boolean).join(', ')}
      style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 16, borderWidth: 1.5, borderColor: selected ? C.brand : C.line, backgroundColor: selected ? '#F4F9FE' : C.card }}
    >
      {icon ? (
        <View style={{ marginRight: 12 }}>
          <Icon name={icon} color={C.ink} size={22} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <T size={15} weight="medium" color={C.ink}>{title}</T>
        {detail ? <T size={13} color={C.muted}>{detail}</T> : null}
      </View>
      {right ? <T size={14} weight="medium" color={C.ink} style={{ marginRight: 10 }}>{right}</T> : null}
      <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: selected ? C.brand : C.line, alignItems: 'center', justifyContent: 'center' }}>
        {selected ? <Animated.View entering={ZoomIn.springify().damping(11).stiffness(300)} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.brand }} /> : null}
      </View>
    </Press>
  );
}

export function QuoteLines({ quote }: { quote: Quote }) {
  return (
    <View>
      {quote.lines.map((l) => (
        <View key={l.label} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}>
          <T size={15} color={C.body}>{l.label}</T>
          <T size={15} color={C.ink}>{money(l.amount)}</T>
        </View>
      ))}
      <View style={{ height: 1, backgroundColor: '#EEEEEE', marginVertical: 8 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T size={17} weight="semibold" color={C.ink}>Total</T>
        <T size={17} weight="semibold" color={C.ink}>{money(quote.total)}</T>
      </View>
    </View>
  );
}

export const PAYMENT_METHODS = [
  { id: 'card', title: 'Card ending 4821', detail: 'Charged when you confirm', icon: 'card' as const },
  { id: 'property', title: 'Pay at the property', detail: 'Nothing charged today', icon: 'shield' as const },
];
