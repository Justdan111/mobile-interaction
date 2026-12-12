import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SwipeToStart } from '../components/onboarding/SwipeToStart';
import { GUTTER, Photo, T } from '../components/ui/kit';
import { photos } from '../lib/media';
import { C } from '../theme/colors';

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const scrim = photos['hero-island'].scrim;
  return (
    <View style={{ flex: 1, backgroundColor: C.black }}>
      <StatusBar style="light" />
      <Photo slug="hero-island" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <LinearGradient
          colors={['rgba(0,0,0,0)', `rgba(4,22,30,${(scrim * 0.6).toFixed(2)})`, `rgba(4,22,30,${Math.min(0.92, scrim + 0.12).toFixed(2)})`]}
          locations={[0.38, 0.66, 1]}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />
      </Photo>
      <View style={{ position: 'absolute', left: GUTTER + 4, right: GUTTER + 4, bottom: insets.bottom + 22 }}>
        <Animated.View entering={FadeInDown.duration(700).delay(150)}>
          <T size={30} weight="semibold" color={C.white} style={{ lineHeight: 37, letterSpacing: -0.4 }} accessibilityRole="header">
            Easy way to book your hotel with us!
          </T>
          <T size={16} color="rgba(255,255,255,0.9)" style={{ marginTop: 8 }}>
            Also book flights tickets, place and many more.
          </T>
        </Animated.View>
        <Animated.View entering={FadeInDown.duration(700).delay(350)} style={{ marginTop: 26 }}>
          <SwipeToStart label="Swipe to get started" onComplete={() => router.replace('/home')} />
        </Animated.View>
      </View>
    </View>
  );
}
