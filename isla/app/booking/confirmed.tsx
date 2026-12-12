import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bookingTitle, bookingWhen } from '../../components/cards/BookingCard';
import { Icon } from '../../components/ui/icons';
import { GUTTER, Panel, PrimaryButton, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { money } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

export default function Confirmed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings } = useStore();
  const insets = useSafeAreaInsets();
  const b = bookings.find((x) => x.id === id);

  return (
    <View style={{ flex: 1, backgroundColor: C.page, paddingTop: insets.top + 40, paddingBottom: insets.bottom + 16, paddingHorizontal: GUTTER }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View entering={ZoomIn.springify().damping(12)} style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" color={C.onBrand} size={48} strokeWidth={2.4} />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={{ alignItems: 'center', alignSelf: 'stretch' }}>
          <T size={26} weight="semibold" color={C.ink} style={{ marginTop: 24 }} accessibilityRole="header">
            You’re booked!
          </T>
          <T size={16} color={C.body} style={{ marginTop: 6, textAlign: 'center' }}>
            We’ve sent the details to your email. You can manage this trip from Bookings.
          </T>
          {b ? (
            <Panel style={{ alignSelf: 'stretch', marginTop: 28 }}>
              {[
                ['Booking', bookingTitle(b)],
                ['When', bookingWhen(b)],
                [b.type === 'stay' ? 'Room' : 'Cabin', b.option],
                [b.type === 'stay' ? 'Guests' : 'Passengers', String(b.guests)],
                ['Total', money(b.total)],
                ['Reference', b.ref],
              ].map(([k, v]) => (
                <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                  <T size={15} color={C.muted}>{k}</T>
                  <T size={15} weight="medium" color={C.ink} style={{ flexShrink: 1, textAlign: 'right', marginLeft: 16 }}>{v}</T>
                </View>
              ))}
            </Panel>
          ) : null}
        </Animated.View>
      </View>
      <PrimaryButton label="View my bookings" onPress={() => router.dismissTo('/bookings')} />
      <Press onPress={() => router.dismissTo('/home')} accessibilityRole="button" style={{ height: 50, alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
        <T size={16} weight="medium" color={C.brandText}>Back to home</T>
      </Press>
    </View>
  );
}
