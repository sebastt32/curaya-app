import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { Button } from '@/shared/ui/button';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import type { CredentialDecision } from '../api';

interface ReviewDecisionProps {
  onDecide: (decision: CredentialDecision) => void;
  submitting: boolean;
  serverError: string | null;
}

export function ReviewDecision({ onDecide, submitting, serverError }: ReviewDecisionProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  function reject() {
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Escribe el motivo del rechazo.');
      return;
    }
    setError(null);
    onDecide({ status: 'rejected', rejectionReason: trimmed });
  }

  return (
    <View style={styles.wrapper}>
      <TextField
        label="Motivo del rechazo"
        value={reason}
        onChangeText={setReason}
        multiline
        placeholder="Obligatorio si rechazas el documento"
        error={error}
      />
      <InlineError message={serverError} />
      <View style={styles.actions}>
        <View style={styles.action}>
          <Button label="Rechazar" variant="danger" onPress={reject} disabled={submitting} />
        </View>
        <View style={styles.action}>
          <Button
            label="Aprobar"
            onPress={() => onDecide({ status: 'approved' })}
            loading={submitting}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: Spacing.three },
  actions: { flexDirection: 'row', gap: Spacing.two },
  action: { flex: 1 },
});
