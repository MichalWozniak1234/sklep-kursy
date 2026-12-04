import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { openCourseAttachment } from '@/attachments/api';
import { useAuth } from '@/auth/AuthProvider';
import { Chip } from '@/design/components/Chip';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { AppTextInput } from '@/design/components/AppTextInput';
import { colors, radii, shadows, spacing } from '@/design/theme';
import {
  getLecturerTaskSubmissionDetail,
  gradeLecturerSubmission,
  type LecturerCourseTaskSubmissionDetail,
} from '@/lecturer/api';
import { formatDateTime } from '@/utils/dates';

export default function LecturerSubmissionDetailScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ courseId: string; taskId: string; submissionId: string }>();
  const courseId = Number(params.courseId);
  const taskId = Number(params.taskId);
  const submissionId = Number(params.submissionId);
  const [submission, setSubmission] = useState<LecturerCourseTaskSubmissionDetail | null>(null);
  const [points, setPoints] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isPassed, setIsPassed] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (
        !session ||
        !Number.isInteger(courseId) ||
        !Number.isInteger(taskId) ||
        !Number.isInteger(submissionId)
      ) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        const detail = await getLecturerTaskSubmissionDetail(
          session.token,
          courseId,
          taskId,
          submissionId,
        );
        setSubmission(detail);
        setPoints(detail.earnedPoints != null ? String(detail.earnedPoints) : '');
        setFeedback(detail.feedback ?? '');
        setIsPassed(detail.isPassed ?? true);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać oddania.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, session, submissionId, taskId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const handleGrade = async () => {
    if (!session || !submission) return;
    setIsSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await gradeLecturerSubmission(session.token, courseId, taskId, submissionId, {
        earnedPoints: points.trim() ? Number(points) : null,
        isPassed,
        feedback: feedback.trim(),
      });
      setSubmission(updated);
      setMessage('Ocena zapisana.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się zapisać oceny.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen
      title={submission?.studentFullName ?? 'Oddanie'}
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
        <LoadingState rows={3} />
      ) : error && !submission ? (
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : submission ? (
        <>
          <View style={styles.card}>
            <AppText size="small" tone="muted">
              Oddano: {formatDateTime(submission.submittedAt)}
              {submission.isLate ? ' · po terminie' : ''}
            </AppText>
            {submission.institutionalEmail ? (
              <AppText size="small" variant="mono" tone="secondary">
                {submission.institutionalEmail}
              </AppText>
            ) : null}
            <AppText tone="secondary">{submission.textContent || 'Brak treści tekstowej.'}</AppText>
          </View>

          {(submission.attachments ?? []).length > 0 ? (
            <View style={styles.files}>
              {(submission.attachments ?? []).map((file) => (
                <ListRow
                  key={file.id}
                  icon="document-attach-outline"
                  title={file.attachmentFileName}
                  subtitle="Załącznik studenta"
                  onPress={() =>
                    session
                      ? void openCourseAttachment(session.token, file.attachmentUrl, file.attachmentFileName)
                      : undefined
                  }
                />
              ))}
            </View>
          ) : null}

          <AppText weight="semibold">Punkty</AppText>
          <AppTextInput
            keyboardType="decimal-pad"
            value={points}
            onChangeText={setPoints}
            placeholder={
              submission.taskMaxPoints != null ? `Max ${submission.taskMaxPoints}` : 'Punkty'
            }
          />

          <AppText weight="semibold">Feedback</AppText>
          <AppTextInput
            multiline
            value={feedback}
            onChangeText={setFeedback}
            placeholder="Komentarz dla studenta"
            style={styles.multiline}
          />

          <View style={styles.chips}>
            <Chip label="Zaliczone" selected={isPassed} onPress={() => setIsPassed(true)} />
            <Chip label="Niezaliczone" selected={!isPassed} onPress={() => setIsPassed(false)} />
          </View>

          {message ? <InlineNotice tone="success" title="Zapisano" description={message} /> : null}
          {error ? <InlineNotice tone="danger" title="Błąd" description={error} /> : null}

          <PrimaryButton loading={isSaving} onPress={() => void handleGrade()}>
            Zapisz ocenę
          </PrimaryButton>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.lg,
    ...shadows.soft,
  },
  files: {
    gap: spacing.md,
  },
  multiline: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
