/**
 * Minimal stand-in for `react-native-reanimated` under Jest (the worklets runtime isn't
 * available there). It covers only what the app uses. Animations resolve to their end
 * value immediately; tests simulate the OS "Reduce Motion" setting with
 * `globalThis.__reduceMotion = true`.
 */
import { forwardRef, type ComponentType } from 'react';
import { ScrollView, Text, View } from 'react-native';

type Props = Record<string, unknown>;

// Layout-animation builders (FadeInDown.delay(1).duration(2)…): any chain is a no-op.
const builder: unknown = new Proxy(function noop() {}, {
  get: () => builder,
  apply: () => builder,
});

function wrap(Component: ComponentType<Props>) {
  const Wrapped = forwardRef<unknown, Props>(function Wrapped(
    { entering: _entering, exiting: _exiting, layout: _layout, ...rest },
    ref,
  ) {
    return <Component {...rest} ref={ref} />;
  });
  return Wrapped;
}

const timing = (value: unknown) => value;

export default {
  View: wrap(View as ComponentType<Props>),
  Text: wrap(Text as ComponentType<Props>),
  ScrollView: wrap(ScrollView as ComponentType<Props>),
  createAnimatedComponent: wrap,
};

export const Easing = new Proxy({ bezier: () => (t: number) => t } as Record<string, unknown>, {
  get: (target, key: string) => target[key] ?? builder,
});
export const ReduceMotion = { System: 'system', Always: 'always', Never: 'never' };
export const useSharedValue = (initial: unknown) => {
  const shared = {
    value: initial,
    get: () => shared.value,
    set: (next: unknown) => {
      shared.value = next;
    },
  };
  return shared;
};
export const useAnimatedStyle = (factory: () => unknown) => factory();
export const interpolateColor = (_x: number, _in: number[], out: string[]) => out[0];
export const useReducedMotion = () =>
  (globalThis as { __reduceMotion?: boolean }).__reduceMotion === true;
export const withTiming = timing;
export const withRepeat = timing;
export const withDelay = (_delay: number, value: unknown) => value;
export const withSequence = (...values: unknown[]) => values[values.length - 1];
export const cancelAnimation = () => {};
export const interpolate = (x: number) => x;
export const FadeIn = builder;
export const FadeInUp = builder;
export const FadeInDown = builder;
export const FadeOut = builder;
