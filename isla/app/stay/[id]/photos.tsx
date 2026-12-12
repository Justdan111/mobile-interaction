import React, { useState } from 'react';
import { FlatList, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../../components/ui/icons';
import { Glass, T } from '../../../components/ui/kit';
import { Press } from '../../../components/ui/Press';
import { stayById } from '../../../data/catalog';
import { photos } from '../../../lib/media';
import { C } from '../../../theme/colors';

/** Full-screen swipeable gallery for one stay. */
export default function Photos() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const stay = stayById(id);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const gallery = stay?.gallery ?? [];
  const close = () => (router.canGoBack() ? router.back() : router.replace(`/stay/${id}`));

  return (
    <View style={{ flex: 1, backgroundColor: C.black }}>
      <StatusBar style="light" />
      <FlatList
        data={gallery}
        keyExtractor={(s) => s}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={{ width, height, justifyContent: 'center' }}>
            <Image source={photos[item].source} style={{ width, height: width / photos[item].aspect }} contentFit="contain" accessibilityLabel={`${stay?.name} photo`} />
          </View>
        )}
      />
      <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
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
      </View>
      <View style={{ position: 'absolute', bottom: insets.bottom + 24, left: 0, right: 0, alignItems: 'center' }}>
        <T size={16} weight="medium" color={C.white}>{stay?.name}</T>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
          {gallery.map((s, i) => (
            <View key={s} style={{ width: i === index ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: i === index ? C.white : 'rgba(255,255,255,0.45)' }} />
          ))}
        </View>
      </View>
    </View>
  );
}
