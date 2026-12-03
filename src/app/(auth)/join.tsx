import { router } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { TextField } from '@/components/TextField';
import { useAuth } from '@/features/auth';
import { useAsyncAction } from '@/hooks/useAsyncAction';

export default function Join() {
  const { signUpWithEmail } = useAuth();
  const { busy, error, run } = useAsyncAction();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <PlaceholderScreen
      title="Create account"
      prototype="#/join"
      todo="Final sign-up design (name, email or PH mobile, password rules, terms consent)."
      links={[{ label: 'I already have an account', href: '/login' }]}
    >
      <TextField label="Full name" value={name} onChangeText={setName} autoComplete="name" />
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
        autoComplete="new-password"
      />
      <Button
        label="Create account"
        disabled={busy}
        onPress={() =>
          run(async () => {
            const needsCode = await signUpWithEmail(email, password, name);
            // Email confirmations on (hosted): enter the emailed code next.
            // Off (local dev): the session starts and the route guards redirect to /home.
            if (needsCode) router.push({ pathname: '/verify', params: { email } });
          })
        }
      />
      <ErrorText error={error} />
    </PlaceholderScreen>
  );
}
