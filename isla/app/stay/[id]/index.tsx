import React, { useState } from 'react';
import { ScrollView, Share, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInRight, LinearTransition, SlideInDown, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PhotoCard } from '../../../components/cards/PhotoCard';
import { EASE_OUT, rise } from '../../../components/motion';
import { Header } from '../../../components/ui/Header';
import { Icon, type IconName } from '../../../components/ui/icons';
import { Empty, GUTTER, Panel, PrimaryButton, SoftButton, T } from '../../../components/ui/kit';
import { Press } from '../../../components/ui/Press';
import { ActionSheet } from '../../../components/ui/Sheet';
import { placeLine, stayById } from '../../../data/catalog';
import { money } from '../../../lib/pricing';
import { useStore } from '../../../lib/store';
import { C } from '../../../theme/colors';

function Offer({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 36, paddingHorizontal: 13, borderRadius: 18, backgroundColor: '#F7F7F7' }}>
      <Icon name={icon} color={C.ink} size={18} />
      <T size={14} weight="medium" color={C.ink} style={{ marginLeft: 6 }}>
        {label}
      </T>
    </View>
  );
}

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row' }} accessibilityLabel={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} strokeWidth={1.2} color={i <= Math.round(rating) ? C.star : C.line} fill={i <= Math.round(rating) ? C.star : C.line} />
      ))}
    </View>
  );
}

export default function StayDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const stay = stayById(id);
  const store = useStore();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [menu, setMenu] = useState(false);
  const [more, setMore] = useState(false);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  if (!stay) {
    return (
      <View style={{ flex: 1, backgroundColor: C.page }}>
        <Header title="Details" />
        <Empty icon="compass" title="Stay not found" body="This listing is no longer available." action="Back to home" onAction={() => router.replace('/home')} />
      </View>
    );
  }

  const saved = store.saved.includes(stay.id);
  const openChat = () => router.push(`/chat/${store.threadFor(stay.id)}`);
  const share = () => Share.share({ message: `${stay.name} in ${stay.city} — from ${money(stay.price)} a night on Isla.` }).catch(() => {});
  const footer = 58 + 24 + Math.max(insets.bottom, 12);

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <StatusBar style="dark" />
      <Header title="Details" right={{ icon: 'more', label: 'More options', onPress: () => setMenu(true) }} />
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: footer + 16 }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={rise(0)} style={{ paddingHorizontal: GUTTER }}>
          <PhotoCard
            photo={stay.photo}
            rating={stay.rating}
            location={stay.city}
            title={stay.name}
            height={Math.round((width - GUTTER * 2) * 1.16)}
            saved={saved}
            onToggleSave={() => store.toggleSave(stay.id)}
            onArrow={() => router.push(`/stay/${stay.id}/photos`)}
            arrowLabel={`View ${stay.gallery.length} photos`}
            scrollY={scrollY}
          />
        </Animated.View>

        <Animated.View entering={rise(1)}>
        <T size={20} weight="medium" color={C.ink} style={{ marginTop: 22, marginBottom: 12, paddingHorizontal: GUTTER }}>
          What we offer
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 10 }}>
          {stay.offers.map((o, i) => (
            <Animated.View key={o.label} entering={FadeInRight.delay(260 + i * 60).duration(460).easing(EASE_OUT)}>
              <Offer icon={o.icon} label={o.label} />
            </Animated.View>
          ))}
        </ScrollView>
        </Animated.View>

        <Animated.View entering={rise(2)} layout={LinearTransition.duration(260)} style={{ paddingHorizontal: GUTTER, marginTop: 22 }}>
          <T size={20} weight="medium" color={C.ink} style={{ marginBottom: 8 }}>
            Description
          </T>
          <T size={16} color={C.body} numberOfLines={more ? undefined : 3} style={{ lineHeight: 23 }}>
            {stay.description}
          </T>
          <Press onPress={() => setMore((m) => !m)} accessibilityRole="button" hitSlop={8} style={{ alignSelf: 'flex-start', marginTop: 6 }}>
            <T size={15} weight="medium" color={C.brandText}>
              {more ? 'Show less' : 'Read more'}
            </T>
          </Press>
        </Animated.View>

        <Animated.View entering={rise(3)} layout={LinearTransition.duration(260)} style={{ paddingHorizontal: GUTTER, marginTop: 22, gap: 12 }}>
          <Panel style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <T size={13} color={C.muted}>Price from</T>
              <T size={22} weight="semibold" color={C.ink}>
                {money(stay.price)}
                <T size={15} color={C.muted}> / night</T>
              </T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <T size={13} color={C.muted}>{placeLine(stay)}</T>
              <T size={13} color={C.success} weight="medium">Free cancellation</T>
            </View>
          </Panel>

          <Panel>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <T size={18} weight="medium" color={C.ink}>Reviews</T>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon name="star" color={C.star} fill={C.star} size={16} strokeWidth={1.2} />
                <T size={15} weight="semibold" color={C.ink} style={{ marginLeft: 4 }}>{stay.rating.toFixed(1)}</T>
                <T size={14} color={C.muted}> · {stay.reviewCount.toLocaleString('en-US')} reviews</T>
              </View>
            </View>
            {stay.reviews.map((r, i) => (
              <View key={r.name} style={{ paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: '#F0F0F0' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.mist, alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                    <T size={14} weight="semibold" color={C.brandText}>{r.name[0]}</T>
                  </View>
                  <View style={{ flex: 1 }}>
                    <T size={15} weight="medium" color={C.ink}>{r.name}</T>
                    <T size={12} color={C.muted}>{r.when}</T>
                  </View>
                  <Stars rating={r.rating} />
                </View>
                <T size={15} color={C.body} style={{ lineHeight: 21 }}>{r.text}</T>
              </View>
            ))}
          </Panel>

          <Panel>
            <T size={18} weight="medium" color={C.ink} style={{ marginBottom: 10 }}>Good to know</T>
            {[
              { icon: 'clock' as const, text: 'Check-in from 14:00 · Check-out by 11:00' },
              { icon: 'shield' as const, text: 'Free cancellation up to 48 hours before check-in' },
              { icon: 'card' as const, text: 'Pay now or at the property' },
            ].map((r) => (
              <View key={r.text} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 7 }}>
                <Icon name={r.icon} color={C.body} size={19} />
                <T size={15} color={C.body} style={{ marginLeft: 10, flex: 1 }}>{r.text}</T>
              </View>
            ))}
          </Panel>
        </Animated.View>
      </Animated.ScrollView>

      <Animated.View entering={SlideInDown.delay(220).duration(520).easing(EASE_OUT)} pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <LinearGradient pointerEvents="none" colors={['rgba(239,239,239,0)', C.page]} style={{ height: 24 }} />
        <View style={{ backgroundColor: C.page, flexDirection: 'row', alignItems: 'center', paddingHorizontal: GUTTER, paddingBottom: Math.max(insets.bottom, 12) }}>
          <SoftButton icon="chat" label={`Message ${stay.name}`} size={58} onPress={openChat} />
          <PrimaryButton label="Book Now" onPress={() => router.push(`/book/${stay.id}`)} style={{ flex: 1, marginLeft: 14 }} />
        </View>
      </Animated.View>

      <ActionSheet
        visible={menu}
        onClose={() => setMenu(false)}
        title={stay.name}
        actions={[
          { icon: 'share', label: 'Share', onPress: share },
          { icon: 'heart', label: saved ? 'Remove from saved' : 'Save', onPress: () => store.toggleSave(stay.id) },
          { icon: 'image', label: 'View photos', onPress: () => router.push(`/stay/${stay.id}/photos`) },
          { icon: 'chat', label: 'Message the hotel', onPress: openChat },
        ]}
      />
    </View>
  );
}
