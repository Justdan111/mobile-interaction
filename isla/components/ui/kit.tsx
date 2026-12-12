import React from 'react';
import { ActivityIndicator, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { photos, type PhotoSlug } from '../../lib/media';
import { C, F } from '../../theme/colors';
import { Icon, type IconName } from './icons';
import { Press } from './Press';

export const GUTTER = 16;

type Weight = keyof typeof F;

/** Inter text. Colour is required: the surface underneath decides it. */
export function T({
  size = 15,
  weight = 'regular',
  color,
  style,
  ...rest
}: TextProps & { size?: number; weight?: Weight; color: string; style?: StyleProp<TextStyle> }) {
  return <Text {...rest} style={[{ fontFamily: F[weight], fontSize: size, color, lineHeight: Math.round(size * 1.35) }, style]} />;
}

/** How far a parallax photo may drift; the image is oversized by this much top and bottom. */
const DRIFT = 40;

function ParallaxImage({ source, scrollY }: { source: number; scrollY: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const y = scrollY.value;
    // Pulling down past the top stretches the photo; scrolling up lets it lag behind the card.
    return y < 0
      ? { transform: [{ translateY: y / 2 }, { scale: 1 + -y / 300 }] }
      : { transform: [{ translateY: interpolate(y, [0, 400], [0, DRIFT], Extrapolation.CLAMP) }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', top: -DRIFT, left: 0, right: 0, bottom: -DRIFT }, style]}>
      <Image source={source} style={{ flex: 1 }} contentFit="cover" transition={200} />
    </Animated.View>
  );
}

export function Photo({
  slug,
  style,
  children,
  scrollY,
}: {
  slug: PhotoSlug;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  /** When given, the image drifts against this scroll offset. */
  scrollY?: SharedValue<number>;
}) {
  const p = photos[slug];
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: p.tint }, style]}>
      {scrollY ? (
        <ParallaxImage source={p.source} scrollY={scrollY} />
      ) : (
        <Image source={p.source} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" transition={200} />
      )}
      {children}
    </View>
  );
}

/**
 * Bottom-up darkening so white type reads on any photo. Its strength comes
 * from the photo itself (measured by tools/make-art.py), not from the caller.
 */
export function Scrim({ slug, height = '55%' }: { slug: PhotoSlug; height?: `${number}%` | number }) {
  const s = photos[slug].scrim;
  return (
    <LinearGradient
      pointerEvents="none"
      colors={['rgba(0,0,0,0)', `rgba(0,0,0,${(s * 0.55).toFixed(2)})`, `rgba(0,0,0,${s})`]}
      locations={[0, 0.5, 1]}
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height }}
    />
  );
}

/** Frosted pill or disc laid over a photo. */
export function Glass({
  style,
  children,
  tint = 'rgba(255,255,255,0.14)',
}: {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  tint?: string;
}) {
  return (
    <View style={[{ overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' }, style]}>
      <BlurView intensity={28} tint="dark" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: tint }} />
      {children}
    </View>
  );
}

/** The soft white disc used for header and toolbar actions on the grey page. */
export function SoftButton({
  icon,
  label,
  onPress,
  size = 46,
  iconColor = C.ink,
  badge,
  style,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  size?: number;
  iconColor?: string;
  badge?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
        },
        style,
      ]}
    >
      <LinearGradient
        colors={['#FFFFFF', '#E9E9E9']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={{ flex: 1, borderRadius: size / 2, borderWidth: 1, borderColor: '#FFFFFF' }}
      >
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} color={iconColor} size={Math.round(size * 0.46)} />
        </View>
      </LinearGradient>
      {badge ? (
        <View style={{ position: 'absolute', top: size * 0.22, right: size * 0.26, width: 9, height: 9, borderRadius: 5, backgroundColor: C.heart, borderWidth: 1.5, borderColor: '#FFFFFF' }} />
      ) : null}
    </Press>
  );
}

/** Pressed-in field surface: darker at the top, like light falling into a groove. */
export function Inset({ style, children }: { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  return (
    <LinearGradient colors={['#E2E2E2', '#F6F6F6']} style={[{ borderRadius: 26, borderWidth: 1, borderColor: '#F7F7F7' }, style]}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>{children}</View>
    </LinearGradient>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Swaps the label for a spinner and ignores presses. */
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Press
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy: loading }}
      style={[{ height: 58, borderRadius: 29, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.45 : 1 }, style]}
    >
      {loading ? (
        <ActivityIndicator color={C.onBrand} />
      ) : (
        <T size={18} weight="medium" color={C.onBrand}>
          {label}
        </T>
      )}
    </Press>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: GUTTER, marginBottom: 12 }}>
      <T size={20} weight="medium" color={C.ink}>
        {title}
      </T>
      {action && onAction ? (
        <Press onPress={onAction} accessibilityRole="button" accessibilityLabel={action} hitSlop={10}>
          <T size={15} weight="medium" color={C.brandText}>
            {action}
          </T>
        </Press>
      ) : null}
    </View>
  );
}

/** A white rounded panel on the grey page. */
export function Panel({ style, children }: { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  return <View style={[{ backgroundColor: C.card, borderRadius: 22, padding: 16 }, style]}>{children}</View>;
}

export function Empty({ icon, title, body, action, onAction }: { icon: IconName; title: string; body: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: 40, paddingVertical: 60 }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: C.mist, alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
        <Icon name={icon} color={C.brandText} size={30} />
      </View>
      <T size={18} weight="semibold" color={C.ink} style={{ textAlign: 'center', marginBottom: 6 }}>
        {title}
      </T>
      <T size={15} color={C.body} style={{ textAlign: 'center' }}>
        {body}
      </T>
      {action && onAction ? <PrimaryButton label={action} onPress={onAction} style={{ marginTop: 22, paddingHorizontal: 28, height: 50 }} /> : null}
    </View>
  );
}
