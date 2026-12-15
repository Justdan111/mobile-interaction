import React, { useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bookingTitle, bookingWhen } from '../../components/cards/BookingCard';
import { Icon } from '../../components/ui/icons';
import { GUTTER, Panel, PrimaryButton, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { money } from '../../lib/pricing';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

/** A ring that swells out of the tick and fades, twice. */
function Ripple({ delay }: { delay: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 1300, easing: Easing.out(Easing.cubic) }), 2, false));
  }, [p, delay]);
  const style = useAnimatedStyle(() => ({ opacity: p.value === 0 ? 0 : 0.45 * (1 - p.value), transform: [{ scale: 1 + p.value * 1.1 }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: 96, height: 96, borderRadius: 48, backgroundColor: C.brand }, style]} />;
}

export default function Confirmed() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings } = useStore();
  const insets = useSafeAreaInsets();
  const b = bookings.find((x) => x.id === id);
  useEffect(() => {
    const t = setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: C.page, paddingTop: insets.top + 40, paddingBottom: insets.bottom + 16, paddingHorizontal: GUTTER }}>
      <StatusBar style="dark" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 96, height: 96, alignItems: 'center', justifyContent: 'center' }}>
          <Ripple delay={300} />
          <Ripple delay={750} />
          <Animated.View entering={ZoomIn.springify().damping(12)} style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View entering={ZoomIn.delay(220).springify().damping(9).stiffness(240)}>
              <Icon name="check" color={C.onBrand} size={48} strokeWidth={2.4} />
            </Animated.View>
          </Animated.View>
        </View>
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
