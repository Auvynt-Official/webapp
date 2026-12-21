import { DashboardShell } from "@/components/auvynt/dashboard-shell";
import { DashboardECinema } from "@/components/auvynt/dashboard-sections";

export const metadata = { title: "eCinema | Auvynt Workspace" };

export default function DashboardECinemaPage() {
  return <DashboardShell><DashboardECinema /></DashboardShell>;
}
