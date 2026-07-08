import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider } from '@/auth/AuthProvider';
import { CartProvider } from '@/cart/CartProvider';
import { colors } from '@/design/theme';
import { bootstrapLessonHourMinutes } from '@/schedule/scheduleSettingsApi';

export default function RootLayout() {
  useEffect(() => {
    void bootstrapLessonHourMinutes();
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.background,
            },
          }}
        />
      </CartProvider>
    </AuthProvider>
  );
}
