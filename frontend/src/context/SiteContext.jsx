import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { DEFAULTS } from "../config/defaults";

const CACHE_KEY = "guardians-site-v1";
const EMPTY = { settings: {}, banners: [], stats: [] };

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  // Start from the last response so the logo and text don't flash on repeat visits.
  const [site, setSite] = useState(readCache);

  useEffect(() => {
    const controller = new AbortController();

    api("/site", { signal: controller.signal })
      .then((data) => {
        setSite(data);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        } catch {
          /* storage may be unavailable (private mode, quota); the site still works */
        }
      })
      .catch(() => {
        /* keep the cached or default values if the API is unreachable */
      });

    return () => controller.abort();
  }, []);

  const value = useMemo(() => {
    // Ignore empty values from the API so the built-in defaults still apply.
    const fromApi = Object.fromEntries(
      Object.entries(site.settings ?? {}).filter(([, v]) => v !== "" && v != null)
    );
    const settings = { ...DEFAULTS, ...fromApi };

    return {
      banners: site.banners ?? [],
      stats: site.stats ?? [],
      get: (key, fallback = "") => settings[key] || fallback,
    };
  }, [site]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside <SiteProvider>");
  return ctx;
}
