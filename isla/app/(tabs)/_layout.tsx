import React from 'react';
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
  const unread = threads.reduce((n, t) => n + t.unread, 0);
  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <GlassTabBar>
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
