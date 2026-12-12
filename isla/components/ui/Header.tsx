import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../../theme/colors';
import type { IconName } from './icons';
import { GUTTER, SoftButton, T } from './kit';

export function goBack(fallback = '/home') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as never);
}

/** Back disc, centred title, optional trailing action — the stack screen header. */
export function Header({
  title,
  right,
  onBack = () => goBack(),
}: {
  title: string;
  right?: { icon: IconName; label: string; onPress: () => void };
  onBack?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 6, paddingHorizontal: GUTTER, paddingBottom: 12, flexDirection: 'row', alignItems: 'center' }}>
      <StatusBar style="dark" />
      <SoftButton icon="chevronLeft" label="Back" onPress={onBack} />
      <T size={20} weight="medium" color={C.ink} numberOfLines={1} style={{ flex: 1, textAlign: 'center', marginHorizontal: 8 }} accessibilityRole="header">
        {title}
      </T>
      {right ? <SoftButton icon={right.icon} label={right.label} onPress={right.onPress} /> : <View style={{ width: 46 }} />}
    </View>
  );
}
