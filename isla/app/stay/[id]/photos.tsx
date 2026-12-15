import React, { useState } from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../../components/ui/icons';
import { Glass, T } from '../../../components/ui/kit';
import { Press } from '../../../components/ui/Press';
import { stayById } from '../../../data/catalog';
import { photos, type PhotoSlug } from '../../../lib/media';
import { C } from '../../../theme/colors';

const ZOOM = 2.4;
const MAX_ZOOM = 4;
const SPRING = { damping: 20, stiffness: 220 };
/** Drag distance or flick speed that closes the gallery. */
const DISMISS_DISTANCE = 140;
const DISMISS_VELOCITY = 900;

/**
 * One photo. Double-tap zooms toward the tapped point and back; pinch zooms
 * freely; while zoomed a drag moves the photo. At rest a vertical drag is
 * handed to the gallery to dismiss it.
 */
function ZoomablePhoto({
  slug,
  width,
  height,
  dragY,
  onZoom,
  onDismiss,
  label,
}: {
  slug: PhotoSlug;
  width: number;
  height: number;
  dragY: SharedValue<number>;
  onZoom: (zoomed: boolean) => void;
  onDismiss: () => void;
  label: string;
}) {
  const [zoomed, setZoomed] = useState(false);
  const scale = useSharedValue(1);
  const base = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const start = useSharedValue({ x: 0, y: 0 });
  const photoH = Math.min(height, width / photos[slug].aspect);

  const report = (z: boolean) => {
    setZoomed(z);
    onZoom(z);
  };

  const reset = () => {
    'worklet';
    scale.value = withSpring(1, SPRING);
    tx.value = withSpring(0, SPRING);
    ty.value = withSpring(0, SPRING);
    base.value = 1;
    scheduleOnRN(report, false);
  };

  // Keeps a zoomed photo from being dragged past its own edges.
  const clampPan = (x: number, y: number, s: number) => {
    'worklet';
    const mx = Math.max(0, (width * s - width) / 2);
    const my = Math.max(0, (photoH * s - height) / 2);
    return { x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  };

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: (e) => {
      'worklet';
      if (scale.value > 1.01) return reset();
      const p = clampPan((width / 2 - e.x) * (ZOOM - 1), (height / 2 - e.y) * (ZOOM - 1), ZOOM);
      scale.value = withSpring(ZOOM, SPRING);
      tx.value = withSpring(p.x, SPRING);
      ty.value = withSpring(p.y, SPRING);
      base.value = ZOOM;
      scheduleOnRN(report, true);
    },
  });

  const pinch = usePinchGesture({
    onUpdate: (e) => {
      'worklet';
      scale.value = Math.min(MAX_ZOOM, Math.max(0.85, base.value * e.scale));
    },
    onDeactivate: () => {
      'worklet';
      if (scale.value < 1.08) return reset();
      base.value = scale.value;
      const p = clampPan(tx.value, ty.value, scale.value);
      tx.value = withSpring(p.x, SPRING);
      ty.value = withSpring(p.y, SPRING);
      scheduleOnRN(report, true);
    },
  });

  const pan = usePanGesture({
    // At rest only vertical drags are ours, so horizontal swipes still page the
    // gallery; zoomed in, a drag in any direction moves the photo.
    activeOffsetX: zoomed ? [-4, 4] : [-10000, 10000],
    activeOffsetY: zoomed ? [-4, 4] : [-12, 12],
    failOffsetX: zoomed ? [-10000, 10000] : [-14, 14],
    onBegin: () => {
      'worklet';
      start.value = { x: tx.value, y: ty.value };
    },
    onUpdate: (e) => {
      'worklet';
      if (scale.value > 1.01) {
        const p = clampPan(start.value.x + e.translationX, start.value.y + e.translationY, scale.value);
        tx.value = p.x;
        ty.value = p.y;
      } else {
        dragY.value = e.translationY;
      }
    },
    onDeactivate: (e) => {
      'worklet';
      if (scale.value > 1.01) return;
      if (Math.abs(dragY.value) > DISMISS_DISTANCE || Math.abs(e.velocityY) > DISMISS_VELOCITY) {
        dragY.value = withTiming(Math.sign(dragY.value || e.velocityY) * height, { duration: 220 }, () => scheduleOnRN(onDismiss));
      } else {
        dragY.value = withSpring(0, SPRING);
      }
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);

  const style = useAnimatedStyle(() => {
    const drag = scale.value > 1.01 ? 0 : dragY.value;
    return {
      transform: [{ translateX: tx.value }, { translateY: ty.value + drag }, { scale: scale.value * (1 - Math.min(Math.abs(drag), 400) / 1600) }],
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <View style={{ width, height, justifyContent: 'center' }}>
        <Animated.View style={style}>
          <Image source={photos[slug].source} style={{ width, height: photoH }} contentFit="contain" accessibilityLabel={label} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

/** Full-screen gallery for one stay: swipe between photos, zoom, swipe down to close. */
export default function Photos() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const stay = stayById(id);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const dragY = useSharedValue(0);
  const gallery = stay?.gallery ?? [];
  const close = () => (router.canGoBack() ? router.back() : router.replace(`/stay/${id}`));

  const backdrop = useAnimatedStyle(() => ({ opacity: 1 - Math.min(Math.abs(dragY.value) / 420, 0.85) }));
  const chrome = useAnimatedStyle(() => ({ opacity: zoomed ? 0 : 1 - Math.min(Math.abs(dragY.value) / 120, 1) }));

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.black }, backdrop]} />
      <FlatList
        data={gallery}
        keyExtractor={(s) => s}
        horizontal
        pagingEnabled
        scrollEnabled={!zoomed}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <ZoomablePhoto slug={item} width={width} height={height} dragY={dragY} onZoom={setZoomed} onDismiss={close} label={`${stay?.name} photo`} />
        )}
      />
      <Animated.View
        entering={FadeIn.delay(150)}
        pointerEvents={zoomed ? 'none' : 'box-none'}
        style={[{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, chrome]}
      >
        <Press onPress={close} accessibilityRole="button" accessibilityLabel="Close photos" hitSlop={8}>
          <Glass style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" color={C.white} size={22} />
          </Glass>
        </Press>
        <Glass style={{ height: 34, borderRadius: 17, paddingHorizontal: 14, justifyContent: 'center' }}>
          <T size={14} weight="medium" color={C.white}>
            {index + 1} / {gallery.length}
          </T>
        </Glass>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', bottom: insets.bottom + 24, left: 0, right: 0, alignItems: 'center' }, chrome]}>
        <T size={16} weight="medium" color={C.white}>{stay?.name}</T>
        <T size={12} color="rgba(255,255,255,0.7)" style={{ marginTop: 2 }}>Double-tap to zoom · swipe down to close</T>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
          {gallery.map((s, i) => (
            <Dot key={s} active={i === index} />
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

function Dot({ active }: { active: boolean }) {
  const style = useAnimatedStyle(() => ({
    width: withSpring(active ? 18 : 6, SPRING),
    backgroundColor: active ? C.white : 'rgba(255,255,255,0.45)',
  }));
  return <Animated.View style={[{ height: 6, borderRadius: 3 }, style]} />;
}
