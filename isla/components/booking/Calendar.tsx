import React, { useState } from 'react';
import { View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInLeft, FadeInRight, ZoomIn } from 'react-native-reanimated';
import { formatMonth, monthGrid, sameDay, startOfDay, WEEKDAY_INITIALS } from '../../lib/dates';
import { C } from '../../theme/colors';
import { Icon } from '../ui/icons';
import { T } from '../ui/kit';
import { Press } from '../ui/Press';

type Props =
  | { mode: 'range'; start: Date | null; end: Date | null; onChange: (start: Date | null, end: Date | null) => void; today: Date }
  | { mode: 'single'; start: Date | null; end?: undefined; onChange: (start: Date | null, end: null) => void; today: Date };

/**
 * Month calendar. In range mode the first tap sets check-in, the second
 * check-out; a tap on or before check-in starts again. Past days are disabled.
 */
export function Calendar(props: Props) {
  const { start, end, today, mode } = props;
  const base = start ?? today;
  const [cursor, setCursor] = useState({ y: base.getFullYear(), m: base.getMonth() });
  // Which way the last month change went, so the new grid slides in from that side.
  const [dir, setDir] = useState(0);
  const weeks = monthGrid(cursor.y, cursor.m);
  const atFirstMonth = cursor.y === today.getFullYear() && cursor.m === today.getMonth();

  const shift = (n: number) => {
    setDir(n);
    Haptics.selectionAsync().catch(() => {});
    setCursor(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  };

  const pick = (d: Date) => {
    Haptics.selectionAsync().catch(() => {});
    if (props.mode === 'single') return props.onChange(d, null);
    if (!start || end || d <= start) props.onChange(d, null);
    else props.onChange(start, d);
  };

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <Press onPress={() => shift(-1)} disabled={atFirstMonth} accessibilityRole="button" accessibilityLabel="Previous month" hitSlop={10} style={{ opacity: atFirstMonth ? 0.25 : 1, padding: 4 }}>
          <Icon name="chevronLeft" color={C.ink} size={20} />
        </Press>
        <T size={16} weight="semibold" color={C.ink} style={{ flex: 1, textAlign: 'center' }} accessibilityRole="header">
          {formatMonth(cursor.y, cursor.m)}
        </T>
        <Press onPress={() => shift(1)} accessibilityRole="button" accessibilityLabel="Next month" hitSlop={10} style={{ padding: 4 }}>
          <Icon name="chevronRight" color={C.ink} size={20} />
        </Press>
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 6 }}>
        {WEEKDAY_INITIALS.map((d, i) => (
          <T key={i} size={12} weight="medium" color={C.muted} style={{ flex: 1, textAlign: 'center' }}>
            {d}
          </T>
        ))}
      </View>
      <Animated.View key={`${cursor.y}-${cursor.m}`} entering={dir > 0 ? FadeInRight.duration(260) : dir < 0 ? FadeInLeft.duration(260) : undefined}>
      {weeks.map((week, wi) => (
        <View key={wi} style={{ flexDirection: 'row' }}>
          {week.map((d, di) => {
            if (!d) return <View key={di} style={{ flex: 1, height: 42 }} />;
            const past = d < startOfDay(today);
            const isStart = !!start && sameDay(d, start);
            const isEnd = !!end && sameDay(d, end);
            const between = mode === 'range' && !!start && !!end && d > start && d < end;
            const ends = isStart || isEnd;
            return (
              <View key={di} style={{ flex: 1, height: 42, justifyContent: 'center' }}>
                {(between || (isStart && end) || isEnd) && mode === 'range' ? (
                  <Animated.View
                    entering={FadeIn.duration(200)}
                    style={{
                      position: 'absolute',
                      top: 4,
                      bottom: 4,
                      left: isStart ? '50%' : 0,
                      right: isEnd ? '50%' : 0,
                      backgroundColor: C.mist,
                    }}
                  />
                ) : null}
                <Press
                  onPress={() => pick(d)}
                  disabled={past}
                  accessibilityRole="button"
                  accessibilityLabel={d.toDateString()}
                  accessibilityState={{ disabled: past, selected: ends }}
                  scaleTo={0.85}
                  style={{ alignSelf: 'center', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}
                >
                  {ends ? (
                    <Animated.View
                      key={`sel-${d.getTime()}`}
                      entering={ZoomIn.springify().damping(12).stiffness(260)}
                      style={{ position: 'absolute', width: 36, height: 36, borderRadius: 18, backgroundColor: C.brand }}
                    />
                  ) : null}
                  <T size={15} weight={ends ? 'semibold' : 'regular'} color={ends ? C.onBrand : past ? '#BDBDBD' : C.ink}>
                    {d.getDate()}
                  </T>
                </Press>
              </View>
            );
          })}
        </View>
      ))}
      </Animated.View>
    </View>
  );
}
