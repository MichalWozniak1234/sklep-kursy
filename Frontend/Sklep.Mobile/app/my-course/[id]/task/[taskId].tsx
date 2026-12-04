import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { openCourseAttachment } from '@/attachments/api';
import { useAuth } from '@/auth/AuthProvider';
import { toPlainText } from '@/courses/richText';
import { AppText } from '@/design/components/AppText';
import { AppTextInput } from '@/design/components/AppTextInput';
import { Badge } from '@/design/components/Badge';
import { InlineNotice } from '@/design/components/InlineNotice';
import { ListRow } from '@/design/components/ListRow';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SecondaryButton } from '@/design/components/SecondaryButton';
import { colors, radii, shadows, spacing } from '@/design/theme';
import { getTaskDetail, submitTask, uploadTaskAttachment } from '@/my-courses/api';
import { appendAnswer } from '@/my-courses/taskSubmission';
import type { StudentCourseTaskDetail } from '@/my-courses/types';
import { formatDateTime } from '@/utils/dates';

export default function StudentTaskDetailScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; taskId: string }>();
  const courseId = Number(params.id);
  const taskId = Number(params.taskId);
  const [task, setTask] = useState<StudentCourseTaskDetail | null>(null);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [openingAttachmentId, setOpeningAttachmentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const isGraded = task?.submissionStatus === 2;
  const canEdit = !isGraded;
  const submission = task?.mySubmission ?? null;
  const attachments = submission?.attachments ?? [];
  const sentAnswer = submission?.textContent?.trim() ?? '';
  /** A submission exists, so anything new is an addition and never a replacement. */
  const isResubmit = Boolean(submission);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !Number.isInteger(courseId) || !Number.isInteger(taskId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        setTask(await getTaskDetail(session.token, courseId, taskId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać zadania.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, session, taskId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const handleOpen = async (url: string, fileName?: string | null, key?: string) => {
    if (!session) {
      return;
    }
    setOpeningAttachmentId(key ?? url);
    setError(null);
    try {
      await openCourseAttachment(session.token, url, fileName);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się otworzyć załącznika.');
    } finally {
      setOpeningAttachmentId(null);
    }
  };

  const handlePickFile = async () => {
    if (!session || !canEdit) {
      return;
    }
    const picked = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (picked.canceled || !picked.assets[0]) {
      return;
    }
    const file = picked.assets[0];
    setIsUploading(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await uploadTaskAttachment(session.token, courseId, taskId, {
        uri: file.uri,
        name: file.name,
        mimeType: file.mimeType,
      });
      setTask(updated);
      setMessage('Plik został dodany do oddania.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się dodać załącznika.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!session || !task) {
      return;
    }

    const addition = text.trim();
    if (isResubmit && !addition) {
      setError('Dopisz treść albo dodaj plik. Wysłana odpowiedź zostaje bez zmian.');
      return;
    }
    if (!isResubmit && !addition && attachments.length === 0) {
      setError('Dodaj treść albo załącznik przed oddaniem.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await submitTask(
        session.token,
        courseId,
        taskId,
        isResubmit ? appendAnswer(submission?.textContent ?? null, addition) : addition,
      );
      setTask(updated);
      setText('');
      setMessage(
        isResubmit
          ? 'Dopisek został wysłany. Poprzednia odpowiedź została zachowana.'
          : 'Zadanie zostało oddane.',
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udało się oddać zadania.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen
      title={task?.title ?? 'Zadanie'}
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
      ) : error && !task ? (
        <InlineNotice tone="danger" title="Błąd" description={error} />
      ) : task ? (
        <>
          <View style={styles.card}>
            <AppText tone="secondary">{toPlainText(task.content) || 'Brak treści zadania.'}</AppText>
            {task.dueDate ? (
              <AppText size="small" tone="muted">
                Termin: {formatDateTime(task.dueDate)}
              </AppText>
            ) : null}
            {task.attachmentUrl ? (
              <ListRow
                icon="attach-outline"
                title={task.attachmentFileName || 'Załącznik wykładowcy'}
                subtitle="Materiał do zadania"
                onPress={() => void handleOpen(task.attachmentUrl!, task.attachmentFileName, 'task')}
              />
            ) : null}
            {task.mySubmission?.feedback ? (
              <AppText tone="accent">Feedback: {task.mySubmission.feedback}</AppText>
            ) : null}
            {task.mySubmission?.earnedPoints != null ? (
              <AppText weight="semibold">
                Punkty: {task.mySubmission.earnedPoints}
                {task.maxPoints != null ? ` / ${task.maxPoints}` : ''}
              </AppText>
            ) : null}
          </View>

          {submission ? (
            <View style={styles.card}>
              <View style={styles.badges}>
                <Badge label={isGraded ? 'Ocenione' : 'Oddane'} tone={isGraded ? 'success' : 'info'} />
                {submission.isLate ? <Badge label="Po terminie" tone="warning" /> : null}
              </View>
              <AppText size="small" tone="muted">
                Wysłano: {formatDateTime(submission.submittedAt) ?? 'brak daty'}
              </AppText>
              {sentAnswer ? (
                <>
                  <AppText size="small" weight="semibold">
                    Wysłana odpowiedź
                  </AppText>
                  <AppText tone="secondary">{sentAnswer}</AppText>
                </>
              ) : null}
            </View>
          ) : null}

          {attachments.length > 0 ? (
            <View style={styles.files}>
              <AppText size="small" weight="semibold">
                Wysłane pliki
              </AppText>
              {attachments.map((file) => (
                <ListRow
                  key={file.id}
                  icon="document-attach-outline"
                  title={file.attachmentFileName}
                  subtitle={
                    openingAttachmentId === String(file.id) ? 'Otwieram...' : 'Załącznik oddania'
                  }
                  onPress={() =>
                    void handleOpen(file.attachmentUrl, file.attachmentFileName, String(file.id))
                  }
                />
              ))}
              <AppText size="small" tone="muted">
                Wysłanych plików nie można cofnąć ani zamienić — możesz dodać kolejne.
              </AppText>
            </View>
          ) : null}

          {canEdit ? (
            <>
              <AppText weight="semibold">
                {isResubmit ? 'Dopisz do odpowiedzi' : 'Twoja odpowiedź'}
              </AppText>
              <AppTextInput
                multiline
                value={text}
                onChangeText={setText}
                placeholder={
                  isResubmit
                    ? 'Dopisek trafi pod wysłaną odpowiedź...'
                    : 'Wpisz odpowiedź albo dodaj załącznik...'
                }
                style={styles.multiline}
              />
              {!isResubmit && attachments.length === 0 ? (
                <AppText size="small" tone="muted">
                  Możesz oddać zadanie tekstem, plikiem albo oboma.
                </AppText>
              ) : null}
            </>
          ) : null}

          {message ? <InlineNotice tone="success" title="Sukces" description={message} /> : null}
          {error ? <InlineNotice tone="danger" title="Błąd" description={error} /> : null}

          {canEdit ? (
            <>
              <SecondaryButton disabled={isUploading} onPress={() => void handlePickFile()}>
                {isUploading
                  ? 'Dodaję plik...'
                  : isResubmit
                    ? 'Dodaj kolejny plik'
                    : 'Dodaj załącznik'}
              </SecondaryButton>
              <PrimaryButton
                disabled={isUploading}
                loading={isSubmitting}
                onPress={() => void handleSubmit()}
              >
                {isResubmit ? 'Wyślij dodatkowo' : 'Oddaj zadanie'}
              </PrimaryButton>
            </>
          ) : (
            <InlineNotice
              title="Zadanie ocenione"
              description="Nie można już nic dopisać ani dodać plików."
            />
          )}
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
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  multiline: {
    minHeight: 140,
    textAlignVertical: 'top',
  },
  files: {
    gap: spacing.md,
  },
});
