import { useCallback, useEffect, useState } from "react";

function parse(hash) {
  const clean = hash.replace(/^#\/?/, "").split("?")[0];
  const segments = clean.split("/").filter(Boolean).map(decodeURIComponent);
  return {
    view: segments[0] ?? "pokedex",
    param: segments[1] ?? null,
    segments,
  };
}

export default function useHashRoute() {
  const [route, setRoute] = useState(() => parse(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const navigate = useCallback((path) => {
    const next = `#/${String(path).replace(/^#?\/?/, "")}`;
    if (window.location.hash !== next) window.location.hash = next;
  }, []);

  const replace = useCallback((path) => {
    const next = `#/${String(path).replace(/^#?\/?/, "")}`;
    if (window.location.hash === next) return;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${next}`);
    setRoute(parse(next));
  }, []);

  return { route, navigate, replace };
}
