import React, { useEffect } from 'react';
import { ScrollView } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { CATEGORIES, type Category } from '../../data/catalog';
import { C, F } from '../../theme/colors';
import { EASE_OUT } from '../motion';
import { GUTTER, Photo } from '../ui/kit';
import { Press } from '../ui/Press';

function Chip({ label, photo, on, onPress }: { label: string; photo: (typeof CATEGORIES)[number]['photo']; on: boolean; onPress: () => void }) {
  const p = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    p.value = withTiming(on ? 1 : 0, { duration: 260, easing: EASE_OUT });
  }, [on, p]);
  const bg = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(p.value, [0, 1], [C.card, C.brand]) }));
  const fg = useAnimatedStyle(() => ({ color: interpolateColor(p.value, [0, 1], [C.ink, C.onBrand]) }));
  const thumb = useAnimatedStyle(() => ({ transform: [{ rotate: `${p.value * -8}deg` }, { scale: 1 + p.value * 0.04 }] }));
  return (
    <Press
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      scaleTo={0.94}
      style={[{ flexDirection: 'row', alignItems: 'center', height: 50, paddingLeft: 4, paddingRight: 18, borderRadius: 25 }, bg]}
    >
      <Animated.View style={thumb}>
        <Photo slug={photo} style={{ width: 42, height: 42, borderRadius: 21 }} />
      </Animated.View>
      <Animated.Text style={[{ marginLeft: 10, fontFamily: F.regular, fontSize: 17, lineHeight: 23 }, fg]}>{label}</Animated.Text>
    </Press>
  );
}

export function CategoryChips({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 10 }} accessibilityRole="tablist">
      {CATEGORIES.map((c) => (
        <Chip
          key={c.id}
          label={c.label}
          photo={c.photo}
          on={c.id === value}
          onPress={() => {
            if (c.id === value) return;
            Haptics.selectionAsync().catch(() => {});
            onChange(c.id);
          }}
        />
      ))}
    </ScrollView>
  );
}
