import { useEffect, useRef, useCallback } from "react";
import { api, ExecutionState } from "@/lib/api";

export function useExecutionPoller(
  executionId: string | null,
  onUpdate: (state: ExecutionState) => void,
  enabled: boolean = true
) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!enabled || !executionId) {
      stop();
      return;
    }

    const poll = async () => {
      try {
        const state = await api.getExecution(executionId);
        onUpdateRef.current(state);
        if (state.status === "success" || state.status === "error") {
          stop();
        }
      } catch {
        // ignore transient 404s while execution initialises
      }
    };

    poll();
    intervalRef.current = setInterval(poll, 500);

    return stop;
  }, [executionId, enabled, stop]);

  return { stop };
}
