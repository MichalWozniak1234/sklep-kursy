import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii, spacing } from '@/design/theme';
import { SyllabusSectionBody } from '@/my-courses/components/syllabus/SyllabusSectionBody';
import type { CourseSyllabus } from '@/my-courses/syllabusTypes';

export function SyllabusAccordion({ syllabus }: { syllabus: CourseSyllabus }) {
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  const toggle = (key: string) => {
    setOpenKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  };

  return (
    <View style={styles.list}>
      {syllabus.sections.map((section) => {
        const isOpen = openKeys.includes(section.key);
        return (
          <View key={section.key} style={styles.item}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              android_ripple={{ color: colors.primarySoft, foreground: true }}
              onPress={() => toggle(section.key)}
              style={({ pressed }) => [styles.header, pressed ? styles.headerPressed : null]}
            >
              <View style={styles.infoIcon}>
                <AppText size="caption" weight="bold" tone="onAccent" style={styles.infoMark}>
                  i
                </AppText>
              </View>
              <AppText weight="bold" style={styles.title}>
                {section.title}
              </AppText>
              <Ionicons
                color={colors.primary}
                name={isOpen ? 'chevron-up' : 'chevron-down'}
                size={18}
              />
            </Pressable>
            {isOpen ? (
              <View style={styles.body}>
                <SyllabusSectionBody section={section} syllabus={syllabus} />
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
  item: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  headerPressed: {
    backgroundColor: colors.surfaceRaised,
  },
  infoIcon: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  infoMark: {
    fontStyle: 'italic',
  },
  title: {
    flex: 1,
    minWidth: 0,
  },
  body: {
    padding: spacing.md,
  },
});
