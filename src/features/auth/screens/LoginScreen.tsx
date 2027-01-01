import { KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';

import { useLoginFlow } from '@/features/auth/hooks/useLoginFlow';
import { colors, fontSize } from '@/shared/theme/tokens';
import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { Icon } from '@/shared/ui/Icon';
import { Screen } from '@/shared/ui/Screen';

// No `text-body` here: that class also sets a 24 pt line height, and a single-line iOS TextInput
// draws its text toward the bottom of an oversized line box, so it sat slightly low. The font size
// comes from the tokens without a line height, so the text is centred. `min-h-touch` (44 pt, the same as the buttons) keeps
// the same height and still grows with large text.
const INPUT_CLASS = 'min-h-touch rounded-input border bg-surface px-4 py-3 font-regular text-text';
const INPUT_TEXT = { fontSize: fontSize.body.size } as const;

/** Border tone for an input: danger while it has an inline error. */
const inputBorder = (hasError: boolean) => (hasError ? 'border-danger' : 'border-primary');

/**
 * Inline error: icon + text, announced on both platforms (`alert` role for VoiceOver, live
 * region for TalkBack). The text keeps the error meaning on its own, not colour alone.
 */
function InlineError({ message }: { message: string }) {
  return (
    <View className="flex-row items-start gap-2">
      <View className="pt-0.5">
        <Icon name="alert-circle" size={18} color="danger" />
      </View>
      <AppText
        variant="meta"
        className="flex-1 text-danger"
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
      >
        {message}
      </AppText>
    </View>
  );
}

/**
 * MOCK phone + OTP login (HLD §6.5, PRD F6). Replaces the T1 dev placeholder.
 *
 * All flow logic lives in {@link useLoginFlow}; this component is presentation only. The
 * full phone number never leaves that hook's memory.
 */
export function LoginScreen() {
  const flow = useLoginFlow();

  return (
    <Screen>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="flex-1 justify-center gap-8">
          <View className="gap-2">
            {/* Text-only wordmark (no illustration). */}
            <View
              accessible
              accessibilityRole="header"
              accessibilityLabel="Melyn Community Notices"
            >
              <AppText variant="title" className="text-primary" accessibilityElementsHidden>
                Melyn
              </AppText>
              <AppText variant="subtitle" accessibilityElementsHidden>
                Community Notices
              </AppText>
            </View>
            <AppText variant="meta" className="mt-2 text-text">
              {flow.step === 'phone'
                ? 'Sign in with your phone number to see notices from your community.'
                : `Enter the 6-digit code we sent to ${flow.phoneMask || 'your phone'}.`}
            </AppText>
          </View>

          {flow.step === 'phone' ? (
            <View className="gap-3">
              <View className="flex-row items-stretch gap-2">
                <View className="min-h-touch justify-center rounded-input border border-primary bg-surface px-4">
                  <AppText variant="body">+1</AppText>
                </View>
                <TextInput
                  className={`flex-1 ${INPUT_CLASS} ${inputBorder(!!flow.phoneError)}`}
                  placeholderTextColor={colors.muted}
                  value={flow.phoneMask}
                  onChangeText={flow.setPhone}
                  placeholder="Phone number"
                  style={INPUT_TEXT}
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                  autoComplete="tel"
                  returnKeyType="done"
                  editable={!flow.isSubmitting}
                  accessibilityLabel="Phone number"
                  onSubmitEditing={flow.sendCode}
                />
              </View>
              {flow.phoneError ? <InlineError message={flow.phoneError} /> : null}
              <Button
                title={flow.isSubmitting ? 'Sending…' : 'Send code'}
                onPress={flow.sendCode}
                disabled={flow.isSubmitting}
              />
            </View>
          ) : (
            <View className="gap-3">
              <TextInput
                className={`${INPUT_CLASS} ${inputBorder(!!flow.otpError)}`}
                placeholderTextColor={colors.muted}
                value={flow.otp}
                onChangeText={flow.setOtp}
                placeholder="••••••"
                style={INPUT_TEXT}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                maxLength={flow.otpLength}
                editable={!flow.isSubmitting}
                autoFocus
                accessibilityLabel="6-digit verification code"
                onSubmitEditing={flow.verifyCode}
              />
              {flow.otpError ? <InlineError message={flow.otpError} /> : null}
              <Button
                title={flow.isSubmitting ? 'Verifying…' : 'Verify'}
                onPress={flow.verifyCode}
                disabled={flow.isSubmitting}
              />
              <View className="flex-row items-center justify-between">
                <Button
                  title="Change number"
                  variant="ghost"
                  onPress={flow.changeNumber}
                  disabled={flow.isSubmitting}
                />
                <Button
                  title={flow.canResend ? 'Resend code' : `Resend in ${flow.secondsUntilResend}s`}
                  variant="ghost"
                  onPress={flow.resend}
                  disabled={!flow.canResend || flow.isSubmitting}
                />
              </View>
            </View>
          )}

          <View className="flex-row items-center gap-2 rounded-input border border-primary bg-service px-4 py-3">
            <Icon name="information-circle-outline" size={18} color="muted" />
            <AppText variant="meta" className="flex-1">
              MOCK: use code 123456
            </AppText>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
