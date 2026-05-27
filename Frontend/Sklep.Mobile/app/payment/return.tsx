import { useLocalSearchParams, useRouter } from 'expo-router';

import { InlineNotice } from '@/design/components/InlineNotice';
import { PrimaryButton } from '@/design/components/PrimaryButton';
import { Screen } from '@/design/components/Screen';

export default function PaymentReturnScreen() {
  const router = useRouter();
  const { orderNumber, status } = useLocalSearchParams<{
    orderNumber?: string;
    status?: string;
  }>();

  const normalizedStatus = Array.isArray(status) ? status[0] : status;
  const title = normalizedStatus === 'failed' ? 'Platnosc wymaga sprawdzenia' : 'Powrot z platnosci';
  const description = orderNumber
    ? `Wrociles z operatora dla zamowienia ${orderNumber}. Po potwierdzeniu webhookiem kurs pojawi sie w zakladce Moje kursy.`
    : 'Wrociles z operatora platnosci. Po potwierdzeniu webhookiem kurs pojawi sie w zakladce Moje kursy.';

  return (
    <Screen title="Platnosc" subtitle="Ekran powrotu po zewnetrznej platnosci online.">
      <InlineNotice title={title} description={description} />

      <PrimaryButton onPress={() => router.replace('/my-courses')}>Przejdz do moich kursow</PrimaryButton>
      <PrimaryButton onPress={() => router.replace('/cart')}>Wroc do koszyka</PrimaryButton>
    </Screen>
  );
}
