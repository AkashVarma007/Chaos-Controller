import { useEffect, useState } from "react";
import { fetchBlueSnapshot, type BlueSnapshotLite } from "@/core/blueMetricsClient";

type State =
  | { status: "loading"; data: null; error: null }
  | { status: "error"; data: null; error: Error }
  | { status: "ready"; data: BlueSnapshotLite; error: null };

const POLL_MS = 5000;

export function useBlueSnapshot(): State {
  const [state, setState] = useState<State>({ status: "loading", data: null, error: null });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const snap = await fetchBlueSnapshot();
        if (!cancelled) setState({ status: "ready", data: snap, error: null });
      } catch (err) {
        if (!cancelled) setState({ status: "error", data: null, error: err as Error });
      }
    }

    load();
    const id = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return state;
}
