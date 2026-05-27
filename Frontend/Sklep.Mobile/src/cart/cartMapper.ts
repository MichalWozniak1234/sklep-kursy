import type { CourseDetail } from '@/courses/types';
import type { CartItem } from '@/cart/types';

export function courseToCartItem(course: CourseDetail): CartItem {
  return {
    courseId: course.id,
    title: course.title,
    price: course.price,
    categoryName: course.categoryName,
    imageUrl: course.imageUrl,
    durationMinutes: course.durationMinutes,
  };
}
