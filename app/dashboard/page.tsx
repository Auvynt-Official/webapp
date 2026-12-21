import DashboardClient from "@/components/auvynt/dashboard-client";

export const metadata = {
  title: "Dashboard | Auvynt",
  description: "Manage your Auvynt events, eCinema rooms, gifts, and wallets.",
};

export default function DashboardPage() {
  return <DashboardClient />;
}
