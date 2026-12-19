import { useEffect, useState } from "react";
import { api } from "../lib/api";

// `fallback` is used if the API call fails, so the site works before the backend exists.
// Remove the fallback argument from callers once the API is live.
export function useFetch(path, fallback = null) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, loading: true, error: null });
    api(path, { signal: controller.signal })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({ data: fallback, loading: false, error });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return state;
}
