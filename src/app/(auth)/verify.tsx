import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { TextField } from '@/components/TextField';
import { useAuth } from '@/features/auth';
import { useAsyncAction } from '@/hooks/useAsyncAction';

/** Code step for phone OTP (?phone=) or email sign-up confirmation (?email=). */
export default function Verify() {
  const { phone, email } = useLocalSearchParams<{ phone?: string; email?: string }>();
  const { verifyPhoneCode, verifyEmailCode, sendPhoneCode } = useAuth();
  const { busy, error, run } = useAsyncAction();
  const [code, setCode] = useState('');

  return (
    <PlaceholderScreen
      title="Enter code"
      prototype="#/verify"
      todo="Final 6-digit code input, resend timer."
      links={[{ label: 'Back to log in', href: '/login' }]}
    >
      <TextField
        label={phone ? `Code sent to ${phone}` : `Code sent to ${email ?? 'your email'}`}
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        maxLength={6}
      />
      <Button
        label="Verify"
        disabled={busy || code.length < 6 || (!phone && !email)}
        onPress={() =>
          run(() => (phone ? verifyPhoneCode(phone, code) : verifyEmailCode(email ?? '', code)))
        }
      />
      {phone ? (
        <Button
          kind="outline"
          label="Resend code"
          disabled={busy}
          onPress={() => run(() => sendPhoneCode(phone))}
        />
      ) : null}
      <ErrorText error={error} />
    </PlaceholderScreen>
  );
}
