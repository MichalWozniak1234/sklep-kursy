import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { useAuth } from '@/auth/AuthProvider';
import { canViewEnrolledCourses } from '@/auth/profileState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { FAILED_PAYMENT_STATUSES } from '@/orders/types';

export default function PaymentReturnScreen() {
  const router = useRouter();
  const { refreshSession, session } = useAuth();
  const { orderNumber, status } = useLocalSearchParams<{
    orderNumber?: string;
    status?: string;
  }>();
  const [isRefreshing, setIsRefreshing] = useState(true);

  const normalizedStatus = (Array.isArray(status) ? status[0] : status)?.toLowerCase();
  const normalizedOrderNumber = Array.isArray(orderNumber) ? orderNumber[0] : orderNumber;
  const failed = normalizedStatus ? FAILED_PAYMENT_STATUSES.includes(normalizedStatus) : false;

  useEffect(() => {
    let cancelled = false;

    async function syncAfterPayment() {
      try {
        await refreshSession();
      } finally {
        if (!cancelled) {
          setIsRefreshing(false);
        }
      }
    }

    void syncAfterPayment();

    return () => {
      cancelled = true;
    };
  }, [refreshSession]);

  const hasStudentAccess = session?.user ? canViewEnrolledCourses(session.user) : false;
  const title = failed ? 'Płatność nie została dokończona' : 'Płatność zakończona';
  const description = (() => {
    if (failed) {
      return normalizedOrderNumber
        ? `Płatność zamówienia ${normalizedOrderNumber} została przerwana albo wymaga sprawdzenia. Kursy zostały w koszyku.`
        : 'Płatność została przerwana albo wymaga sprawdzenia. Kursy zostały w koszyku.';
    }

    const orderPart = normalizedOrderNumber
      ? `Zamówienie ${normalizedOrderNumber} zostało przekazane do rozliczenia.`
      : 'Zamówienie zostało przekazane do rozliczenia.';

    return hasStudentAccess
      ? `${orderPart} Kurs pojawi się w Moich kursach — jeśli jeszcze go nie widzisz, odśwież listę za chwilę.`
      : `${orderPart} Dostęp do kursu pojawi się na koncie studenckim.`;
  })();

  const target = failed ? '/cart' : hasStudentAccess ? '/my-courses' : '/';
  const buttonLabel = failed
    ? 'Wróć do koszyka'
    : hasStudentAccess
      ? 'Przejdź do moich kursów'
      : 'Wróć na stronę główną';

  return (
    <Screen title="Płatność">
      <InlineNotice
        tone={failed ? 'danger' : 'success'}
        title={isRefreshing && !failed ? 'Potwierdzam zakup' : title}
        description={
          isRefreshing && !failed
            ? 'Odświeżam konto po płatności.'
            : description
        }
      />

      <PrimaryButton onPress={() => router.replace(target)}>{buttonLabel}</PrimaryButton>
    </Screen>
  );
}
