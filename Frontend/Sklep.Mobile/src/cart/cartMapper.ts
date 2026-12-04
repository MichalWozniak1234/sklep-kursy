import type { CartItem } from '@/cart/types';

type CourseCartSource = {
  id: number;
  title: string;
  price: number;
  categoryName: string;
  imageUrl?: string | null;
  durationMinutes?: number | null;
};

export function courseToCartItem(course: CourseCartSource): CartItem {
  return {
    courseId: course.id,
    title: course.title,
    price: course.price,
    categoryName: course.categoryName,
    imageUrl: course.imageUrl,
    durationMinutes: course.durationMinutes,
  };
}
