import { DashboardShell } from "@/components/auvynt/dashboard-shell";
import { DashboardGifting } from "@/components/auvynt/dashboard-sections";

export const metadata = { title: "Gifting | Auvynt Workspace" };

export default function DashboardGiftingPage() {
  return <DashboardShell><DashboardGifting /></DashboardShell>;
}
