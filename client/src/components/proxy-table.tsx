import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusIndicator, ProxyStatus } from "./status-indicator";
import { Copy, RefreshCw, Trash2, ArrowUpDown } from "lucide-react";
import { Proxy } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface ProxyTableProps {
  proxies: Proxy[];
  onCheck?: (id: string) => void;
  onDelete?: (id: string) => void;
  isLoading?: boolean;
}

type SortField = "ip" | "type" | "country" | "speed" | "lastChecked";
type SortDirection = "asc" | "desc";

export function ProxyTable({ proxies, onCheck, onDelete, isLoading }: ProxyTableProps) {
  const { toast } = useToast();
  const [sortField, setSortField] = useState<SortField>("lastChecked");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedProxies = [...proxies].sort((a, b) => {
    let aVal: any = a[sortField];
    let bVal: any = b[sortField];
    
    if (sortField === "lastChecked") {
      aVal = a.lastChecked ? new Date(a.lastChecked).getTime() : 0;
      bVal = b.lastChecked ? new Date(b.lastChecked).getTime() : 0;
    }
    
    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Proxy address copied to clipboard",
    });
  };

  const getProxyStatus = (proxy: Proxy): ProxyStatus => {
    if (!proxy.lastChecked) return "unknown";
    return proxy.isWorking ? "active" : "failed";
  };

  const getSuccessRate = (proxy: Proxy): string => {
    if (proxy.checkedCount === 0) return "N/A";
    return `${Math.round((proxy.successCount / proxy.checkedCount) * 100)}%`;
  };

  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>IP:Port</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>Speed</TableHead>
              <TableHead>Anonymity</TableHead>
              <TableHead>Success Rate</TableHead>
              <TableHead>Last Checked</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell colSpan={9}>
                  <div className="h-4 bg-muted animate-pulse rounded" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (proxies.length === 0) {
    return (
      <div className="rounded-md border p-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <RefreshCw className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-1">No Proxies Found</h3>
            <p className="text-sm text-muted-foreground">
              Proxies will appear here once the scraper discovers them.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Status</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 -ml-3"
                onClick={() => handleSort("ip")}
                data-testid="sort-ip"
              >
                IP:Port
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 -ml-3"
                onClick={() => handleSort("type")}
                data-testid="sort-type"
              >
                Type
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 -ml-3"
                onClick={() => handleSort("country")}
                data-testid="sort-country"
              >
                Country
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 -ml-3"
                onClick={() => handleSort("speed")}
                data-testid="sort-speed"
              >
                Speed
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead>Anonymity</TableHead>
            <TableHead>Success Rate</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 -ml-3"
                onClick={() => handleSort("lastChecked")}
                data-testid="sort-last-checked"
              >
                Last Checked
                <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedProxies.map((proxy) => (
            <TableRow key={proxy.id} data-testid={`proxy-row-${proxy.id}`}>
              <TableCell>
                <StatusIndicator status={getProxyStatus(proxy)} />
              </TableCell>
              <TableCell>
                <code className="font-mono text-sm" data-testid={`proxy-address-${proxy.id}`}>
                  {proxy.ip}:{proxy.port}
                </code>
              </TableCell>
              <TableCell>
                <Badge variant="outline" data-testid={`proxy-type-${proxy.id}`}>
                  {proxy.type}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="text-sm">{proxy.country || "Unknown"}</span>
              </TableCell>
              <TableCell>
                <span className="font-mono text-sm" data-testid={`proxy-speed-${proxy.id}`}>
                  {proxy.speed ? `${proxy.speed}ms` : "N/A"}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="text-xs">
                  {proxy.anonymity || "Unknown"}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="text-sm">{getSuccessRate(proxy)}</span>
              </TableCell>
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {proxy.lastChecked
                    ? formatDistanceToNow(new Date(proxy.lastChecked), { addSuffix: true })
                    : "Never"}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => copyToClipboard(`${proxy.ip}:${proxy.port}`)}
                    data-testid={`button-copy-${proxy.id}`}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  {onCheck && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onCheck(proxy.id)}
                      data-testid={`button-check-${proxy.id}`}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => onDelete(proxy.id)}
                      data-testid={`button-delete-${proxy.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
