import DashboardPage from "@/features/dashboard/components/DashboardPage";
import type { CurrentUser } from "@/features/auth/types/auth";

interface ZoneHomePageProps {
  user: CurrentUser;
  cartCount: number;
  courseCount: number;
}

export default function ZoneHomePage({ user, cartCount, courseCount }: ZoneHomePageProps) {
  return <DashboardPage cartCount={cartCount} courseCount={courseCount} user={user} />;
}
