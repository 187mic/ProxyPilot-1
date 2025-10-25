import { cn } from "@/lib/utils";

export type ProxyStatus = "active" | "checking" | "failed" | "unknown";

interface StatusIndicatorProps {
  status: ProxyStatus;
  showLabel?: boolean;
  className?: string;
}

export function StatusIndicator({ status, showLabel = true, className }: StatusIndicatorProps) {
  const statusConfig = {
    active: {
      label: "Active",
      dotClass: "bg-green-500",
      textClass: "text-green-700 dark:text-green-400",
    },
    checking: {
      label: "Checking",
      dotClass: "bg-yellow-500 animate-pulse",
      textClass: "text-yellow-700 dark:text-yellow-400",
    },
    failed: {
      label: "Failed",
      dotClass: "bg-red-500",
      textClass: "text-red-700 dark:text-red-400",
    },
    unknown: {
      label: "Unknown",
      dotClass: "bg-muted-foreground",
      textClass: "text-muted-foreground",
    },
  };

  const config = statusConfig[status];

  return (
    <div className={cn("inline-flex items-center gap-2", className)} data-testid={`status-${status}`}>
      <div className={cn("w-2 h-2 rounded-full", config.dotClass)} />
      {showLabel && (
        <span className={cn("text-xs font-medium", config.textClass)}>
          {config.label}
        </span>
      )}
    </div>
  );
}
