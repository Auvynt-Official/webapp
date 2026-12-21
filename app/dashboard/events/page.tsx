import { DashboardShell } from "@/components/auvynt/dashboard-shell";
import { DashboardEvents } from "@/components/auvynt/dashboard-sections";

export const metadata = { title: "Events | Auvynt Workspace" };

export default function DashboardEventsPage() {
  return <DashboardShell><DashboardEvents /></DashboardShell>;
}
