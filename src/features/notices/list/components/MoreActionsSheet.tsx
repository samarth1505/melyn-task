import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { AccessibilityInfo, BackHandler, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CATEGORY_LABELS } from '@/features/notices/model/categories';
import type { CategoryFilter } from '@/features/notices/model/types';
import { colors } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { PressableScale } from '@/shared/ui/PressableScale';

export interface MoreActionsSheetHandle {
  present: () => void;
  dismiss: () => void;
}

export interface MoreActionsSheetProps {
  ref?: Ref<MoreActionsSheetHandle>;
  category: CategoryFilter;
  /** Unread notices in `category` (including pages not loaded yet). */
  unreadCount: number;
  /** Runs Mark all as read; the sheet closes itself afterwards. */
  onMarkAllRead: () => void;
  /** Called once the sheet has closed (any way), e.g. to return screen-reader focus. */
  onDismiss: () => void;
}

const SHEET_BACKGROUND = { backgroundColor: colors.sheet } as const;
const HANDLE_INDICATOR = { backgroundColor: colors.border, width: 36 } as const;
const INSTANT = { duration: 0 } as const;

function scopeLabel(category: CategoryFilter): string {
  return category === 'all' ? 'all notices' : CATEGORY_LABELS[category];
}

/** The line under "Mark all as read": what it will do, or why it is disabled. */
export function markAllDescription(category: CategoryFilter, unreadCount: number): string {
  if (unreadCount === 0) {
    return category === 'all' ? 'Nothing unread' : `Nothing unread in ${CATEGORY_LABELS[category]}`;
  }
  return `${unreadCount} unread in ${scopeLabel(category)}`;
}

function renderBackdrop(props: BottomSheetBackdropProps) {
  // Tap outside closes. Decorative scrim only: no blur or glass.
  return (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      pressBehavior="close"
      opacity={0.4}
    />
  );
}

/**
 * Bottom sheet behind the three-dot button (CR-002 §3.2). One action for now: Mark all as
 * read for the selected category, disabled with an explanation when nothing is unread.
 * Closes by swiping down, tapping outside or the Android back button. It is announced to
 * screen readers on open, and instant under Reduce Motion.
 */
export function MoreActionsSheet({
  ref,
  category,
  unreadCount,
  onMarkAllRead,
  onDismiss,
}: MoreActionsSheetProps) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);

  useImperativeHandle(ref, () => ({
    present: () => sheetRef.current?.present(),
    dismiss: () => sheetRef.current?.dismiss(),
  }));

  // gorhom's modal doesn't handle the Android back button: close the sheet ourselves.
  useEffect(() => {
    if (!open) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      sheetRef.current?.dismiss();
      return true;
    });
    return () => subscription.remove();
  }, [open]);

  const enabled = unreadCount > 0;
  const description = markAllDescription(category, unreadCount);

  return (
    <BottomSheetModal
      ref={sheetRef}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={SHEET_BACKGROUND}
      handleIndicatorStyle={HANDLE_INDICATOR}
      animationConfigs={reduceMotion ? INSTANT : undefined}
      topInset={insets.top}
      onChange={(index) => {
        const isOpen = index >= 0;
        setOpen(isOpen);
        if (isOpen) AccessibilityInfo.announceForAccessibility('More actions');
      }}
      onDismiss={() => {
        setOpen(false);
        onDismiss();
      }}
    >
      <BottomSheetView accessibilityViewIsModal style={{ paddingBottom: insets.bottom + 8 }}>
        {/* System-style sheet: a centred title, a hairline, then plain full-width rows. */}
        <AppText
          variant="body"
          accessibilityRole="header"
          className="pb-3 pt-1 text-center font-semibold"
        >
          More actions
        </AppText>
        <View className="h-px bg-border" />
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Mark all as read"
          accessibilityHint={description}
          accessibilityState={{ disabled: !enabled }}
          disabled={!enabled}
          onPress={onMarkAllRead}
          className="min-h-touch flex-row items-center gap-4 px-gutter py-3 active:bg-surface-muted"
        >
          <Icon name="checkmark-done-outline" size={24} color={enabled ? 'primary' : 'muted'} />
          <View className="flex-1">
            {/* Disabled: the title goes muted but the explanation stays fully readable (4.5:1). */}
            <AppText className={`font-medium ${enabled ? 'text-text' : 'text-muted'}`}>
              Mark all as read
            </AppText>
            <AppText variant="meta">{description}</AppText>
          </View>
        </PressableScale>
      </BottomSheetView>
    </BottomSheetModal>
  );
}
