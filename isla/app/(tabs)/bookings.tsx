import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BookingCard } from '../../components/cards/BookingCard';
import { rise, TabScene } from '../../components/motion';
import { useTabBarSpace } from '../../components/tabs/GlassTabBar';
import { Empty, GUTTER } from '../../components/ui/kit';
import { Segments, TabHeader } from '../../components/ui/TabHeader';
import { splitBookings } from '../../lib/bookings';
import { startOfDay } from '../../lib/dates';
import { useStore } from '../../lib/store';
import { C } from '../../theme/colors';

type Tab = 'upcoming' | 'past' | 'cancelled';

export default function Bookings() {
  const { bookings } = useStore();
  const bottom = useTabBarSpace();
  const [tab, setTab] = useState<Tab>('upcoming');
  const groups = splitBookings(bookings, startOfDay(new Date()));
  const list = groups[tab];

  return (
    <View style={{ flex: 1, backgroundColor: C.page }}>
      <StatusBar style="dark" />
      <TabScene>
      <TabHeader title="Bookings" subtitle={groups.upcoming.length ? `${groups.upcoming.length} upcoming ${groups.upcoming.length === 1 ? 'trip' : 'trips'}` : 'No trips planned yet'} />
      <Segments
        value={tab}
        onChange={setTab}
        options={[
          { id: 'upcoming', label: 'Upcoming', count: groups.upcoming.length },
          { id: 'past', label: 'Past', count: groups.past.length },
          { id: 'cancelled', label: 'Cancelled', count: groups.cancelled.length },
        ]}
      />
      <ScrollView contentContainerStyle={{ padding: GUTTER, paddingBottom: bottom, gap: 12 }} showsVerticalScrollIndicator={false}>
        {list.length === 0 ? (
          <Empty
            icon="calendar"
            title={tab === 'upcoming' ? 'No upcoming trips' : tab === 'past' ? 'No past trips' : 'No cancellations'}
            body={tab === 'upcoming' ? 'When you book a hotel or a flight it will show up here.' : 'Nothing to show in this list.'}
            action={tab === 'upcoming' ? 'Find a stay' : undefined}
            onAction={tab === 'upcoming' ? () => router.navigate('/home') : undefined}
          />
        ) : (
          list.map((b, i) => (
            <Animated.View key={`${tab}-${b.id}`} entering={rise(i)} exiting={FadeOut.duration(180)} layout={LinearTransition.springify().damping(18)}>
              <BookingCard booking={b} past={tab === 'past'} onPress={() => router.push(`/booking/${b.id}`)} />
            </Animated.View>
          ))
        )}
      </ScrollView>
      </TabScene>
    </View>
  );
}
