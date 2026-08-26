import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import {
  canCheckoutWithNativeCart,
  canViewEnrolledCourses,
  requiresBuyerProfile,
} from '@/auth/profileState';
import { useCart } from '@/cart/CartProvider';
import { CartItemRow } from '@/cart/components/CartItemRow';
import { CartSummaryPanel } from '@/cart/components/CartSummaryPanel';
import { useCartValidation } from '@/cart/useCartValidation';
import { env } from '@/config/env';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SecondaryButton } from '@/design/components/SecondaryButton';
import { SectionHeader } from '@/design/components/SectionHeader';
import { TimedNotice } from '@/design/components/TimedNotice';
import { spacing } from '@/design/theme';
import { checkout } from '@/orders/api';
import {
  FAILED_PAYMENT_STATUSES,
  ORDER_STATUS_PAID,
  PAYMENT_STATUS_PENDING,
  PAYMENT_STATUS_SUCCEEDED,
} from '@/orders/types';

export default function CartScreen() {
  const router = useRouter();
  const {
    isHydrated: isAuthHydrated,
    isSigningIn,
    refreshSession,
    session,
    signInWithWeb,
  } = useAuth();
  const { clearCart, isHydrated, items, removeItem, totalItems, totalPrice } = useCart();
  const { blockedCourseIds, issues, isValidating } = useCartValidation();
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const user = session?.user;
  const canCheckout = user ? canCheckoutWithNativeCart(user) : false;
  const needsBuyerProfile = user ? requiresBuyerProfile(user) && !user.hasStudentProfile : false;
  const profileUrl = `${env.webUrl}/#buyer-profile`;

  const checkoutNotice = (() => {
    if (!isAuthHydrated) {
      return null;
    }

    if (!user) {
      return {
        tone: 'info' as const,
        title: 'Zaloguj się przez portal',
        description: 'Logowanie otworzy się w przeglądarce i wróci do aplikacji.',
      };
    }

    if (needsBuyerProfile) {
      return {
        tone: 'warning' as const,
        title: 'Uzupełnij profil kupującego',
        description: 'Przed zakupem uzupełnij dane kupującego w portalu WWW.',
      };
    }

    if (!canCheckout) {
      return {
        tone: 'warning' as const,
        title: 'To konto nie może kupować kursów',
        description: 'Zakup wymaga konta studenta albo kupującego.',
      };
    }

    return null;
  })();

  const checkoutButtonText = (() => {
    if (!isAuthHydrated) {
      return 'Sprawdzam sesję...';
    }
    if (!user) {
      return isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj i kup';
    }
    if (needsBuyerProfile) {
      return 'Uzupełnij profil w portalu';
    }
    if (!canCheckout) {
      return 'Zakup niedostępny';
    }
    return 'Złóż zamówienie';
  })();

  const handleCheckoutPress = async () => {
    if (!isAuthHydrated || isCheckingOut) {
      return;
    }

    setCheckoutError(null);
    setCheckoutMessage(null);

    if (!session) {
      await signInWithWeb();
      return;
    }

    if (needsBuyerProfile) {
      await Linking.openURL(profileUrl);
      return;
    }

    if (!canCheckout) {
      setCheckoutError('To konto nie ma profilu kupującego ani studenta wymaganego do zakupu.');
      return;
    }

    if (blockedCourseIds.length > 0) {
      setCheckoutError('Usuń z koszyka pozycje niedostępne albo już kupione.');
      return;
    }

    setIsCheckingOut(true);

    try {
      const paymentReturnUrl = Linking.createURL('payment/return');
      const order = await checkout(
        {
          courseIds: items.map((item) => item.courseId),
          paymentReturnUrl,
        },
        session.token,
      );

      const redirectUrl = order.paymentRedirectUrl;

      if (redirectUrl && order.paymentStatus === PAYMENT_STATUS_PENDING) {
        setCheckoutMessage(
          `Zamówienie ${order.orderNumber} złożone. Otwieram płatność ${order.paymentProvider}.`,
        );

        const paymentResult = await WebBrowser.openAuthSessionAsync(redirectUrl, paymentReturnUrl);

        if (paymentResult.type === 'success') {
          const parsed = Linking.parse(paymentResult.url);
          const status = String(parsed.queryParams?.status ?? 'success');
          const returnedOrderNumber = String(parsed.queryParams?.orderNumber ?? order.orderNumber);

          if (!FAILED_PAYMENT_STATUSES.includes(status.toLowerCase())) {
            clearCart();
          }

          router.replace({
            pathname: '/payment/return',
            params: { orderNumber: returnedOrderNumber, status },
          });
          return;
        }

        setCheckoutMessage(null);
        setCheckoutError(
          `Płatność zamówienia ${order.orderNumber} została przerwana. Koszyk został zachowany, możesz spróbować ponownie.`,
        );
        return;
      }

      clearCart();

      if (order.status === ORDER_STATUS_PAID || order.paymentStatus === PAYMENT_STATUS_SUCCEEDED) {
        let paidUser = session.user;

        try {
          const refreshedSession = await refreshSession();
          paidUser = refreshedSession?.user ?? paidUser;
        } catch {
          // A failed refresh does not invalidate an order the API already marked as paid.
        }

        if (canViewEnrolledCourses(paidUser)) {
          setCheckoutMessage(`Zamówienie ${order.orderNumber} opłacone. Kurs jest w Moich kursach.`);
          router.replace('/my-courses');
          return;
        }

        const institutionalEmail = paidUser.institutionalEmail?.trim();

        setCheckoutMessage(
          institutionalEmail
            ? `Zamówienie ${order.orderNumber} opłacone. Dostęp będzie widoczny dla ${institutionalEmail}.`
            : `Zamówienie ${order.orderNumber} opłacone.`,
        );
        return;
      }

      setCheckoutMessage(
        `Zamówienie ${order.orderNumber} złożone. Status płatności: ${order.paymentStatusLabel.toLowerCase()}.`,
      );
    } catch (error) {
      setCheckoutError(
        error instanceof ApiError ? error.message : 'Nie udało się złożyć zamówienia.',
      );
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleRemoveBlockedItems = () => {
    blockedCourseIds.forEach((courseId) => removeItem(courseId));
    setCheckoutError(null);
  };

  const handleClearCartPress = () => {
    Alert.alert('Wyczyścić koszyk?', 'Usuniemy z koszyka wszystkie kursy.', [
      { text: 'Anuluj', style: 'cancel' },
      { text: 'Wyczyść', style: 'destructive', onPress: clearCart },
    ]);
  };

  const hasBlockedItems = blockedCourseIds.length > 0;
  const cannotBuyWithThisAccount = Boolean(user) && !needsBuyerProfile && !canCheckout;

  const blockedDescription = (() => {
    const ownedCount = items.filter((item) => issues[item.courseId]?.kind === 'owned').length;
    const unavailableCount = items.filter(
      (item) => issues[item.courseId]?.kind === 'unavailable',
    ).length;

    const parts: string[] = [];

    if (ownedCount > 0) {
      parts.push(`Kursy już kupione: ${ownedCount}.`);
    }

    if (unavailableCount > 0) {
      parts.push(`Kursy niedostępne: ${unavailableCount}.`);
    }

    return `${parts.join(' ')} Usuń te pozycje, aby złożyć zamówienie.`;
  })();

  return (
    <Screen title="Koszyk">
      <SectionHeader
        title="Podsumowanie"
        actionLabel={isValidating ? 'Sprawdzam...' : totalItems > 0 ? `${totalItems}` : 'Pusty'}
      />

      {checkoutMessage ? (
        <TimedNotice
          tone="success"
          title="Zamówienie"
          description={checkoutMessage}
          onDismiss={() => setCheckoutMessage(null)}
        />
      ) : null}
      {checkoutError ? (
        <TimedNotice
          tone="danger"
          title="Nie można złożyć zamówienia"
          description={checkoutError}
          visibleMs={8000}
          onDismiss={() => setCheckoutError(null)}
        />
      ) : null}

      {!isHydrated ? (
        <EmptyState
          icon="cart-outline"
          title="Ładowanie koszyka"
          description="Odczytuję lokalny koszyk."
        />
      ) : items.length === 0 ? (
        <>
          <EmptyState
            icon="cart-outline"
            title="Koszyk jest pusty"
            description="Dodaj kurs z katalogu, aby przejść do zakupu."
          />
          <PrimaryButton onPress={() => router.replace('/shop')}>Przejdź do katalogu</PrimaryButton>
        </>
      ) : (
        <>
          <View style={styles.list}>
            {items.map((item) => (
              <CartItemRow
                key={item.courseId}
                item={item}
                issue={issues[item.courseId]}
                onPress={(courseId) => router.push(`/course/${courseId}`)}
                onRemove={removeItem}
              />
            ))}
          </View>

          <CartSummaryPanel totalItems={totalItems} totalPrice={totalPrice} />

          {hasBlockedItems ? (
            <InlineNotice tone="warning" title="Popraw koszyk" description={blockedDescription} />
          ) : null}

          {checkoutNotice ? (
            <InlineNotice
              tone={checkoutNotice.tone}
              title={checkoutNotice.title}
              description={checkoutNotice.description}
            />
          ) : null}

          <PrimaryButton
            disabled={
              !isAuthHydrated || isSigningIn || cannotBuyWithThisAccount || hasBlockedItems
            }
            loading={isCheckingOut}
            onPress={() => void handleCheckoutPress()}
          >
            {checkoutButtonText}
          </PrimaryButton>

          {hasBlockedItems ? (
            <SecondaryButton onPress={handleRemoveBlockedItems}>
              Usuń niedostępne pozycje
            </SecondaryButton>
          ) : null}

          <SecondaryButton onPress={handleClearCartPress}>Wyczyść koszyk</SecondaryButton>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
});
