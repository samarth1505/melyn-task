import { KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';

import { useLoginFlow } from '@/features/auth/hooks/useLoginFlow';
import { AppText } from '@/shared/ui/AppText';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';

const INPUT_CLASS =
  'min-h-touch rounded-md border border-border bg-surface px-4 py-3 text-base text-text';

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
        <View className="flex-1 justify-center gap-6">
          <View className="gap-2">
            <AppText variant="title">Melyn Community Notices</AppText>
            <AppText variant="meta">
              {flow.step === 'phone'
                ? 'Sign in with your phone number to see notices from your community.'
                : `Enter the 6-digit code we sent to ${flow.phoneMask || 'your phone'}.`}
            </AppText>
          </View>

          {flow.step === 'phone' ? (
            <View className="gap-3">
              <View className="flex-row items-stretch gap-2">
                <View className="min-h-touch justify-center rounded-md border border-border bg-surface px-3">
                  <AppText variant="body">+1</AppText>
                </View>
                <TextInput
                  className={`flex-1 ${INPUT_CLASS}`}
                  value={flow.phoneMask}
                  onChangeText={flow.setPhone}
                  placeholder="(555) 555-0123"
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                  autoComplete="tel"
                  returnKeyType="done"
                  editable={!flow.isSubmitting}
                  accessibilityLabel="Phone number"
                  onSubmitEditing={flow.sendCode}
                />
              </View>
              {flow.phoneError ? (
                <AppText
                  variant="meta"
                  className="text-danger"
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                >
                  {flow.phoneError}
                </AppText>
              ) : null}
              <Button
                title={flow.isSubmitting ? 'Sending…' : 'Send code'}
                onPress={flow.sendCode}
                disabled={flow.isSubmitting}
              />
            </View>
          ) : (
            <View className="gap-3">
              <TextInput
                className={INPUT_CLASS}
                value={flow.otp}
                onChangeText={flow.setOtp}
                placeholder="••••••"
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="sms-otp"
                maxLength={flow.otpLength}
                editable={!flow.isSubmitting}
                autoFocus
                accessibilityLabel="6-digit verification code"
                onSubmitEditing={flow.verifyCode}
              />
              {flow.otpError ? (
                <AppText
                  variant="meta"
                  className="text-danger"
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                >
                  {flow.otpError}
                </AppText>
              ) : null}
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

          <View className="rounded-md border border-border bg-surface p-3">
            <AppText variant="meta">MOCK: use code 123456</AppText>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
