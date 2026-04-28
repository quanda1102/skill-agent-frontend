"use client";

import { useState, useCallback } from "react";
import { ChatMessage, WELCOME_MESSAGE } from "@/lib/workflow-data";
import { api, WorkflowDef, ExecutionState, NodeState } from "@/lib/api";
import { useExecutionPoller } from "@/hooks/use-execution-poller";
import { ChatPanel } from "@/components/chat/chat-panel";
import { WorkflowGraph } from "./workflow-graph";
import { WorkflowHeader } from "./workflow-header";
import { ResultNotification, NotificationItem } from "./result-notification";
import { NodeOutputLog } from "./node-output-log";
import { ControlButtons } from "./control-buttons";

function extractNotifications(execution: ExecutionState | null): NotificationItem[] {
  if (!execution) return [];
  const items: NotificationItem[] = [];
  for (const nodeState of Object.values(execution.nodes)) {
    const out = nodeState.output;
    if (!out) continue;
    if (out.notified || out.notification_id) items.push(out as NotificationItem);
    else if (out.sent || out.alert_id) items.push(out as NotificationItem);
  }
  return items;
}

function nodeStateList(workflow: WorkflowDef | null, execution: ExecutionState | null) {
  if (!workflow) return [];
  return workflow.nodes
    .map((n) => ({ ...n, state: execution?.nodes[n.id] ?? null }))
    .filter((n) => n.state?.output || n.state?.error);
}

export function WorkflowContainer() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [workflow, setWorkflow] = useState<WorkflowDef | null>(null);
  const [execution, setExecution] = useState<ExecutionState | null>(null);
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [pollingEnabled, setPollingEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleExecutionUpdate = useCallback((state: ExecutionState) => {
    setExecution(state);
    if (state.status === "success" || state.status === "error") {
      setPollingEnabled(false);
    }
  }, []);

  useExecutionPoller(executionId, handleExecutionUpdate, pollingEnabled);

  const startPolling = (id: string) => {
    setExecutionId(id);
    setExecution(null);
    setPollingEnabled(true);
  };

  const handleSendMessage = async (content: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await api.chat(content);

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: response.assistant_reply,
        timestamp: Date.now() + 100,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (response.workflow) setWorkflow(response.workflow);

      if (response.execution_id) {
        startPolling(response.execution_id);
      }
    } catch (e) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content: `Lỗi kết nối backend: ${e instanceof Error ? e.message : String(e)}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRun = async () => {
    try {
      const result = await api.runWorkflow();
      startPolling(result.execution_id);
    } catch (e) {
      const errorMsg: ChatMessage = {
        id: `err-run-${Date.now()}`,
        role: "assistant",
        content: `Không thể chạy workflow: ${e instanceof Error ? e.message : String(e)}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    }
  };

  const handleReset = async () => {
    try {
      await api.clearSession();
    } catch {
      // ignore
    }
    setWorkflow(null);
    setExecution(null);
    setExecutionId(null);
    setPollingEnabled(false);
    setMessages([WELCOME_MESSAGE]);
  };

  const isRunning = pollingEnabled || execution?.status === "running";
  const notifications = extractNotifications(execution);
  const nodesWithOutput = nodeStateList(workflow, execution);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Top bar */}
      <div className="px-4 py-3 bg-white border-b border-gray-200 flex items-center justify-between gap-4">
        <WorkflowHeader workflow={workflow} status={execution?.status} />
        <ControlButtons
          isRunning={isRunning}
          onPlay={handleRun}
          onPause={() => setPollingEnabled(false)}
          onReset={handleReset}
        />
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat panel */}
        <div className="w-2/5 flex flex-col border-r border-gray-200">
          <ChatPanel
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
          />
        </div>

        {/* Right panel */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Workflow graph */}
          <div className="flex-1 overflow-hidden">
            <WorkflowGraph workflow={workflow} execution={execution} />
          </div>

          {/* Notifications + node logs */}
          <div className="h-64 bg-white border-t border-gray-200 overflow-y-auto">
            <div className="p-4 space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Thông báo
                </h3>
                <ResultNotification items={notifications} />
              </div>

              {nodesWithOutput.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Node Logs
                  </h3>
                  <div className="space-y-1.5">
                    {nodesWithOutput.map((node) => (
                      <NodeOutputLog
                        key={node.id}
                        nodeId={node.id}
                        nodeLabel={node.label}
                        status={(node.state as NodeState).status}
                        output={(node.state as NodeState).output}
                        error={(node.state as NodeState).error}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
