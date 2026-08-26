import { useLocalSearchParams } from 'expo-router';

import { CourseSyllabusScreen } from '@/my-courses/components/syllabus/CourseSyllabusScreen';
import { parseRouteInt } from '@/my-courses/filters';

export default function LecturerCourseSyllabusRoute() {
  const params = useLocalSearchParams<{ courseId: string }>();
  return <CourseSyllabusScreen courseId={parseRouteInt(params.courseId)} variant="lecturer" />;
}
