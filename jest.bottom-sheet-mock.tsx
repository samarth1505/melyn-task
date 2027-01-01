/**
 * Minimal stand-in for `@gorhom/bottom-sheet` under Jest (its gesture/Reanimated internals
 * aren't available there). Unlike the library's own mock, the modal renders its content only
 * after `present()` and calls `onDismiss` on `dismiss()`, so tests can open and close it.
 */
import { forwardRef, useImperativeHandle, useState, type ReactNode } from 'react';
import { View } from 'react-native';

interface ModalProps {
  children?: ReactNode;
  onChange?: (index: number) => void;
  onDismiss?: () => void;
}

export const BottomSheetModal = forwardRef<unknown, ModalProps>(function BottomSheetModal(
  { children, onChange, onDismiss },
  ref,
) {
  const [visible, setVisible] = useState(false);
  useImperativeHandle(ref, () => ({
    present: () => {
      setVisible(true);
      onChange?.(0);
    },
    dismiss: () => {
      setVisible(false);
      onChange?.(-1);
      onDismiss?.();
    },
  }));
  return visible ? <View>{children}</View> : null;
});

export const BottomSheetModalProvider = ({ children }: { children?: ReactNode }) => <>{children}</>;
export const BottomSheetView = View;
export const BottomSheetBackdrop = () => null;
