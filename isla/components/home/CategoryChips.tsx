import React from 'react';
import { ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { CATEGORIES, type Category } from '../../data/catalog';
import { C } from '../../theme/colors';
import { GUTTER, Photo, T } from '../ui/kit';
import { Press } from '../ui/Press';

export function CategoryChips({ value, onChange }: { value: Category; onChange: (c: Category) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 10 }} accessibilityRole="tablist">
      {CATEGORIES.map((c) => {
        const on = c.id === value;
        return (
          <Press
            key={c.id}
            onPress={() => {
              if (on) return;
              Haptics.selectionAsync().catch(() => {});
              onChange(c.id);
            }}
            accessibilityRole="tab"
            accessibilityLabel={c.label}
            accessibilityState={{ selected: on }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              height: 50,
              paddingLeft: 4,
              paddingRight: 18,
              borderRadius: 25,
              backgroundColor: on ? C.brand : C.card,
            }}
          >
            <Photo slug={c.photo} style={{ width: 42, height: 42, borderRadius: 21 }} />
            <View style={{ marginLeft: 10 }}>
              <T size={17} color={on ? C.onBrand : C.ink}>
                {c.label}
              </T>
            </View>
          </Press>
        );
      })}
    </ScrollView>
  );
}
