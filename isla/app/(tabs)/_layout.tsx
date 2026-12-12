import React, { useRef } from 'react';
import { usePathname } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { GlassTabBar, TabItem, TABS, type TabDef } from '../../components/tabs/GlassTabBar';
import { useStore } from '../../lib/store';

// expo-router/ui's onPress checks `isDefaultPrevented()` before switching
// tabs, but TabItem's onPress has no event to forward.
const PRESS_EVENT_STUB = { isDefaultPrevented: () => false, defaultPrevented: false } as never;

function Trigger({ tab, isFocused, onPress, badge }: TabTriggerSlotProps & { tab: TabDef; badge?: number }) {
  return <TabItem tab={tab} isFocused={Boolean(isFocused)} onPress={() => onPress?.(PRESS_EVENT_STUB)} badge={badge} />;
}

export default function TabsLayout() {
  const { threads } = useStore();
  const pathname = usePathname();
  const unread = threads.reduce((n, t) => n + t.unread, 0);
  const match = TABS.findIndex((t) => pathname === t.href || pathname.startsWith(`${t.href}/`));
  // While a stack screen covers the tabs the path is not a tab's; the disc stays where it was.
  const last = useRef(0);
  if (match !== -1) last.current = match;
  const active = last.current;
  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <GlassTabBar activeIndex={active}>
          {TABS.map((t) => (
            <TabTrigger key={t.name} name={t.name} href={t.href as never} asChild>
              <Trigger tab={t} badge={t.name === 'messages' ? unread : undefined} />
            </TabTrigger>
          ))}
        </GlassTabBar>
      </TabList>
    </Tabs>
  );
}
