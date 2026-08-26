import { StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';
import { formatGradeValue, type GradingScaleBand } from '@/my-courses/syllabusTypes';

const DIGIT_SLOT = 36;
const GRADE_SLOT = 48;

function DigitSlot({
  value,
  weight = 'regular',
}: {
  value: string | number;
  weight?: 'regular' | 'semibold' | 'bold';
}) {
  return (
    <View style={styles.digitSlot}>
      <AppText size="small" variant="mono" weight={weight} style={styles.digitText}>
        {value}
      </AppText>
    </View>
  );
}

function GradeCell({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.gradeSlot}>
      <AppText size="small" variant="mono" weight="semibold" style={styles.gradeValue}>
        {formatGradeValue(value)}
      </AppText>
      {label ? (
        <AppText size="caption" tone="muted" numberOfLines={1} style={styles.gradeLabel}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

export function SyllabusGradeScaleTable({ bands }: { bands: GradingScaleBand[] }) {
  return (
    <View style={styles.table}>
      <View style={styles.header}>
        {['Od', 'Do', 'Ocena', 'ECTS', 'NLU'].map((column) => (
          <View key={column} style={styles.col}>
            <AppText size="small" weight="bold" tone="onAccent">
              {column}
            </AppText>
          </View>
        ))}
      </View>
      {bands.map((band, index) => (
        <View
          key={`${band.pointsFrom}-${band.pointsTo}-${index}`}
          style={[styles.row, index === bands.length - 1 ? styles.rowLast : null]}
        >
          <View style={styles.col}>
            <DigitSlot value={band.pointsFrom} />
          </View>
          <View style={styles.col}>
            <DigitSlot value={band.pointsTo} />
          </View>
          <View style={styles.col}>
            <GradeCell label={band.shortLabel} value={band.gradeValue} />
          </View>
          <View style={styles.col}>
            <DigitSlot value={band.ectsEquivalent || '—'} />
          </View>
          <View style={styles.col}>
            <DigitSlot value={band.nluEquivalent || '—'} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  table: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
  },
  row: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  col: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.md,
  },
  digitSlot: {
    width: DIGIT_SLOT,
  },
  digitText: {
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
    width: '100%',
  },
  gradeSlot: {
    alignItems: 'center',
    width: GRADE_SLOT,
  },
  gradeValue: {
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
    width: '100%',
  },
  gradeLabel: {
    letterSpacing: 0,
    textAlign: 'center',
    width: '100%',
  },
});
