import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { tabsForRole, type TabName } from '@/features/auth/tabs-for-role';

const TABS: { name: TabName; label: string; sf: string; md: string }[] = [
  { name: 'index', label: 'Explorar', sf: 'magnifyingglass', md: 'search' },
  { name: 'bookings', label: 'Reservas', sf: 'calendar', md: 'calendar_month' },
  { name: 'agenda', label: 'Agenda', sf: 'calendar', md: 'calendar_month' },
  { name: 'practice', label: 'Mi consulta', sf: 'stethoscope', md: 'medical_services' },
  { name: 'verifications', label: 'Verificaciones', sf: 'checkmark.seal', md: 'verified' },
  { name: 'profile', label: 'Perfil', sf: 'person.crop.circle', md: 'account_circle' },
];

/** Bottom tabs; the visible set depends on the signed-in role. */
export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { user } = useAuth();
  const visible = tabsForRole(user?.role ?? null);

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      labelStyle={{ selected: { color: colors.text } }}>
      {TABS.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name} hidden={!visible.includes(tab.name)}>
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={tab.sf as never} md={tab.md as never} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
