import { StyleSheet, View } from 'react-native';

import { AppText } from '@/design/components/AppText';
import { colors, radii } from '@/design/theme';
import { HomeListRow } from '@/home/components/HomeListRow';
import { formatDayNumber, formatMonthShort } from '@/home/homeFormat';
import type { PortalPublishedNewsArticle } from '@/news/api';

type NewsRowProps = {
  article: PortalPublishedNewsArticle;
  onPress: () => void;
};

/** News keep a date block instead of an icon, so the list is recognisable at a glance. */
export function NewsRow({ article, onPress }: NewsRowProps) {
  return (
    <HomeListRow
      title={article.title}
      subtitle={article.summary || undefined}
      trailing={article.isFeatured ? 'Wyróżnione' : undefined}
      trailingUrgent={article.isFeatured}
      leading={
        <View style={styles.date}>
          <AppText size="small" weight="bold" variant="display" style={styles.day}>
            {formatDayNumber(article.publishedAtUtc)}
          </AppText>
          <AppText size="caption" weight="semibold" style={styles.month}>
            {formatMonthShort(article.publishedAtUtc)}
          </AppText>
        </View>
      }
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  date: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  day: {
    color: colors.textOnAccent,
  },
  month: {
    color: 'rgba(255, 255, 255, 0.72)',
    textTransform: 'uppercase',
  },
});
