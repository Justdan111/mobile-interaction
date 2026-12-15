import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import type { PhotoSlug } from '../../lib/media';
import { C } from '../../theme/colors';
import { Icon } from '../ui/icons';
import { Glass, Photo, Scrim, T } from '../ui/kit';
import { Press } from '../ui/Press';

export function RatingPill({ rating }: { rating: number }) {
  return (
    <Glass style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, height: 34, borderRadius: 17 }}>
      <Icon name="star" color={C.star} fill={C.star} size={17} strokeWidth={1.2} />
      <T size={15} weight="medium" color={C.white} style={{ marginLeft: 5 }}>
        {rating.toFixed(1)}
      </T>
    </Glass>
  );
}

/**
 * Saved: red heart on a white disc. Not saved: white outline on glass.
 * Saving pops the heart and sends a ring out from it; unsaving just settles.
 */
export function HeartButton({ saved, onToggle, size = 40 }: { saved: boolean; onToggle: () => void; size?: number }) {
  const pop = useSharedValue(1);
  const ring = useSharedValue(0);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value === 0 ? 0 : 1 - ring.value,
    transform: [{ scale: 0.8 + ring.value * 0.9 }],
  }));

  const press = () => {
    Haptics.impactAsync(saved ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (!saved) {
      pop.value = withSequence(withSpring(1.32, { damping: 6, stiffness: 420 }), withSpring(1, { damping: 10, stiffness: 220 }));
      ring.value = 0;
      ring.value = withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }, () => {
        ring.value = 0;
      });
    } else {
      pop.value = withSequence(withTiming(0.82, { duration: 90 }), withSpring(1, { damping: 12, stiffness: 260 }));
    }
    onToggle();
  };
  const icon = <Icon name="heart" color={saved ? C.heart : C.white} fill={saved ? C.heart : 'none'} size={size * 0.52} strokeWidth={saved ? 1.2 : 1.8} />;
  return (
    <Press onPress={press} hitSlop={8} accessibilityRole="button" accessibilityLabel={saved ? 'Remove from saved' : 'Save'} accessibilityState={{ selected: saved }}>
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: C.heart }, ringStyle]}
      />
      <Animated.View style={popStyle}>
        {saved ? (
          <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: 'rgba(255,255,255,0.88)', alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
        ) : (
          <Glass style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>{icon}</Glass>
        )}
      </Animated.View>
    </Press>
  );
}

/**
 * The full-bleed photo card: rating top-left, heart top-right, place and name
 * bottom-left over a scrim, and an arrow disc bottom-right.
 */
export function PhotoCard({
  photo,
  rating,
  location,
  title,
  saved,
  onToggleSave,
  onPress,
  onArrow,
  arrowLabel = 'Open',
  height,
  style,
  extra,
  scrollY,
}: {
  photo: PhotoSlug;
  rating?: number | null;
  location: string;
  title: string;
  saved?: boolean;
  onToggleSave?: () => void;
  onPress?: () => void;
  onArrow?: () => void;
  arrowLabel?: string;
  height: number;
  style?: StyleProp<ViewStyle>;
  /** Small line under the title, e.g. a price. */
  extra?: string;
  /** Scroll offset of the containing list; the photo drifts against it. */
  scrollY?: SharedValue<number>;
}) {
  const body = (
    <Photo slug={photo} style={[{ height, borderRadius: 22 }, style]} scrollY={scrollY}>
      <Scrim slug={photo} />
      <View style={{ position: 'absolute', top: 14, left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' }}>
        {rating != null ? <RatingPill rating={rating} /> : <View />}
        {onToggleSave ? <HeartButton saved={!!saved} onToggle={onToggleSave} /> : null}
      </View>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16, flexDirection: 'row', alignItems: 'flex-end' }}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <Icon name="pin" color={C.white} size={16} />
            <T size={14} color={C.white} style={{ marginLeft: 5 }} numberOfLines={1}>
              {location}
            </T>
          </View>
          <T size={21} weight="medium" color={C.white} numberOfLines={2} style={{ lineHeight: 27 }}>
            {title}
          </T>
          {extra ? (
            <T size={14} weight="medium" color="rgba(255,255,255,0.92)" style={{ marginTop: 2 }}>
              {extra}
            </T>
          ) : null}
        </View>
        {onArrow ? (
          <Press onPress={onArrow} hitSlop={6} accessibilityRole="button" accessibilityLabel={arrowLabel}>
            <Glass style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }} tint="rgba(0,0,0,0.18)">
              <Icon name="arrowUpRight" color={C.white} size={21} />
            </Glass>
          </Press>
        ) : null}
      </View>
    </Photo>
  );
  if (!onPress) return body;
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}, ${location}`} scaleTo={0.975}>
      {body}
    </Press>
  );
}
