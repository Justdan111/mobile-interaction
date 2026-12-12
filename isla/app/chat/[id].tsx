import React, { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../../components/ui/Header';
import { Icon } from '../../components/ui/icons';
import { Empty, GUTTER, Photo, T } from '../../components/ui/kit';
import { Press } from '../../components/ui/Press';
import { stayById } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { F, C } from '../../theme/colors';

const SUGGESTIONS = ['What time is check-in?', 'Can you arrange an airport transfer?', 'Is breakfast included?'];

function clock(at: number) {
  const d = new Date(at);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const list = useRef<FlatList>(null);
  const thread = store.threads.find((t) => t.id === id);
  const stay = thread && stayById(thread.stayId);
  const count = thread?.messages.length ?? 0;
  const waiting = thread?.messages.at(-1)?.from === 'me';

  // Reading the thread clears its unread count, including replies that arrive while it is open.
  useEffect(() => {
    if (thread?.unread) store.readThread(thread.id);
  }, [thread?.unread]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setTimeout(() => list.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [count, waiting]);

  if (!thread || !stay) {
    return (
      <View style={{ flex: 1, backgroundColor: C.page }}>
        <Header title="Chat" />
        <Empty icon="chat" title="Conversation not found" body="It may have been removed." action="All messages" onAction={() => router.replace('/messages')} />
      </View>
    );
  }

  const send = (body = text) => {
    if (!body.trim()) return;
    store.send(thread.id, body);
    setText('');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <Header title={stay.name} right={{ icon: 'compass', label: `View ${stay.name}`, onPress: () => router.push(`/stay/${stay.id}`) }} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={list}
          data={thread.messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: 12, gap: 8, flexGrow: 1 }}
          ListHeaderComponent={
            <View style={{ alignItems: 'center', paddingVertical: 16 }}>
              <Photo slug={stay.photo} style={{ width: 64, height: 64, borderRadius: 32 }} />
              <T size={13} color={C.muted} style={{ marginTop: 8 }}>Usually replies within minutes</T>
            </View>
          }
          renderItem={({ item }) => {
            const mine = item.from === 'me';
            return (
              <View style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                <View style={{ backgroundColor: mine ? C.brand : C.card, borderRadius: 20, borderBottomRightRadius: mine ? 6 : 20, borderBottomLeftRadius: mine ? 20 : 6, paddingHorizontal: 14, paddingVertical: 10 }}>
                  <T size={15} color={mine ? C.onBrand : C.ink} style={{ lineHeight: 21 }}>{item.text}</T>
                </View>
                <T size={11} color={C.muted} style={{ marginTop: 3, alignSelf: mine ? 'flex-end' : 'flex-start', marginHorizontal: 6 }}>{clock(item.at)}</T>
              </View>
            );
          }}
          ListFooterComponent={
            waiting ? (
              <View style={{ alignSelf: 'flex-start', backgroundColor: C.card, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, marginTop: 8 }} accessibilityLabel={`${stay.name} is typing`}>
                <T size={15} color={C.muted}>typing…</T>
              </View>
            ) : undefined
          }
        />
        {count === 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: GUTTER, paddingBottom: 10 }}>
            {SUGGESTIONS.map((s) => (
              <Press key={s} onPress={() => send(s)} accessibilityRole="button" style={{ paddingHorizontal: 14, height: 36, borderRadius: 18, backgroundColor: C.mist, justifyContent: 'center' }}>
                <T size={14} color={C.brandText}>{s}</T>
              </Press>
            ))}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 12), gap: 10 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write a message…"
            placeholderTextColor={C.muted}
            multiline
            accessibilityLabel="Message"
            style={{ flex: 1, minHeight: 50, maxHeight: 120, borderRadius: 25, backgroundColor: C.card, paddingHorizontal: 18, paddingTop: 15, paddingBottom: 15, fontFamily: F.regular, fontSize: 16, color: C.ink }}
          />
          <Press
            onPress={() => send()}
            disabled={!text.trim()}
            accessibilityRole="button"
            accessibilityLabel="Send"
            style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center', opacity: text.trim() ? 1 : 0.45 }}
          >
            <Icon name="send" color={C.onBrand} size={21} />
          </Press>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
