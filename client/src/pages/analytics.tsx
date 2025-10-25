import { useQuery } from "@tanstack/react-query";
import { ProxyStats } from "@shared/schema";
import { AnalyticsSection } from "@/components/analytics-section";

export default function Analytics() {
  const { data: stats, isLoading } = useQuery<ProxyStats>({
    queryKey: ["/api/proxies/stats"],
  });

  if (isLoading) {
    return (
      <div className="flex-1 overflow-auto">
        <div className="max-w-screen-2xl mx-auto p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-semibold mb-1">Analytics</h1>
            <p className="text-sm text-muted-foreground">
              Detailed insights and performance metrics
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-96 bg-card rounded-lg border animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex-1 overflow-auto">
        <div className="max-w-screen-2xl mx-auto p-6">
          <div className="text-center p-12">
            <h2 className="text-lg font-semibold mb-1">No Data Available</h2>
            <p className="text-sm text-muted-foreground">
              Analytics will appear once proxies are discovered
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-screen-2xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-1">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Detailed insights and performance metrics
          </p>
        </div>

        <AnalyticsSection stats={stats} />
      </div>
    </div>
  );
}
