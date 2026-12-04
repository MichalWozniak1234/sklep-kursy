import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { Chip } from '@/design/components/Chip';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { AppText } from '@/design/components/AppText';
import { colors, radii, shadows, spacing } from '@/design/theme';
import {
  getAttendanceSheet,
  saveAttendance,
  type AttendanceStatusValue,
  type LecturerCourseMeetingAttendanceSheet,
} from '@/lecturer/api';

const STATUS_OPTIONS: { value: AttendanceStatusValue; label: string }[] = [
  { value: 1, label: 'Obecny' },
  { value: 0, label: 'Nieobecny' },
  { value: 2, label: 'Uspraw.' },
  { value: null, label: '—' },
];

export default function LecturerAttendanceScreen() {
  const { session } = useAuth();
  const params = useLocalSearchParams<{ courseId: string; meetingId: string }>();
  const courseId = Number(params.courseId);
  const meetingId = Number(params.meetingId);
  const [sheet, setSheet] = useState<LecturerCourseMeetingAttendanceSheet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !Number.isInteger(courseId) || !Number.isInteger(meetingId)) {
        setIsLoading(false);
        return;
      }
      if (mode === 'refresh') setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);
      try {
        setSheet(await getAttendanceSheet(session.token, courseId, meetingId));
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Nie udalo sie pobrac listy obecnosci.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, meetingId, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = (memberId: number, status: AttendanceStatusValue) => {
    setSheet((current) => {
      if (!current) return current;
      return {
        ...current,
        rows: current.rows.map((row) =>
          row.courseGroupMemberId === memberId ? { ...row, status } : row,
        ),
      };
    });
  };

  const handleSave = async () => {
    if (!session || !sheet) return;
    setIsSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await saveAttendance(
        session.token,
        courseId,
        meetingId,
        sheet.rows.map((row) => ({
          courseGroupMemberId: row.courseGroupMemberId,
          status: row.status,
          notes: row.notes ?? '',
        })),
      );
      setSheet(updated);
      setMessage('Frekwencja zapisana.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Nie udalo sie zapisac frekwencji.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen
      title="Frekwencja"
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
        <LoadingState rows={4} />
      ) : error && !sheet ? (
        <InlineNotice tone="danger" title="Blad" description={error} />
      ) : !sheet || sheet.rows.length === 0 ? (
        <EmptyState title="Brak studentow" description="Nie ma osob na liscie obecnosci." />
      ) : (
        <>
          <AppText size="small" tone="muted">
            Obecni {sheet.summary.presentCount} · Nieobecni {sheet.summary.absentCount} · Bez wpisu{' '}
            {sheet.summary.unmarkedCount}
          </AppText>
          <View style={styles.list}>
            {sheet.rows.map((row) => (
              <View key={row.courseGroupMemberId} style={styles.row}>
                <View style={styles.meta}>
                  <AppText weight="semibold">{row.studentFullName}</AppText>
                  <AppText size="small" tone="muted">
                    {row.courseGroupName || row.institutionalEmail}
                  </AppText>
                </View>
                <View style={styles.chips}>
                  {STATUS_OPTIONS.map((option) => (
                    <Chip
                      key={String(option.value)}
                      label={option.label}
                      selected={row.status === option.value}
                      onPress={() => setStatus(row.courseGroupMemberId, option.value)}
                    />
                  ))}
                </View>
              </View>
            ))}
          </View>
          {message ? <InlineNotice tone="success" title="Zapisano" description={message} /> : null}
          {error ? <InlineNotice tone="danger" title="Blad" description={error} /> : null}
          {sheet.meeting.canEditAttendance ? (
            <PrimaryButton loading={isSaving} onPress={() => void handleSave()}>
              Zapisz frekwencje
            </PrimaryButton>
          ) : (
            <InlineNotice title="Tryb podgladu" description="Nie masz uprawnien do edycji tej listy." />
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
    ...shadows.soft,
  },
  meta: { gap: spacing.xs },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
