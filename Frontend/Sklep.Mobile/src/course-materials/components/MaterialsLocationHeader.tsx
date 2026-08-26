import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import {
  currentFolderName,
  materialFolderPath,
  type CourseDeliveryMaterialLibrary,
} from '@/course-materials/types';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';

type MaterialsLocationHeaderProps = {
  library: CourseDeliveryMaterialLibrary;
  folderId: number | null;
  contentsLabel: string;
  onOpenFolder: (folderId: number | null) => void;
};

export function MaterialsLocationHeader({
  library,
  folderId,
  contentsLabel,
  onOpenFolder,
}: MaterialsLocationHeaderProps) {
  const crumbs = materialFolderPath(library.folders, folderId);
  const title = currentFolderName(library.folders, folderId);
  const parentId = crumbs.length > 1 ? crumbs[crumbs.length - 2].id : null;
  const canGoUp = folderId !== null;

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        {canGoUp ? (
          <Pressable
            accessibilityLabel="Folder nadrzędny"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => onOpenFolder(parentId)}
            style={({ pressed }) => [styles.back, pressed ? styles.pressed : null]}
          >
            <Ionicons color={colors.accentAlt} name="chevron-back" size={20} />
          </Pressable>
        ) : (
          <View style={styles.icon}>
            <Ionicons color={colors.accentAlt} name="folder-open-outline" size={22} />
          </View>
        )}
        <View style={styles.titles}>
          <AppText size="title" weight="bold" numberOfLines={2}>
            {title}
          </AppText>
          <AppText size="small" tone="muted" numberOfLines={1}>
            {[library.formName, contentsLabel].filter(Boolean).join(' · ')}
          </AppText>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.path}>
        <PathChip label="Katalog główny" selected={folderId === null} onPress={() => onOpenFolder(null)} />
        {crumbs.map((folder, index) => (
          <View key={folder.id} style={styles.segment}>
            <AppText size="caption" tone="muted">
              /
            </AppText>
            <PathChip
              label={folder.name}
              selected={index === crumbs.length - 1}
              onPress={() => onOpenFolder(folder.id)}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function PathChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.chipSelected : null,
        pressed ? styles.pressed : null,
      ]}
    >
      <AppText
        size="caption"
        weight="semibold"
        tone={selected ? 'onAccent' : 'secondary'}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
    ...shadows.soft,
  },
  heading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.accentAltSoft,
    borderRadius: radii.md,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  back: {
    alignItems: 'center',
    backgroundColor: colors.accentAltSoft,
    borderRadius: radii.md,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  titles: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  path: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segment: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  chip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    maxWidth: 180,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  chipSelected: {
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.72,
  },
});
