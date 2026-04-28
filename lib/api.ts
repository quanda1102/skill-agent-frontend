const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type NodeStatus = "pending" | "running" | "success" | "error" | "skipped";
export type ExecutionStatus = "pending" | "running" | "success" | "error";

export interface WorkflowNodeDef {
  id: string;
  type: string;
  label: string;
  params: Record<string, unknown>;
  credential_ref: string | null;
}

export interface WorkflowEdgeDef {
  from: string;
  to: string;
  when: string | boolean | null;
}

export interface WorkflowDef {
  workflow_id: string;
  name: string;
  created_at: string;
  trigger: {
    type: string;
    description: string;
    schedule: string | null;
  };
  nodes: WorkflowNodeDef[];
  edges: WorkflowEdgeDef[];
}

export interface NodeState {
  status: NodeStatus;
  output: Record<string, unknown> | null;
  error: string | null;
  started_at: string | null;
  finished_at: string | null;
}

export interface ExecutionState {
  execution_id: string;
  workflow_id: string;
  status: ExecutionStatus;
  nodes: Record<string, NodeState>;
  workflow: WorkflowDef;
  error: string | null;
  started_at: string;
  finished_at: string | null;
}

export interface ChatResponse {
  assistant_reply: string;
  execution_id: string | null;
  workflow: WorkflowDef | null;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => res.statusText);
    throw new Error(body || res.statusText);
  }
  return res.json() as Promise<T>;
}

export const api = {
  chat: (message: string) =>
    apiFetch<ChatResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),

  getExecution: (id: string) =>
    apiFetch<ExecutionState>(`/api/execution/${id}`),

  runWorkflow: () =>
    apiFetch<{ execution_id: string; status: string; message: string }>(
      "/api/workflow/run",
      { method: "POST" }
    ),

  saveWorkflow: (name?: string) =>
    apiFetch<{ message: string; filename: string }>("/api/workflow/save", {
      method: "POST",
      body: JSON.stringify({ name: name ?? null }),
    }),

  listWorkflows: () => apiFetch<string[]>("/api/workflow/list"),

  loadWorkflow: (filename: string) =>
    apiFetch<WorkflowDef>("/api/workflow/load", {
      method: "POST",
      body: JSON.stringify({ filename }),
    }),

  clearSession: () =>
    apiFetch<{ status: string }>("/api/session", { method: "DELETE" }),

  getRegistry: () => apiFetch<Record<string, unknown>>("/api/registry"),
};
