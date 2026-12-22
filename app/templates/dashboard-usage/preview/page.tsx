import { KalosDashboardUsage } from "@/components/templates/dashboard-usage";

export default async function DashboardUsagePreview({ searchParams }: {
  searchParams: Promise<{ reveal?: string }>;
}) {
  const showcase = (await searchParams).reveal === "1";
  return <KalosDashboardUsage showcase={showcase} defaultCollapsed={showcase} />;
}
