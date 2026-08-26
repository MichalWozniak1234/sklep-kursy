import { useLocalSearchParams } from 'expo-router';

import { CourseSyllabusScreen } from '@/my-courses/components/syllabus/CourseSyllabusScreen';
import { parseRouteInt } from '@/my-courses/filters';

export default function StudentCourseSyllabusRoute() {
  const params = useLocalSearchParams<{ id: string }>();
  return <CourseSyllabusScreen courseId={parseRouteInt(params.id)} variant="student" />;
}
