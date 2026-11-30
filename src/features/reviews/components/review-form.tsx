import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import type { ReviewRequest } from '@/features/bookings/api';
import { useTheme } from '@/hooks/use-theme';
import { Button } from '@/shared/ui/button';
import { InlineError } from '@/shared/ui/state-views';
import { TextField } from '@/shared/ui/text-field';

import { COMMENT_MAX, validateReview } from '../review-rules';

interface Props {
  onSubmit: (review: ReviewRequest) => void;
  submitting: boolean;
  serverError: string | null;
}

export function ReviewForm({ onSubmit, submitting, serverError }: Props) {
  const theme = useTheme();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});

  function submit() {
    const trimmed = comment.trim();
    const next = validateReview(rating, trimmed);
    setErrors(next);
    if (Object.keys(next).length) return;
    onSubmit(trimmed ? { rating, comment: trimmed } : { rating });
  }

  return (
    <View style={styles.form}>
      <ThemedText type="smallBold" accessibilityRole="header">
        ¿Cómo te fue en tu cita?
      </ThemedText>
      <View style={styles.stars} accessibilityRole="radiogroup" accessibilityLabel="Calificación">
        {[1, 2, 3, 4, 5].map((value) => (
          <Pressable
            key={value}
            accessibilityRole="radio"
            accessibilityLabel={value === 1 ? '1 estrella' : `${value} estrellas`}
            accessibilityState={{ selected: rating === value, checked: rating === value }}
            onPress={() => setRating(value)}
            style={styles.star}>
            <ThemedText
              style={[styles.starText, { color: value <= rating ? theme.warning : theme.textSecondary }]}>
              {value <= rating ? '★' : '☆'}
            </ThemedText>
          </Pressable>
        ))}
      </View>
      {errors.rating ? (
        <ThemedText type="small" themeColor="danger" accessibilityRole="alert">
          {errors.rating}
        </ThemedText>
      ) : null}
      <TextField
        label="Comentario (opcional)"
        value={comment}
        onChangeText={setComment}
        multiline
        maxLength={COMMENT_MAX}
        hint={`${comment.length}/${COMMENT_MAX}`}
        error={errors.comment}
      />
      <InlineError message={serverError} />
      <Button label="Enviar calificación" onPress={submit} loading={submitting} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.two },
  stars: { flexDirection: 'row', gap: Spacing.one },
  star: { minWidth: MinTouchTarget, minHeight: MinTouchTarget, alignItems: 'center', justifyContent: 'center' },
  starText: { fontSize: 32, lineHeight: 40 },
});
