import { Loader, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { ExecutionStatus, WorkflowDef } from "@/lib/api";
import { cn } from "@/lib/utils";

interface WorkflowHeaderProps {
  workflow: WorkflowDef | null;
  status?: ExecutionStatus | null;
}

const statusConfig: Record<
  ExecutionStatus,
  { icon: React.ComponentType<{ className?: string }>; color: string; label: string; spin?: boolean }
> = {
  pending: { icon: Clock, color: "text-gray-500", label: "Chờ thực thi" },
  running: { icon: Loader, color: "text-blue-600", label: "Đang chạy...", spin: true },
  success: { icon: CheckCircle, color: "text-green-600", label: "Thành công" },
  error: { icon: AlertCircle, color: "text-red-600", label: "Lỗi" },
};

export function WorkflowHeader({ workflow, status }: WorkflowHeaderProps) {
  const cfg = statusConfig[status ?? "pending"] ?? statusConfig.pending;
  const Icon = cfg.icon;

  return (
    <div className="flex items-center gap-2 min-w-0">
      <Icon className={cn("w-5 h-5 flex-shrink-0", cfg.color, cfg.spin && "animate-spin")} />
      <div className="min-w-0">
        <h1 className="text-sm font-semibold text-gray-900 truncate max-w-[320px]">
          {workflow?.name ?? "AI-Native Workflow Engine"}
        </h1>
        <p className="text-xs text-gray-500">{cfg.label}</p>
      </div>
    </div>
  );
}
