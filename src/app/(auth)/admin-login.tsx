import { useState } from 'react';

import { Button } from '@/components/Button';
import { ErrorText } from '@/components/ErrorText';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { TextField } from '@/components/TextField';
import { useAuth } from '@/features/auth';
import { useAsyncAction } from '@/hooks/useAsyncAction';

/**
 * Staff log in with a normal Supabase account. profiles.role = 'staff' sends them to (admin);
 * a customer account that logs in here simply lands in the customer area.
 */
export default function AdminLogin() {
  const { signInWithPassword } = useAuth();
  const { busy, error, run } = useAsyncAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <PlaceholderScreen
      title="Staff login"
      prototype="#/adminlogin"
      todo="Final staff login design."
      links={[{ label: 'Customer log in', href: '/login' }]}
    >
      <TextField
        label="Staff email"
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
      <ErrorText error={error} />
    </PlaceholderScreen>
  );
}
