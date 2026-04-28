import { Handle, Position } from "reactflow";
import { CheckCircle, Clock, AlertCircle, Loader, MinusCircle } from "lucide-react";
import { NodeStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

export interface WorkflowNodeData {
  id: string;
  label: string;
  type: string;
  status: NodeStatus;
  output?: Record<string, unknown> | null;
  error?: string | null;
}

interface WorkflowNodeProps {
  data: WorkflowNodeData;
}

const statusConfig: Record<
  NodeStatus,
  {
    bg: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    spin?: boolean;
  }
> = {
  pending: { bg: "bg-gray-100", border: "border-gray-300", icon: Clock, color: "text-gray-500" },
  running: { bg: "bg-blue-50", border: "border-blue-400", icon: Loader, color: "text-blue-600", spin: true },
  success: { bg: "bg-green-50", border: "border-green-400", icon: CheckCircle, color: "text-green-600" },
  error: { bg: "bg-red-50", border: "border-red-400", icon: AlertCircle, color: "text-red-600" },
  skipped: { bg: "bg-gray-50", border: "border-gray-200", icon: MinusCircle, color: "text-gray-400" },
};

export function WorkflowNode({ data }: WorkflowNodeProps) {
  const cfg = statusConfig[data.status] ?? statusConfig.pending;
  const Icon = cfg.icon;

  const outputSummary =
    data.output && !data.error
      ? Object.entries(data.output)
          .filter(([, v]) => v !== null && v !== undefined)
          .slice(0, 2)
          .map(([k, v]) => `${k}: ${String(v).slice(0, 40)}`)
          .join(" · ")
      : null;

  return (
    <div className={cn("px-4 py-3 rounded-lg border-2 min-w-[180px] max-w-[260px]", cfg.bg, cfg.border)}>
      <Handle type="target" position={Position.Top} />

      <div className="flex items-start gap-2">
        <Icon className={cn("w-4 h-4 mt-0.5 flex-shrink-0", cfg.color, cfg.spin && "animate-spin")} />
        <div className="flex flex-col gap-0.5 min-w-0">
          <p className="text-sm font-medium text-gray-900 leading-snug">{data.label}</p>
          <p className="text-xs text-gray-400 font-mono truncate">{data.type}</p>
          {data.error && (
            <p className="text-xs text-red-600 break-words leading-tight mt-0.5">{data.error}</p>
          )}
          {outputSummary && (
            <p className="text-xs text-gray-600 truncate mt-0.5">{outputSummary}</p>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
