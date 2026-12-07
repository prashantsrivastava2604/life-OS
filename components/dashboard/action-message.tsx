import type { ActionState } from "@/lib/types";

export function ActionMessage({ state }: { state: ActionState }) {
  if (!state.error && !state.success) return null;
  return <p className={`action-message ${state.error ? "is-error" : "is-success"}`} role="status">{state.error ?? state.success}</p>;
}
