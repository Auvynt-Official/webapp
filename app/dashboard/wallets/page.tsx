import { DashboardShell } from "@/components/auvynt/dashboard-shell";
import { DashboardWallets } from "@/components/auvynt/dashboard-sections";

export const metadata = { title: "Wallets | Auvynt Workspace" };

export default function DashboardWalletsPage() {
  return <DashboardShell><DashboardWallets /></DashboardShell>;
}
