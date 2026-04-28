"use client";

import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from "reactflow";
import "reactflow/dist/style.css";
import { WorkflowNode, WorkflowNodeData } from "./workflow-node";
import { WorkflowDef, ExecutionState, NodeStatus } from "@/lib/api";
import { useEffect } from "react";

const nodeTypes = { workflowNode: WorkflowNode };

interface WorkflowGraphProps {
  workflow: WorkflowDef | null;
  execution?: ExecutionState | null;
}

function toReactFlowNodes(workflow: WorkflowDef, execution?: ExecutionState | null): Node[] {
  return workflow.nodes.map((node, index) => {
    const execNode = execution?.nodes[node.id];
    const data: WorkflowNodeData = {
      id: node.id,
      label: node.label,
      type: node.type,
      status: (execNode?.status ?? "pending") as NodeStatus,
      output: execNode?.output ?? null,
      error: execNode?.error ?? null,
    };
    return {
      id: node.id,
      data,
      position: { x: 250, y: index * 130 },
      type: "workflowNode",
    };
  });
}

function toReactFlowEdges(workflow: WorkflowDef): Edge[] {
  return workflow.edges.map((edge) => ({
    id: `${edge.from}-${edge.to}`,
    source: edge.from,
    target: edge.to,
    label: edge.when != null ? String(edge.when) : undefined,
    style: { stroke: "#94a3b8" },
  }));
}

export function WorkflowGraph({ workflow, execution }: WorkflowGraphProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (!workflow) {
      setNodes([]);
      setEdges([]);
      return;
    }
    setNodes(toReactFlowNodes(workflow, execution));
    setEdges(toReactFlowEdges(workflow));
  }, [workflow, execution, setNodes, setEdges]);

  if (!workflow) {
    return (
      <div className="w-full h-full bg-gray-50 flex items-center justify-center">
        <p className="text-sm text-gray-400 text-center px-8">
          Chưa có workflow. Hãy mô tả cảnh báo trong chat để tạo workflow.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gray-50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        <Background color="#e2e8f0" />
        <Controls />
      </ReactFlow>
    </div>
  );
}
