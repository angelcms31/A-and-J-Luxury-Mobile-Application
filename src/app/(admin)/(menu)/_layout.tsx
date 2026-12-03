import { Drawer } from 'expo-router/drawer';

import { drawerOptions } from '@/navigation/screenOptions';
import { useAppTheme } from '@/theme';

/** Staff side menu (prototype admin drawer). */
export default function StaffMenuLayout() {
  const theme = useAppTheme();
  return (
    <Drawer screenOptions={drawerOptions(theme)} backBehavior="history">
      <Drawer.Screen name="dashboard" options={{ title: 'Dashboard' }} />
      <Drawer.Screen name="tickets" options={{ title: 'Tickets' }} />
      <Drawer.Screen name="reports" options={{ title: 'Reports' }} />
      <Drawer.Screen name="live-selling" options={{ title: 'Live selling' }} />
      <Drawer.Screen name="embeds" options={{ title: 'Embeds' }} />
      <Drawer.Screen name="team" options={{ title: 'Team' }} />
    </Drawer>
  );
}
