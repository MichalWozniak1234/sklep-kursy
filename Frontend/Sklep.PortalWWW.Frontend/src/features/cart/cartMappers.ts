import type { CartItem } from "@/features/cart/types/cart";
import type { CourseDetail, CourseListItem } from "@/features/courses/types/course";

export function cartItemFromCourseListItem(course: CourseListItem): CartItem {
  return {
    id: course.id,
    title: course.title,
    price: course.price,
    imageUrl: course.imageUrl,
    categoryName: course.categoryName,
  };
}

export function cartItemFromCourseDetail(course: CourseDetail): CartItem {
  return {
    id: course.id,
    title: course.title,
    price: course.price,
    imageUrl: course.imageUrl,
    categoryName: course.categoryName,
  };
}
