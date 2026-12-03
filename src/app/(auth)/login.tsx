import { router } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { TextField } from '@/components/TextField';
import { useAuth } from '@/features/auth';
import { useAsyncAction } from '@/hooks/useAsyncAction';

/**
 * Auth skeleton: working email+password and phone-OTP sign-in with minimal UI.
 * On success the route guards move the user to (app) or (admin) automatically.
 */
export default function Login() {
  const { signInWithPassword, sendPhoneCode } = useAuth();
  const { busy, error, run } = useAsyncAction();
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  return (
    <PlaceholderScreen
      title="Log in"
      prototype="#/login"
      todo="Final login design from the prototype (email or PH mobile, show password)."
      links={[
        { label: 'Forgot password', href: '/forgot' },
        { label: 'Create account', href: '/join' },
        { label: 'Staff login', href: '/admin-login' },
      ]}
    >
      {mode === 'email' ? (
        <>
          <TextField
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <TextField
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="password"
          />
          <Button
            label="Log in"
            disabled={busy}
            onPress={() => run(() => signInWithPassword(email, password))}
          />
        </>
      ) : (
        <>
          <TextField
            label="PH mobile number"
            value={phone}
            onChangeText={setPhone}
            placeholder="0917 123 4567"
            keyboardType="phone-pad"
            autoComplete="tel"
          />
          <Button
            label="Send code"
            disabled={busy}
            onPress={() =>
              run(async () => {
                await sendPhoneCode(phone);
                router.push({ pathname: '/verify', params: { phone } });
              })
            }
          />
        </>
      )}
      <ErrorText error={error} />
      <Button
        kind="outline"
        label={mode === 'email' ? 'Use mobile number instead' : 'Use email instead'}
        onPress={() => setMode(mode === 'email' ? 'phone' : 'email')}
      />
    </PlaceholderScreen>
  );
}
