import { Ionicons } from '@expo/vector-icons';
import { Tabs, usePathname } from 'expo-router';
import { type ColorValue, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/AuthProvider';
import {
  canManageBuyerProfile,
  canViewEnrolledCourses,
  canViewPersonalSchedule,
  isStaffUser,
} from '@/auth/profileState';
import { useCart } from '@/cart/CartProvider';
import { colors, fonts } from '@/design/theme';
import { isShopContext } from '@/navigation/routes';

type TabIconName = keyof typeof Ionicons.glyphMap;

function tabIcon(name: TabIconName, activeName: TabIconName) {
  return ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
    <Ionicons
      color={typeof color === 'string' ? color : colors.textMuted}
      name={focused ? activeName : name}
      size={size}
    />
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { session } = useAuth();
  const { totalItems } = useCart();
  const user = session?.user;
  const hasStudentLayout = user ? canViewEnrolledCourses(user) : false;
  const hasCustomerLayout = user ? canManageBuyerProfile(user) && !hasStudentLayout : false;
  const hasStaffLayout = user ? isStaffUser(user) && !hasStudentLayout && !hasCustomerLayout : false;
  const onShop = isShopContext(pathname);
  const showSchedule = (user ? canViewPersonalSchedule(user) : false) && !onShop;
  const showCart = !hasStaffLayout && onShop;
  const showMyCourses = hasStudentLayout;
  const bottomPad = Math.max(insets.bottom, 8);
  const cartBadge = totalItems > 0 ? totalItems : undefined;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 56 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 8,
          ...Platform.select({
            ios: {
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: -2 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
            },
            android: { elevation: 8 },
          }),
        },
        tabBarLabelStyle: {
          fontFamily: fonts.bodySemiBold,
          fontSize: 11,
          marginTop: 2,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: tabIcon('home-outline', 'home'),
        }}
      />
      <Tabs.Screen
        name="my-courses"
        options={{
          title: 'Moje kursy',
          tabBarIcon: tabIcon('school-outline', 'school'),
          href: showMyCourses ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          title: 'Sklep',
          tabBarIcon: tabIcon('storefront-outline', 'storefront'),
          tabBarBadge: !showCart ? cartBadge : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.accent,
            color: colors.textOnAccent,
            fontSize: 10,
          },
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'Plan',
          tabBarIcon: tabIcon('calendar-outline', 'calendar'),
          href: showSchedule ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Koszyk',
          tabBarIcon: tabIcon('cart-outline', 'cart'),
          tabBarBadge: showCart ? cartBadge : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.accent,
            color: colors.textOnAccent,
            fontSize: 10,
          },
          href: showCart ? '/cart' : null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: tabIcon('person-circle-outline', 'person-circle'),
        }}
      />
    </Tabs>
  );
}
