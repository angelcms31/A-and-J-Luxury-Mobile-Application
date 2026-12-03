import { Drawer } from 'expo-router/drawer';

import { guards, useAuth } from '@/features/auth';
import { drawerOptions } from '@/navigation/screenOptions';
import { useAppTheme } from '@/theme';

/** Customer side menu (prototype: hamburger drawer). Order follows the prototype menu. */
export default function CustomerMenuLayout() {
  const theme = useAppTheme();
  const { status } = useAuth();
  const signedIn = guards.signedIn(status);

  return (
    <Drawer screenOptions={drawerOptions(theme)} backBehavior="history">
      <Drawer.Screen name="home" options={{ title: 'Home' }} />
      <Drawer.Screen name="shop" options={{ title: 'Shop' }} />
      <Drawer.Protected guard={signedIn} redirectTo="/login">
        <Drawer.Screen name="cart" options={{ title: 'Cart' }} />
        <Drawer.Screen name="saved" options={{ title: 'Saved' }} />
        <Drawer.Screen name="activity" options={{ title: 'My activity' }} />
        <Drawer.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Drawer.Screen name="consign" options={{ title: 'Consign' }} />
      </Drawer.Protected>
      <Drawer.Screen name="live" options={{ title: 'Live selling' }} />
      <Drawer.Screen name="reels" options={{ title: 'Reels' }} />
      <Drawer.Screen name="facebook" options={{ title: 'On Facebook' }} />
      <Drawer.Protected guard={signedIn} redirectTo="/login">
        <Drawer.Screen name="support" options={{ title: 'Support' }} />
      </Drawer.Protected>
      <Drawer.Screen name="faqs" options={{ title: 'FAQs' }} />
      <Drawer.Screen name="authenticity" options={{ title: 'Authenticity' }} />
      <Drawer.Screen name="contact" options={{ title: 'Contact' }} />
      <Drawer.Protected guard={signedIn} redirectTo="/login">
        <Drawer.Screen name="settings" options={{ title: 'Profile' }} />
      </Drawer.Protected>
    </Drawer>
  );
}
