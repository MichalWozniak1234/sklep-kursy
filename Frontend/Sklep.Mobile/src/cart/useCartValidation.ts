import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import { canViewEnrolledCourses } from '@/auth/profileState';
import { useCart } from '@/cart/CartProvider';
import type { CartItem, CartItemIssue } from '@/cart/types';
import { getPublicCourseById } from '@/courses/api';
import { getMyCourses } from '@/my-courses/api';

function isBlocking(issue: CartItemIssue | undefined) {
  return issue?.kind === 'unavailable' || issue?.kind === 'owned';
}

/**
 * The cart is a local snapshot of the catalog, so on every focus we re-check in the API
 * whether the lines are still available, not already owned and priced as stored.
 */
export function useCartValidation() {
  const { isHydrated, items, updateItem } = useCart();
  const { session } = useAuth();
  const [issues, setIssues] = useState<Record<number, CartItemIssue>>({});
  const [isValidating, setIsValidating] = useState(false);

  const itemsRef = useRef<CartItem[]>(items);
  itemsRef.current = items;

  const token = session?.token ?? null;
  const isStudent = session?.user ? canViewEnrolledCourses(session.user) : false;

  const loadOwnedCourseIds = useCallback(async () => {
    if (!token || !isStudent) {
      return new Set<number>();
    }

    try {
      const enrolled = await getMyCourses(token);
      return new Set(enrolled.map((entry) => entry.courseId));
    } catch {
      return new Set<number>();
    }
  }, [isStudent, token]);

  const validate = useCallback(async () => {
    const currentItems = itemsRef.current;

    if (currentItems.length === 0) {
      setIssues({});
      return;
    }

    setIsValidating(true);

    try {
      const [courseResults, ownedCourseIds] = await Promise.all([
        Promise.allSettled(currentItems.map((item) => getPublicCourseById(item.courseId))),
        loadOwnedCourseIds(),
      ]);

      const nextIssues: Record<number, CartItemIssue> = {};

      courseResults.forEach((result, index) => {
        const item = currentItems[index];

        if (result.status === 'rejected') {
          // A network or server error does not mean the course left the catalog.
          if (result.reason instanceof ApiError && result.reason.status === 404) {
            nextIssues[item.courseId] = { kind: 'unavailable' };
          }
          return;
        }

        const course = result.value;

        if (ownedCourseIds.has(item.courseId)) {
          nextIssues[item.courseId] = { kind: 'owned' };
        } else if (course.price !== item.price) {
          nextIssues[item.courseId] = { kind: 'price-changed', previousPrice: item.price };
        }

        updateItem(item.courseId, {
          categoryName: course.categoryName,
          durationMinutes: course.durationMinutes,
          imageUrl: course.imageUrl,
          price: course.price,
          title: course.title,
        });
      });

      setIssues(nextIssues);
    } finally {
      setIsValidating(false);
    }
  }, [loadOwnedCourseIds, updateItem]);

  useFocusEffect(
    useCallback(() => {
      if (!isHydrated) {
        return;
      }

      void validate();
    }, [isHydrated, validate]),
  );

  const blockedCourseIds = useMemo(
    () => items.filter((item) => isBlocking(issues[item.courseId])).map((item) => item.courseId),
    [issues, items],
  );

  return { blockedCourseIds, issues, isValidating, validate };
}
