import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { getVersion, loadFromApi, subscribe } from "../services/pokedexRepository";

export function useDataVersion() {
  return useSyncExternalStore(subscribe, getVersion);
}

export default function usePokedexData() {
  const [state, setState] = useState({ status: "loading", error: null, attempt: 0 });

  useEffect(() => {
    let active = true;
    loadFromApi()
      .then(() => active && setState((current) => ({ ...current, status: "ready", error: null })))
      .catch((error) => active && setState((current) => ({ ...current, status: "error", error })));
    return () => {
      active = false;
    };
  }, [state.attempt]);

  const reload = useCallback(() => {
    setState((current) => ({ status: "loading", error: null, attempt: current.attempt + 1 }));
  }, []);

  return { status: state.status, error: state.error, reload };
}
