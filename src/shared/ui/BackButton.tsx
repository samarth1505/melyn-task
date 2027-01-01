import { useRouter } from 'expo-router';

import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

/**
 * Large back affordance for the solid stack header (CR §5.2): a 48 pt target with a big
 * chevron, identical on iOS and Android. Same behaviour as the stock back button.
 */
export function BackButton() {
  const router = useRouter();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="Back"
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      hitSlop={8}
      className="-ml-2 h-12 w-12 items-center justify-center rounded-full active:bg-surface-muted"
    >
      <Icon name="chevron-back" size={30} color="text" />
    </PressableScale>
  );
}
