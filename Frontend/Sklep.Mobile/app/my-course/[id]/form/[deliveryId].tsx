import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { AppText } from '@/design/components/AppText';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { LoadingState } from '@/design/components/LoadingState';
import { Screen } from '@/design/components/Screen';
import { colors, radii, shadows, spacing } from '@/design/theme';
import {
  getAttendanceStats,
  getCourseTasks,
  getGradeStats,
  getMyCourseDetail,
  getStudentMeetings,
} from '@/my-courses/api';
import { getStudentMaterials } from '@/course-materials/api';
import { FormModuleTile } from '@/my-courses/components/FormModuleTile';
import { SyllabusPanel } from '@/my-courses/components/SyllabusPanel';
import { parseRouteInt } from '@/my-courses/filters';
import { getDeliveryFormIcon, getPrimaryLecturerName } from '@/my-courses/formPresentation';
import type {
  MyCourseDelivery,
  MyCourseDetail,
  MyEnrollmentGradeStats,
  StudentCourseAttendanceStats,
  StudentCourseTaskListItem,
} from '@/my-courses/types';

type ModuleKey = 'grades' | 'attendance' | 'tasks' | 'meetings' | 'materials' | 'recordings';

type FormModuleStats = {
  pointsEarned: number;
  pointsMax: number;
  presentCount: number;
  meetingsCount: number;
  tasksDone: number;
  tasksTotal: number;
  materialsCount: number;
  recordingsCount: number;
};

const emptyStats: FormModuleStats = {
  pointsEarned: 0,
  pointsMax: 0,
  presentCount: 0,
  meetingsCount: 0,
  tasksDone: 0,
  tasksTotal: 0,
  materialsCount: 0,
  recordingsCount: 0,
};

function formatCount(value: number) {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return value.toFixed(1).replace('.', ',');
}

function formatRatio(current: number, max: number) {
  return `${formatCount(current)}/${formatCount(max)}`;
}

function emptyAttendance(): StudentCourseAttendanceStats {
  return {
    meetingsCount: 0,
    presentCount: 0,
    absenceCount: 0,
    excusedCount: 0,
    unmarkedCount: 0,
  };
}

function emptyGradeStats(): MyEnrollmentGradeStats {
  return {
    componentsCount: 0,
    totalEarned: 0,
    totalMax: 0,
    percentage: 0,
    finalGrade: 0,
    subjectEcts: null,
  };
}

function isTaskDone(task: StudentCourseTaskListItem) {
  return task.submissionStatus === 1 || task.submissionStatus === 2;
}

const MODULES: {
  key: ModuleKey;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
}[] = [
  { key: 'grades', icon: 'stats-chart-outline', title: 'Punkty' },
  { key: 'attendance', icon: 'checkmark-done-outline', title: 'Obecność' },
  { key: 'tasks', icon: 'checkbox-outline', title: 'Zadania' },
  { key: 'meetings', icon: 'calendar-outline', title: 'Spotkania' },
  { key: 'materials', icon: 'cloud-download-outline', title: 'Materiały' },
  { key: 'recordings', icon: 'videocam-outline', title: 'Nagrania' },
];

function moduleValue(key: ModuleKey, stats: FormModuleStats) {
  if (key === 'grades') {
    return formatRatio(stats.pointsEarned, stats.pointsMax);
  }
  if (key === 'attendance') {
    return formatRatio(stats.presentCount, stats.meetingsCount);
  }
  if (key === 'tasks') {
    return formatRatio(stats.tasksDone, stats.tasksTotal);
  }
  if (key === 'meetings') {
    return formatCount(stats.meetingsCount);
  }
  if (key === 'materials') {
    return formatCount(stats.materialsCount);
  }
  return formatCount(stats.recordingsCount);
}

export default function MyCourseFormScreen() {
  const router = useRouter();
  const { session } = useAuth();
  const params = useLocalSearchParams<{ id: string; deliveryId: string }>();
  const courseId = parseRouteInt(params.id);
  const deliveryId = parseRouteInt(params.deliveryId);
  const [course, setCourse] = useState<MyCourseDetail | null>(null);
  const [delivery, setDelivery] = useState<MyCourseDelivery | null>(null);
  const [stats, setStats] = useState<FormModuleStats>(emptyStats);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!session || !courseId || !deliveryId) {
        setIsLoading(false);
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const [detail, gradeStats, attendance, tasks, meetings, materials] = await Promise.all([
          getMyCourseDetail(session.token, courseId),
          getGradeStats(session.token, courseId, deliveryId).catch(() => emptyGradeStats()),
          getAttendanceStats(session.token, courseId, deliveryId).catch(() => emptyAttendance()),
          getCourseTasks(session.token, courseId, deliveryId).catch(() => [] as StudentCourseTaskListItem[]),
          getStudentMeetings(session.token, courseId, deliveryId).catch(() => []),
          getStudentMaterials(session.token, courseId, deliveryId).catch(() => null),
        ]);
        const nextDelivery = detail.deliveries.find((item) => item.id === deliveryId) ?? null;
        setCourse(detail);
        setDelivery(nextDelivery);
        setStats({
          pointsEarned: gradeStats.totalEarned,
          pointsMax: gradeStats.totalMax,
          presentCount: attendance.presentCount,
          meetingsCount: attendance.meetingsCount || meetings.length,
          tasksDone: tasks.filter(isTaskDone).length,
          tasksTotal: tasks.length,
          materialsCount: materials?.materialsCount ?? 0,
          recordingsCount: 0,
        });
        if (!nextDelivery) {
          setError('Ta forma zajęć nie jest dostępna w tym kursie.');
        }
      } catch (err) {
        setCourse(null);
        setDelivery(null);
        setError(err instanceof ApiError ? err.message : 'Nie udało się pobrać formy zajęć.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [courseId, deliveryId, session],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const openModule = (path: ModuleKey) => {
    if (!courseId || !deliveryId) {
      return;
    }
    router.push(`/my-course/${courseId}/${path}?deliveryId=${deliveryId}`);
  };

  return (
    <Screen
      title={delivery?.formName ?? 'Forma zajęć'}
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
      ) : error && !delivery ? (
        <InlineNotice tone="danger" title="Forma zajęć niedostępna" description={error} />
      ) : !course || !delivery || !courseId || !deliveryId ? (
        <EmptyState
          icon="easel-outline"
          title="Brak formy zajęć"
          description="Nie znaleziono tej formy w kursie."
        />
      ) : (
        <>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Ionicons
                color={colors.accentAlt}
                name={getDeliveryFormIcon(delivery.formName)}
                size={22}
              />
            </View>
            <AppText size="title" weight="bold" variant="display" style={styles.heroTitle}>
              {course.subjectTitle || course.title}
            </AppText>
            <View style={styles.lecturerRow}>
              <Ionicons color={colors.accentAlt} name="person-circle-outline" size={18} />
              <AppText size="small" tone="secondary">
                Prowadzący:
              </AppText>
              <AppText size="small" weight="semibold" style={styles.lecturerName}>
                {getPrimaryLecturerName(delivery.lecturers) ?? 'Brak przypisanego'}
              </AppText>
            </View>
          </View>
          <View style={styles.grid}>
            {[0, 2, 4].map((start) => (
              <View key={MODULES[start].key} style={styles.gridRow}>
                {MODULES.slice(start, start + 2).map((item) => (
                  <FormModuleTile
                    key={item.key}
                    icon={item.icon}
                    label={item.title}
                    value={moduleValue(item.key, stats)}
                    onPress={() => openModule(item.key)}
                  />
                ))}
              </View>
            ))}
          </View>
          <SyllabusPanel
            courseId={course.courseId}
            hasSyllabus={course.hasSyllabus}
            showSubtitle={false}
            variant="student"
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    ...shadows.card,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.accentAltSoft,
    borderRadius: radii.pill,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  heroTitle: {
    textAlign: 'center',
  },
  lecturerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'center',
    maxWidth: '100%',
  },
  lecturerName: {
    flexShrink: 1,
    textAlign: 'center',
  },
  grid: {
    gap: spacing.md,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
