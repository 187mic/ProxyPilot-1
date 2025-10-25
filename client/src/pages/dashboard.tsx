import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Proxy, ProxyStats, ProxyType, AnonymityLevel } from "@shared/schema";
import { StatCard } from "@/components/stat-card";
import { ProxyTable } from "@/components/proxy-table";
import { FilterBar } from "@/components/filter-bar";
import { SearchBar } from "@/components/search-bar";
import { ExportModal } from "@/components/export-modal";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<ProxyType[]>([]);
  const [selectedAnonymity, setSelectedAnonymity] = useState<AnonymityLevel[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const { data: proxies = [], isLoading: proxiesLoading } = useQuery<Proxy[]>({
    queryKey: ["/api/proxies"],
  });

  const { data: stats } = useQuery<ProxyStats>({
    queryKey: ["/api/proxies/stats"],
  });

  const checkAllMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/proxies/check-all", {}),
    onSuccess: () => {
      toast({
        title: "Checking proxies",
        description: "Validation started for all proxies",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies/stats"] });
    },
  });

  const checkSingleMutation = useMutation({
    mutationFn: (id: string) => apiRequest("POST", `/api/proxies/${id}/check`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proxies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies/stats"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/proxies/${id}`, {}),
    onSuccess: () => {
      toast({
        title: "Proxy deleted",
        description: "Proxy has been removed from the list",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies/stats"] });
    },
  });

  const exportMutation = useMutation({
    mutationFn: ({ format, workingOnly, includeMetadata }: { format: string; workingOnly: boolean; includeMetadata: boolean }) =>
      apiRequest("POST", "/api/proxies/export", { format, workingOnly, includeMetadata }),
    onSuccess: (data: { content: string; filename: string }) => {
      const blob = new Blob([data.content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = data.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Export successful",
        description: `Downloaded ${data.filename}`,
      });
      setExportModalOpen(false);
    },
  });

  const availableCountries = Array.from(
    new Set((proxies || []).map(p => p.country).filter((c): c is string => !!c))
  ).sort();

  const filteredProxies = proxies.filter((proxy) => {
    if (selectedTypes.length > 0 && !selectedTypes.includes(proxy.type as ProxyType)) {
      return false;
    }
    if (selectedAnonymity.length > 0 && !selectedAnonymity.includes(proxy.anonymity as AnonymityLevel)) {
      return false;
    }
    if (selectedCountries.length > 0 && !selectedCountries.includes(proxy.country || "")) {
      return false;
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        proxy.ip.toLowerCase().includes(query) ||
        proxy.port.toString().includes(query) ||
        proxy.type.toLowerCase().includes(query) ||
        (proxy.country?.toLowerCase() || "").includes(query)
      );
    }
    return true;
  });

  const hasActiveFilters = selectedTypes.length > 0 || selectedAnonymity.length > 0 || selectedCountries.length > 0;

  const handleClearFilters = () => {
    setSelectedTypes([]);
    setSelectedAnonymity([]);
    setSelectedCountries([]);
    setSearchQuery("");
  };

  const handleExport = (format: "txt" | "json" | "csv", workingOnly: boolean, includeMetadata: boolean) => {
    exportMutation.mutate({ format, workingOnly, includeMetadata });
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-screen-2xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-1">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Monitor and manage your proxy collection
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="stats-grid">
          <StatCard
            title="Total Proxies"
            value={stats?.total || 0}
            icon={RefreshCw}
            description="Discovered proxies"
          />
          <StatCard
            title="Active Proxies"
            value={stats?.active || 0}
            icon={RefreshCw}
            description="Currently working"
          />
          <StatCard
            title="Success Rate"
            value={`${stats?.successRate || 0}%`}
            icon={RefreshCw}
            description="Overall validation"
          />
          <StatCard
            title="Avg Response"
            value={`${stats?.avgResponseTime || 0}ms`}
            icon={RefreshCw}
            description="Average speed"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <FilterBar
              selectedTypes={selectedTypes}
              onTypesChange={setSelectedTypes}
              selectedAnonymity={selectedAnonymity}
              onAnonymityChange={setSelectedAnonymity}
              selectedCountries={selectedCountries}
              onCountriesChange={setSelectedCountries}
              availableCountries={availableCountries}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={handleClearFilters}
            />
          </div>

          <div className="lg:col-span-3 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
              <div className="flex-1 max-w-md">
                <SearchBar value={searchQuery} onChange={setSearchQuery} />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  onClick={() => checkAllMutation.mutate()}
                  disabled={checkAllMutation.isPending}
                  data-testid="button-check-all"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${checkAllMutation.isPending ? "animate-spin" : ""}`} />
                  Check All
                </Button>
                <Button
                  onClick={() => setExportModalOpen(true)}
                  data-testid="button-open-export"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>

            <ProxyTable
              proxies={filteredProxies}
              isLoading={proxiesLoading}
              onCheck={(id) => checkSingleMutation.mutate(id)}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          </div>
        </div>
      </div>

      <ExportModal
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
        onExport={handleExport}
        isExporting={exportMutation.isPending}
      />
    </div>
  );
}
