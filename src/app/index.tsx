import { Redirect } from 'expo-router';

import { useAuth } from '@/features/auth';

/** Entry: send each user to their area. */
export default function Index() {
  const { status, isStaff } = useAuth();
  if (status === 'signedOut') return <Redirect href="/welcome" />;
  if (isStaff) return <Redirect href="/dashboard" />;
  return <Redirect href="/home" />;
}
