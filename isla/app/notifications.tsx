import React from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeOut, ZoomIn } from 'react-native-reanimated';
import { rise } from '../components/motion';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../components/ui/Header';
import { Icon } from '../components/ui/icons';
import { Empty, GUTTER, T } from '../components/ui/kit';
import { Press } from '../components/ui/Press';
import { timeAgo } from '../lib/dates';
import { useStore } from '../lib/store';
import { C } from '../theme/colors';

export default function Notifications() {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const unread = store.notices.some((n) => !n.read);

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <Header title="Notifications" right={unread ? { icon: 'check', label: 'Mark all as read', onPress: store.readAllNotices } : undefined} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: insets.bottom + 24, gap: 10 }}>
        {store.notices.length === 0 ? (
          <Empty icon="bell" title="You’re all caught up" body="Trip reminders and messages will appear here." />
        ) : (
          store.notices.map((n, i) => (
            <Animated.View key={n.id} entering={rise(i)}>
            <Press
              onPress={() => {
                store.readNotice(n.id);
                router.push(n.href as never);
              }}
              accessibilityRole="button"
              accessibilityLabel={`${n.read ? '' : 'Unread. '}${n.title}. ${n.body}`}
              style={{ flexDirection: 'row', backgroundColor: n.read ? C.card : '#F4F9FE', borderRadius: 20, padding: 14 }}
            >
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.mist, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={n.href.startsWith('/chat') ? 'chat' : n.href.startsWith('/booking') ? 'calendar' : 'bell'} color={C.brandText} size={20} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <T size={15} weight={n.read ? 'medium' : 'semibold'} color={C.ink} style={{ flex: 1 }}>{n.title}</T>
                  <T size={12} color={C.muted}>{timeAgo(n.at)}</T>
                </View>
                <T size={14} color={C.body} style={{ marginTop: 2 }}>{n.body}</T>
              </View>
              {!n.read ? (
                <Animated.View entering={ZoomIn} exiting={FadeOut.duration(200)} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.brand, marginLeft: 8, marginTop: 6 }} />
              ) : null}
            </Press>
            </Animated.View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
