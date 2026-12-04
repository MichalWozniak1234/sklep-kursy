import { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';

export function SyllabusStack({ items }: { items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.stack}>
      {items.map((item, index) => (
        <AppText key={`${item}-${index}`}>{item}</AppText>
      ))}
    </View>
  );
}

export function SyllabusParagraphs({ items }: { items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.stack}>
      {items.map((item, index) => (
        <AppText key={`${index}-${item.slice(0, 24)}`} tone="secondary">
          {item}
        </AppText>
      ))}
    </View>
  );
}

export function SyllabusField({ label, children }: PropsWithChildren<{ label: string }>) {
  return (
    <View style={styles.field}>
      <AppText size="caption" tone="muted" weight="bold" style={styles.fieldLabel}>
        {label}
      </AppText>
      {typeof children === 'string' ? <AppText>{children}</AppText> : children}
    </View>
  );
}

export function SyllabusCodeBadge({ code }: { code: string }) {
  if (!code) {
    return null;
  }

  return (
    <View style={styles.codeBadge}>
      <AppText size="small" variant="mono" weight="semibold">
        {code}
      </AppText>
    </View>
  );
}

export function SyllabusRecordCard({
  code,
  children,
}: PropsWithChildren<{ code?: string }>) {
  return (
    <View style={styles.record}>
      {code ? <SyllabusCodeBadge code={code} /> : null}
      {children}
    </View>
  );
}

export function SyllabusMethodBox({ items }: { items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.methodBox}>
      {items.map((item, index) => (
        <AppText key={`${item}-${index}`} size="small">
          {item}
        </AppText>
      ))}
    </View>
  );
}

export function SyllabusSubsectionTitle({ children }: PropsWithChildren) {
  return (
    <AppText size="small" weight="bold" style={styles.subsection}>
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.xs,
  },
  field: {
    gap: spacing.xs,
  },
  fieldLabel: {
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  codeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    maxWidth: '100%',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  record: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.md,
  },
  methodBox: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  subsection: {
    color: colors.primary,
    marginTop: spacing.xs,
  },
});
