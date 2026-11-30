import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { Button } from '@/shared/ui/button';

import { ACTION_LABELS, type BookingAction } from '../booking-rules';

const VARIANTS = {
  confirm: 'primary',
  complete: 'primary',
  cancel: 'danger',
  no_show: 'secondary',
} as const;

interface Props {
  actions: BookingAction[];
  onAction: (action: BookingAction) => void;
  pendingAction: BookingAction | null;
}

export function BookingActions({ actions, onAction, pendingAction }: Props) {
  if (actions.length === 0) return null;
  return (
    <View style={styles.row}>
      {actions.map((action) => (
        <View key={action} style={styles.flex}>
          <Button
            label={ACTION_LABELS[action]}
            variant={VARIANTS[action]}
            compact
            loading={pendingAction === action}
            disabled={pendingAction !== null && pendingAction !== action}
            onPress={() => onAction(action)}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.two },
  flex: { flex: 1 },
});
