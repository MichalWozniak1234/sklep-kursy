import { useRouter } from 'expo-router';

import { ListRow } from '@/design/components/ListRow';

type SyllabusPanelProps = {
  courseId: number;
  variant: 'student' | 'lecturer';
  hasSyllabus?: boolean;
  showSubtitle?: boolean;
};

export function SyllabusPanel({
  courseId,
  variant,
  hasSyllabus,
  showSubtitle = true,
}: SyllabusPanelProps) {
  const router = useRouter();

  if (variant === 'student' && hasSyllabus === false) {
    return null;
  }

  return (
    <ListRow
      icon="journal-outline"
      subtitle={
        showSubtitle ? 'Efekty uczenia, treści programowe, metody i warunki zaliczenia' : undefined
      }
      title="Sylabus przedmiotu"
      onPress={() =>
        router.push(
          variant === 'lecturer'
            ? `/lecturer/${courseId}/syllabus`
            : `/my-course/${courseId}/syllabus`,
        )
      }
    />
  );
}
