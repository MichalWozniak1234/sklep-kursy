import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { Badge } from '@/design/components/Badge';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getDeliveryFormIcon } from '@/my-courses/formPresentation';
import type { MyCourseListItem } from '@/my-courses/types';

type MyCourseFormsItemProps = {
  course: MyCourseListItem;
  onPressDelivery: (courseId: number, deliveryId: number) => void;
  showTitle?: boolean;
};

export function MyCourseFormsItem({
  course,
  onPressDelivery,
  showTitle = true,
}: MyCourseFormsItemProps) {
  const deliveries = [...(course.deliveries ?? [])].sort(
    (left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0),
  );

  return (
    <View style={styles.card}>
      {showTitle ? (
        <View style={styles.heading}>
          <View style={styles.titleRow}>
            <AppText size="title" weight="bold" variant="display" style={styles.title}>
              {course.title}
            </AppText>
            {course.statusLabel ? <Badge label={course.statusLabel} tone="info" /> : null}
          </View>
          {course.code ? (
            <AppText size="small" tone="muted">
              {course.code}
            </AppText>
          ) : null}
        </View>
      ) : null}

      {deliveries.length === 0 ? (
        <AppText size="small" tone="muted">
          Brak form zajęć
        </AppText>
      ) : (
        <View style={styles.forms}>
          {deliveries.map((delivery, index) => (
            <Pressable
              key={delivery.id}
              accessibilityRole="button"
              accessibilityLabel={`Wejdź do formy: ${delivery.formName}`}
              onPress={() => onPressDelivery(course.courseId, delivery.id)}
              style={({ pressed }) => [
                styles.formRow,
                index > 0 ? styles.formRowBorder : null,
                pressed ? styles.formRowPressed : null,
              ]}
            >
              <View style={styles.formIcon}>
                <Ionicons color={colors.accentAlt} name={getDeliveryFormIcon(delivery.formName)} size={18} />
              </View>
              <AppText weight="semibold" style={styles.formName}>
                {delivery.formName}
              </AppText>
              <Ionicons color={colors.accentAlt} name="chevron-forward" size={18} />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    overflow: 'hidden',
    padding: spacing.lg,
    ...shadows.card,
  },
  heading: {
    gap: spacing.xs,
  },
  titleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  forms: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  formRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  formRowBorder: {
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  formRowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  formIcon: {
    alignItems: 'center',
    backgroundColor: colors.accentAltSoft,
    borderRadius: radii.sm,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  formName: {
    flex: 1,
  },
});
