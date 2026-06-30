import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { useAuth } from '@/auth/AuthProvider';
import { canManageBuyerProfile, canViewEnrolledCourses, isStaffUser } from '@/auth/profileState';
import { useCart } from '@/cart/CartProvider';
import { colors } from '@/design/theme';

type TabIconName = keyof typeof Ionicons.glyphMap;

function tabIcon(name: TabIconName) {
  return ({ color, size }: { color: string; size: number }) => (
    <Ionicons color={color} name={name} size={size} />
  );
}

export default function TabsLayout() {
  const { session } = useAuth();
  const { totalItems } = useCart();
  const user = session?.user;
  const hasStudentLayout = user ? canViewEnrolledCourses(user) : false;
  const hasCustomerLayout = user ? canManageBuyerProfile(user) && !hasStudentLayout : false;
  const hasStaffLayout = user ? isStaffUser(user) && !hasStudentLayout && !hasCustomerLayout : false;
  const showCart = !hasStaffLayout;
  const showMyCourses = hasStudentLayout;
  const profileTitle = (() => {
    if (hasStudentLayout) {
      return 'Student';
    }

    if (hasCustomerLayout) {
      return 'Klient';
    }

    if (hasStaffLayout) {
      return 'Konto';
    }

    return 'Profil';
  })();

  return (
    <Tabs
      initialRouteName={hasStudentLayout ? 'my-courses' : 'index'}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="my-courses"
        options={{
          title: 'Moje kursy',
          tabBarIcon: tabIcon('school-outline'),
          href: showMyCourses ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: hasStudentLayout ? 'Sklep' : 'Kursy',
          tabBarIcon: tabIcon('book-outline'),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Koszyk',
          tabBarIcon: tabIcon('cart-outline'),
          tabBarBadge: totalItems > 0 ? totalItems : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.accent,
            color: colors.background,
          },
          href: showCart ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: profileTitle,
          tabBarIcon: tabIcon('person-circle-outline'),
        }}
      />
    </Tabs>
  );
}
