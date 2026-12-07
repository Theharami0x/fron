import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { InitialData } from "../context/InitialData.jsx";
import { api } from "../services/api.js";

/**
 * Loads GET `key` from the API. If the server already loaded it for this page,
 * it is used instantly (no loading flash, and search engines see it). Re-loads when `key` changes.
 */
export function useData(key) {
  const initial = useContext(InitialData);
  const [state, setState] = useState(() => ({
    data: initial[key] ?? null,
    error: "",
    loading: initial[key] === undefined,
  }));
  const usedInitial = useRef(initial[key] !== undefined);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (usedInitial.current) {
      usedInitial.current = false;
      return undefined;
    }
    let alive = true;
    setState((s) => ({ ...s, error: "", loading: true }));
    api(key)
      .then((data) => alive && setState({ data, error: "", loading: false }))
      .catch((e) => alive && setState((s) => ({ ...s, error: e.message, loading: false })));
    return () => { alive = false; };
  }, [key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

// Hotel details + payment/message settings. One request shared by the whole site.
let configPromise;
export function useConfig() {
  const initial = useContext(InitialData);
  const [config, setConfig] = useState(initial["/config"] || null);

  useEffect(() => {
    if (config) return;
    configPromise ||= api("/config");
    configPromise.then(setConfig).catch(() => { configPromise = null; });
  }, [config]);

  return config || {};
}
