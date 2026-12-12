import React from 'react';
import { View } from 'react-native';
import type { City, Flight } from '../../data/catalog';
import { formatDuration } from '../../lib/dates';
import { money } from '../../lib/pricing';
import { C } from '../../theme/colors';
import { Icon } from '../ui/icons';
import { Photo, T } from '../ui/kit';
import { Press } from '../ui/Press';
import { HeartButton } from './PhotoCard';

/** One departure from the traveller's city: times either side of a dashed route. */
export function FlightRoute({ flight, from }: { flight: Flight; from: City }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View>
        <T size={24} weight="semibold" color={C.ink}>{from.airport}</T>
        <T size={13} color={C.muted}>{flight.depart} · {from.city}</T>
      </View>
      <View style={{ flex: 1, alignItems: 'center', marginHorizontal: 10 }}>
        <T size={12} color={C.muted}>{formatDuration(flight.duration)}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 3, alignSelf: 'stretch' }}>
          <View style={{ flex: 1, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: C.line }} />
          <View style={{ transform: [{ rotate: '45deg' }], marginHorizontal: 4 }}>
            <Icon name="plane" color={C.brandText} size={18} />
          </View>
          <View style={{ flex: 1, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: C.line }} />
        </View>
        <T size={12} color={flight.stops ? C.body : C.success}>{flight.stops ? `${flight.stops} stop` : 'Direct'}</T>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <T size={24} weight="semibold" color={C.ink}>{flight.to.code}</T>
        <T size={13} color={C.muted}>{flight.arrive} · {flight.to.city}</T>
      </View>
    </View>
  );
}

export function FlightCard({
  flight,
  from,
  saved,
  onToggleSave,
  onPress,
}: {
  flight: Flight;
  from: City;
  saved: boolean;
  onToggleSave: () => void;
  onPress: () => void;
}) {
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={`Flight from ${from.city} to ${flight.to.city}, ${money(flight.price)}`} pressedStyle={{ transform: [{ scale: 0.985 }] }}>
      <View style={{ backgroundColor: C.card, borderRadius: 22, overflow: 'hidden' }}>
        <Photo slug={flight.photo} style={{ height: 118 }}>
          <View style={{ position: 'absolute', top: 12, right: 12 }}>
            <HeartButton saved={saved} onToggle={onToggleSave} size={36} />
          </View>
        </Photo>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
            <T size={14} weight="medium" color={C.body}>{flight.carrier} · {flight.number}</T>
            <T size={16} weight="semibold" color={C.ink}>
              {money(flight.price)}
              <T size={13} color={C.muted}> one way</T>
            </T>
          </View>
          <FlightRoute flight={flight} from={from} />
        </View>
      </View>
    </Press>
  );
}
