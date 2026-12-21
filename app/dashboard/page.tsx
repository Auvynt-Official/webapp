import DashboardOverview from "@/components/auvynt/dashboard-overview";
import { DashboardShell } from "@/components/auvynt/dashboard-shell";

export const metadata = {
  title: "Dashboard | Auvynt",
  description: "Manage your Auvynt events, eCinema rooms, gifts, and wallets.",
};

export default function DashboardPage() {
  return <DashboardShell><DashboardOverview /></DashboardShell>;
}
