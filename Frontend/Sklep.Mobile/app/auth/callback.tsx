import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { useAuth } from '@/auth/AuthProvider';
import { EmptyState } from '@/design/components/EmptyState';
import { Screen } from '@/design/components/Screen';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string; state?: string }>();
  const { completeMobileLogin } = useAuth();

  useEffect(() => {
    async function complete() {
      await completeMobileLogin(params.code ?? '', params.state ?? '');
      router.replace('/profile');
    }

    void complete();
  }, [completeMobileLogin, params.code, params.state, router]);

  return (
    <Screen title="Logowanie">
      <EmptyState title="Koncze logowanie" description="Wymieniam jednorazowy kod na sesje aplikacji." />
    </Screen>
  );
}
