import { Link } from 'expo-router';

import { AppText } from '@/design/components/AppText';
import { Screen } from '@/design/components/Screen';

export default function NotFoundScreen() {
  return (
    <Screen title="Nie znaleziono widoku">
      <AppText tone="muted">Ten ekran nie istnieje w aplikacji mobilnej.</AppText>
      <Link href="/">
        <AppText weight="bold">Wroc do kursow</AppText>
      </Link>
    </Screen>
  );
}
