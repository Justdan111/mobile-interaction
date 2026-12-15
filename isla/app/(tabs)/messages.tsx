import React from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { rise, TabScene } from '../../components/motion';
import { useTabBarSpace } from '../../components/tabs/GlassTabBar';
import { Empty, GUTTER, Photo, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { TabHeader } from '../../components/ui/TabHeader';
import { stayById } from '../../data/catalog';
import { timeAgo } from '../../lib/dates';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

export default function Messages() {
  const { threads } = useStore();
  const bottom = useTabBarSpace();
  const sorted = [...threads].sort((a, b) => (b.messages.at(-1)?.at ?? Infinity) - (a.messages.at(-1)?.at ?? Infinity));

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <StatusBar style="dark" />
      <TabScene>
      <TabHeader title="Messages" subtitle="Chat with your hotels" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: bottom, gap: 10 }} showsVerticalScrollIndicator={false}>
        {sorted.length === 0 ? (
          <Empty icon="chat" title="No messages" body="Questions for a hotel? Tap the chat button on any stay." />
        ) : (
          sorted.map((t, i) => {
            const stay = stayById(t.stayId);
            if (!stay) return null;
            const last = t.messages.at(-1);
            return (
              <Animated.View key={t.id} entering={rise(i)} layout={LinearTransition.springify().damping(18)}>
              <Press
                onPress={() => router.push(`/chat/${t.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`${stay.name}${t.unread ? `, ${t.unread} unread` : ''}. ${last?.text ?? 'No messages yet'}`}
                style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 22, padding: 12 }}
              >
                <Photo slug={stay.photo} style={{ width: 56, height: 56, borderRadius: 28 }} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <T size={16} weight={t.unread ? 'semibold' : 'medium'} color={C.ink} numberOfLines={1} style={{ flex: 1 }}>{stay.name}</T>
                    {last ? <T size={12} color={C.muted}>{timeAgo(last.at)}</T> : null}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                    <T size={14} color={t.unread ? C.ink : C.muted} numberOfLines={1} style={{ flex: 1 }}>
                      {last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'Start the conversation'}
                    </T>
                    {t.unread ? (
                      <View style={{ minWidth: 20, height: 20, borderRadius: 10, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center', marginLeft: 8, paddingHorizontal: 5 }}>
                        <T size={11} weight="bold" color={C.onBrand}>{t.unread}</T>
                      </View>
                    ) : null}
                  </View>
                </View>
              </Press>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
      </TabScene>
    </View>
  );
}
