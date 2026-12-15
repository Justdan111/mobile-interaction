import React from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../../theme/colors';
import { Icon, type IconName } from './icons';
import { T } from './kit';
import { Press } from './Press';

export type SheetAction = { icon: IconName; label: string; onPress: () => void; destructive?: boolean };

/** Bottom action sheet. Tapping the dimmed backdrop or Cancel closes it. */
export function ActionSheet({ visible, onClose, title, actions }: { visible: boolean; onClose: () => void; title?: string; actions: SheetAction[] }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }} onPress={onClose} accessibilityLabel="Close menu" />
      <View style={{ backgroundColor: C.page, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10, paddingHorizontal: 16, paddingBottom: insets.bottom + 12 }}>
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 14 }} />
        {title ? (
          <T size={15} weight="medium" color={C.muted} style={{ textAlign: 'center', marginBottom: 10 }}>
            {title}
          </T>
        ) : null}
        <View style={{ backgroundColor: C.card, borderRadius: 20, overflow: 'hidden' }}>
          {actions.map((a, i) => (
            <Press
              key={a.label}
              onPress={() => {
                onClose();
                // Let the sheet start closing before the action navigates or opens another modal.
                setTimeout(a.onPress, 250);
              }}
              accessibilityRole="button"
              accessibilityLabel={a.label}
              pressedStyle={{ backgroundColor: '#F4F4F4' }}
              scaleTo={1}
              style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, height: 56, borderTopWidth: i ? 1 : 0, borderColor: '#F0F0F0' }}
            >
              <Icon name={a.icon} color={a.destructive ? C.danger : C.ink} size={21} />
              <T size={16} color={a.destructive ? C.danger : C.ink} style={{ marginLeft: 14 }}>
                {a.label}
              </T>
            </Press>
          ))}
        </View>
        <Press onPress={onClose} accessibilityRole="button" accessibilityLabel="Cancel" style={{ marginTop: 10, height: 56, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
          <T size={16} weight="semibold" color={C.ink}>
            Cancel
          </T>
        </Press>
      </View>
    </Modal>
  );
}
