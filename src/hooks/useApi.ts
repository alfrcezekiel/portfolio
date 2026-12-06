import { useEffect, useRef, useState } from "react";
import type { ApiError } from "@/lib/activity-types";

export type ApiState<T> =
  | { status: "idle" | "loading" }
  | { status: "ok"; data: T }
  | { status: "error"; error: ApiError["error"]; message: string };

interface UseApiOptions {
  /** Refetch this often while the tab is visible; refreshes are silent. */
  refreshMs?: number;
}

/**
 * GETs a JSON endpoint once `enabled` turns true. With `refreshMs` it keeps the
 * data fresh: it refetches on that interval while the tab is visible, catches up
 * when the tab comes back, never flashes "loading" again, and keeps the last
 * good data if a refresh fails.
 */
export function useApi<T>(path: string, enabled: boolean, { refreshMs }: UseApiOptions = {}): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({ status: "idle" });
  const hasData = useRef(false);
  const lastFetch = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    let controller: AbortController | null = null;

    const load = (silent: boolean) => {
      controller?.abort();
      const current = new AbortController();
      controller = current;
      lastFetch.current = Date.now();
      if (!silent) setState({ status: "loading" });

      fetch(path, { signal: current.signal, cache: "no-store" })
        .then(async (res) => {
          const body = await res.json().catch(() => null);
          if (res.ok && body) {
            hasData.current = true;
            setState({ status: "ok", data: body as T });
          } else if (!hasData.current) {
            setState({
              status: "error",
              error: (body as ApiError | null)?.error ?? "upstream",
              message: (body as ApiError | null)?.message ?? `Request failed (${res.status}).`,
            });
          }
        })
        .catch((err: unknown) => {
          if (current.signal.aborted || hasData.current) return;
          setState({ status: "error", error: "upstream", message: err instanceof Error ? err.message : "Network error." });
        });
    };

    load(false);
    if (!refreshMs) return () => controller?.abort();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load(true);
    }, refreshMs);
    // Back on the tab after a while: refresh now instead of waiting for the next tick.
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastFetch.current >= refreshMs) load(true);
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      controller?.abort();
    };
  }, [path, enabled, refreshMs]);

  return state;
}
