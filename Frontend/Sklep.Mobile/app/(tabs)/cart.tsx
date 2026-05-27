import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ApiError } from '@/api';
import { useAuth } from '@/auth/AuthProvider';
import {
  canCheckoutWithNativeCart,
  canManageBuyerProfile,
  canViewEnrolledCourses,
  requiresBuyerProfile,
} from '@/auth/profileState';
import { useCart } from '@/cart/CartProvider';
import { CartItemRow } from '@/cart/components/CartItemRow';
import { CartSummaryPanel } from '@/cart/components/CartSummaryPanel';
import { env } from '@/config/env';
import { EmptyState } from '@/design/components/EmptyState';
import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';
import { SectionHeader } from '@/design/components/SectionHeader';
import { AppText } from '@/design/components/AppText';
import { colors, spacing } from '@/design/theme';
import { checkout } from '@/orders/api';
import { ORDER_STATUS_PAID, PAYMENT_STATUS_PENDING, PAYMENT_STATUS_SUCCEEDED } from '@/orders/types';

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
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const user = session?.user;
  const isBuyer = user ? canManageBuyerProfile(user) : false;
  const hasStudentAccess = user ? canViewEnrolledCourses(user) : false;
  const canCheckout = user ? canCheckoutWithNativeCart(user) : false;
  const needsBuyerProfile = user ? requiresBuyerProfile(user) && !user.hasStudentProfile : false;
  const profileUrl = `${env.webUrl}/#buyer-profile`;

  const checkoutNotice = (() => {
    if (!isAuthHydrated) {
      return {
        title: 'Sprawdzam sesje',
        description: 'Po odczycie sesji aplikacja dopasuje kolejny krok do roli uzytkownika.',
      };
    }

    if (!user) {
      return {
        title: 'Logowanie zostaje w webie',
        description: 'Nastepny krok otworzy dokladnie webowe logowanie portalu i wroci do aplikacji przez deep link.',
      };
    }

    if (hasStudentAccess) {
      return {
        title: 'Konto studenta',
        description: 'Student moze dokupic kolejny kurs z wlasnego konta. Backend utworzy kontekst kupujacego z profilu studenta.',
      };
    }

    if (isBuyer) {
      return {
        title: requiresBuyerProfile(user) ? 'Konto kupujacego do uzupelnienia' : 'Konto kupujacego',
        description: needsBuyerProfile
          ? 'Przed zakupem uzupelnij profil kupujacego w portalu WWW.'
          : 'Mozesz zlozyc zamowienie z natywnego koszyka.',
      };
    }

    return {
      title: 'Rola bez checkoutu mobilnego',
      description: 'API nie zwrocilo roli Customer, wiec aplikacja nie wlacza sciezki zakupu.',
    };
  })();

  const checkoutButtonText = (() => {
    if (!isAuthHydrated) {
      return 'Sprawdzam sesje...';
    }

    if (!user) {
      return isSigningIn ? 'Otwieram logowanie...' : 'Zaloguj i kup';
    }

    if (hasStudentAccess) {
      return 'Zloz zamowienie';
    }

    if (isBuyer) {
      return needsBuyerProfile ? 'Uzupelnij profil w webie' : 'Zloz zamowienie';
    }

    return 'Checkout niedostepny dla tej roli';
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
      setCheckoutError('To konto nie ma profilu kupujacego ani profilu studenta wymaganego do zakupu.');
      return;
    }

    setIsCheckingOut(true);

    try {
      const order = await checkout(
        {
          courseIds: items.map((item) => item.courseId),
        },
        session.token,
      );

      clearCart();
      let refreshedUser = session.user;

      try {
        const refreshedSession = await refreshSession();
        refreshedUser = refreshedSession?.user ?? refreshedUser;
      } catch {
        // Zamowienie jest juz zlozone. Odswiezenie profilu nie powinno kasowac komunikatu sukcesu.
      }

      const institutionalEmail = refreshedUser.institutionalEmail?.trim();

      if (order.paymentRedirectUrl && order.paymentStatus === PAYMENT_STATUS_PENDING) {
        setCheckoutMessage(
          `Zamowienie ${order.orderNumber} zlozone. Otwieram platnosc ${order.paymentProvider}.`,
        );
        await Linking.openURL(order.paymentRedirectUrl);
      } else if (order.status === ORDER_STATUS_PAID || order.paymentStatus === PAYMENT_STATUS_SUCCEEDED) {
        if (canViewEnrolledCourses(refreshedUser)) {
          setCheckoutMessage(`Zamowienie ${order.orderNumber} oplacone. Kurs jest juz w Moich kursach.`);
          router.replace('/my-courses');
          return;
        }

        setCheckoutMessage(
          institutionalEmail
            ? `Zamowienie ${order.orderNumber} oplacone. Dostep do kursu bedzie widoczny dla konta ${institutionalEmail}.`
            : `Zamowienie ${order.orderNumber} oplacone. Dostep do kursu zostal aktywowany.`,
        );
      } else {
        setCheckoutMessage(
          `Zamowienie ${order.orderNumber} zlozone. Status platnosci: ${order.paymentStatusLabel.toLowerCase()}.`,
        );
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setCheckoutError(error.message);
        return;
      }

      setCheckoutError('Nie udalo sie zlozyc zamowienia. Sprobuj ponownie.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <Screen title="Koszyk" subtitle="Natywny koszyk aplikacji. Checkout jest gotowy pod przyszly redirect platnosci online.">
      <SectionHeader title="Podsumowanie" actionLabel={totalItems > 0 ? `${totalItems} pozycji` : 'Pusty'} />

      {!isHydrated ? (
        <EmptyState title="Ladowanie koszyka" description="Odczytuje lokalny koszyk z pamieci aplikacji." />
      ) : items.length === 0 ? (
        <EmptyState
          title="Koszyk jest pusty"
          description="Przejdz do katalogu kursow, wybierz kurs i dodaj go z ekranu szczegolow."
        />
      ) : (
        <>
          <View style={styles.list}>
            {items.map((item) => (
              <CartItemRow key={item.courseId} item={item} onRemove={removeItem} />
            ))}
          </View>

          <CartSummaryPanel totalItems={totalItems} totalPrice={totalPrice} />

          <InlineNotice title={checkoutNotice.title} description={checkoutNotice.description} />

          {checkoutMessage ? <InlineNotice title="Zamowienie" description={checkoutMessage} /> : null}
          {checkoutError ? <InlineNotice title="Nie mozna zlozyc zamowienia" description={checkoutError} /> : null}

          <PrimaryButton disabled={!isAuthHydrated || isSigningIn || isCheckingOut} onPress={handleCheckoutPress}>
            {isCheckingOut ? 'Skladanie zamowienia...' : checkoutButtonText}
          </PrimaryButton>

          <Pressable onPress={clearCart} style={({ pressed }) => [styles.clearButton, pressed ? styles.pressed : null]}>
            <AppText tone="muted" weight="bold">
              Wyczysc koszyk
            </AppText>
          </Pressable>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  clearButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.72,
  },
});
