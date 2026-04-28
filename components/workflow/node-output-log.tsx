"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NodeStatus } from "@/lib/api";
import { cn } from "@/lib/utils";

interface NodeOutputLogProps {
  nodeId: string;
  nodeLabel: string;
  status: NodeStatus;
  output?: Record<string, unknown> | null;
  error?: string | null;
}

const statusDot: Record<NodeStatus, string> = {
  pending: "bg-gray-300",
  running: "bg-blue-400 animate-pulse",
  success: "bg-green-500",
  error: "bg-red-500",
  skipped: "bg-gray-200",
};

export function NodeOutputLog({ nodeId, nodeLabel, status, output, error }: NodeOutputLogProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasContent = !!(output || error);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <Button
        variant="ghost"
        onClick={() => hasContent && setIsExpanded(!isExpanded)}
        className={cn(
          "w-full justify-between h-auto py-2 px-3 rounded-none hover:bg-gray-50",
          !hasContent && "cursor-default opacity-70"
        )}
      >
        <div className="flex items-center gap-2">
          <span className={cn("w-2 h-2 rounded-full flex-shrink-0", statusDot[status])} />
          <span className="text-sm font-medium text-gray-700">{nodeLabel}</span>
          <span className="text-xs text-gray-400 font-mono">({nodeId})</span>
        </div>
        {hasContent && (
          <ChevronDown
            className={cn("w-4 h-4 transition-transform", isExpanded && "rotate-180")}
          />
        )}
      </Button>

      {isExpanded && hasContent && (
        <div className="bg-gray-50 px-3 py-2 border-t border-gray-200">
          {error && (
            <p className="text-xs text-red-600 font-mono mb-1">{error}</p>
          )}
          {output && (
            <pre className="text-xs text-gray-600 whitespace-pre-wrap break-words font-mono overflow-x-auto">
              {JSON.stringify(output, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
