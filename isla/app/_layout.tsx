import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { StoreProvider } from '../lib/store';
import { C } from '../theme/colors';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

  // A failed font load still has to release the splash, or the app hangs on it.
  const ready = loaded || !!error;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StoreProvider>
          <StatusBar style="dark" />
          {/* Pushes slide in from the right with a full-width swipe back; listings rise
              into place like a card opening; checkout comes up from below; overlays fade. */}
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: C.page },
              animation: 'slide_from_right',
              fullScreenGestureEnabled: true,
            }}
          >
            <Stack.Screen name="index" options={{ contentStyle: { backgroundColor: C.black } }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade', animationDuration: 450 }} />
            <Stack.Screen name="stay/[id]/index" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="place/[id]" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="flight/[id]" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="book/[id]" options={{ animation: 'slide_from_bottom', fullScreenGestureEnabled: false }} />
            <Stack.Screen
              name="stay/[id]/photos"
              options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}
            />
            <Stack.Screen name="filters" options={{ presentation: 'modal' }} />
            <Stack.Screen name="location" options={{ presentation: 'modal' }} />
            <Stack.Screen name="search" options={{ animation: 'fade', animationDuration: 220 }} />
            <Stack.Screen name="booking/confirmed" options={{ animation: 'fade', gestureEnabled: false }} />
          </Stack>
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
