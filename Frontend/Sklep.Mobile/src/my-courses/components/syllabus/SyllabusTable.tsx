import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type TextStyle, type ViewStyle } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { useLayout } from '@/design/layout';
import { colors, radii, spacing } from '@/design/theme';

export type SyllabusTableAlign = 'left' | 'center' | 'right';

type SyllabusTableProps = {
  columns: string[];
  rows: ReactNode[][];
  emphasizeLastRow?: boolean;
  /** When set, the table can scroll sideways instead of squeezing columns. */
  minWidth?: number;
  columnFlex?: number[];
  align?: SyllabusTableAlign[];
  tabular?: boolean[] | boolean;
  headerNumberOfLines?: number;
};

function isPrimitive(value: ReactNode): value is string | number {
  return typeof value === 'string' || typeof value === 'number';
}

function resolveAlign(align: SyllabusTableAlign[] | undefined, index: number): SyllabusTableAlign {
  return align?.[index] ?? 'left';
}

function cellAlignStyle(align: SyllabusTableAlign): ViewStyle {
  if (align === 'center') {
    return { alignItems: 'center' };
  }
  if (align === 'right') {
    return { alignItems: 'flex-end' };
  }
  return { alignItems: 'flex-start' };
}

function textAlignStyle(align: SyllabusTableAlign): TextStyle {
  return { textAlign: align };
}

export function SyllabusTable({
  columns,
  rows,
  emphasizeLastRow,
  minWidth,
  columnFlex,
  align,
  tabular,
  headerNumberOfLines = 2,
}: SyllabusTableProps) {
  const layout = useLayout();
  const resolvedMinWidth = minWidth
    ? Math.max(minWidth, layout.width - layout.screenPaddingX * 2)
    : undefined;

  const table = (
    <View style={[styles.table, resolvedMinWidth ? { minWidth: resolvedMinWidth } : null]}>
      <View style={styles.header}>
        {columns.map((column, index) => {
          const cellAlign = resolveAlign(align, index);
          return (
            <View
              key={column}
              style={[
                styles.cell,
                styles.headerCell,
                { flex: columnFlex?.[index] ?? 1 },
                cellAlignStyle(cellAlign),
              ]}
            >
              <AppText
                size="small"
                weight="bold"
                tone="onAccent"
                numberOfLines={headerNumberOfLines}
                style={textAlignStyle(cellAlign)}
              >
                {column}
              </AppText>
            </View>
          );
        })}
      </View>
      {rows.map((cells, rowIndex) => {
        const isLast = rowIndex === rows.length - 1;
        const emphasize = Boolean(emphasizeLastRow && isLast);
        return (
          <View key={rowIndex} style={[styles.bodyRow, isLast ? styles.bodyRowLast : null]}>
            {cells.map((cell, cellIndex) => {
              const cellAlign = resolveAlign(align, cellIndex);
              const useMono = tabular === true || (Array.isArray(tabular) && tabular[cellIndex]);
              return (
                <View
                  key={cellIndex}
                  style={[
                    styles.cell,
                    { flex: columnFlex?.[cellIndex] ?? 1 },
                    cellAlignStyle(cellAlign),
                  ]}
                >
                  {isPrimitive(cell) ? (
                    <AppText
                      size="small"
                      weight={emphasize ? 'bold' : 'regular'}
                      variant={useMono ? 'mono' : 'body'}
                      style={textAlignStyle(cellAlign)}
                    >
                      {cell}
                    </AppText>
                  ) : (
                    cell
                  )}
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );

  if (!minWidth) {
    return table;
  }

  return (
    <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false}>
      {table}
    </ScrollView>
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
    alignItems: 'stretch',
    backgroundColor: colors.primary,
    flexDirection: 'row',
  },
  headerCell: {
    minHeight: 40,
  },
  bodyRow: {
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
  },
  bodyRowLast: {
    borderBottomWidth: 0,
  },
  cell: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
  },
});
