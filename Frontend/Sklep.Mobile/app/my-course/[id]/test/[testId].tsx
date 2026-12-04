import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { openCourseAttachment } from '@/attachments/api';
import { useAuth } from '@/auth/AuthProvider';
import { toPlainText } from '@/courses/richText';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getTestDetail } from '@/my-courses/api';
import type { StudentCourseTestDetail } from '@/my-courses/types';
import { formatDateTime } from '@/utils/dates';

export default function StudentTestDetailScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; testId: string }>();
  const courseId = Number(params.id);
  const testId = Number(params.testId);
  const [test, setTest] = useState<StudentCourseTestDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !Number.isInteger(courseId) || !Number.isInteger(testId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        setTest(await getTestDetail(session.token, courseId, testId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać testu.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, session, testId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const handleOpenAttachment = async () => {
    if (!session || !test?.attachmentUrl) {
      return;
    }
    setIsOpening(true);
    setError(null);
    try {
      await openCourseAttachment(session.token, test.attachmentUrl, test.attachmentFileName);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się otworzyć załącznika.');
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <Screen
      title={test?.title ?? 'Test'}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.accent}
          colors={[colors.accent]}
          onRefresh={() => void load('refresh')}
        />
      }
    >
      {isLoading ? (
        <LoadingState />
      ) : error && !test ? (
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : !test ? (
        <EmptyState title="Nie znaleziono" description="Ten test nie jest dostępny." />
      ) : (
        <View style={styles.card}>
          <AppText size="small" tone="muted" variant="mono">
            {test.courseCode}
            {test.formName ? ` · ${test.formName}` : ''}
          </AppText>
          {test.dueDate ? (
            <AppText size="small" tone="muted">
              Termin: {formatDateTime(test.dueDate)}
            </AppText>
          ) : null}
          <AppText tone="secondary">{toPlainText(test.content) || 'Brak treści testu.'}</AppText>
          {error ? <InlineNotice tone="danger" title="Błąd" description={error} /> : null}
          {test.attachmentUrl ? (
            <PrimaryButton loading={isOpening} onPress={() => void handleOpenAttachment()}>
              {test.attachmentFileName || 'Otwórz załącznik'}
            </PrimaryButton>
          ) : null}
        </View>
      )}
    </Screen>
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
});
