import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import type { Review } from '@/shared/api/types';
import { formatDate } from '@/shared/format/date';

export function ReviewList({ reviews }: { reviews: Review[] }) {
  return (
    <View style={styles.list}>
      {reviews.map((review) => (
        <ThemedView key={review.id} type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold" accessibilityLabel={`${review.rating} de 5 estrellas`}>
            {'★'.repeat(review.rating)}
            {'☆'.repeat(5 - review.rating)}
          </ThemedText>
          {review.comment ? <ThemedText type="small">{review.comment}</ThemedText> : null}
          <ThemedText type="small" themeColor="textSecondary">
            {review.clientFirstName} · {formatDate(review.createdAt)}
          </ThemedText>
        </ThemedView>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.two },
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.one },
});
