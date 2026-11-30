import { useCallback, useMemo, useState } from "react";
import {
  countByType,
  defaultDirectionOf,
  filterPokemon,
  sortPokemon,
} from "../services/pokedexQuery";

const EMPTY_SORT = { field: "id", direction: "asc" };

export default function usePokedexQuery(baseList) {
  const [search, setSearch] = useState("");
  const [types, setTypes] = useState([]);
  const [typeMode, setTypeMode] = useState("all");
  const [sort, setSort] = useState(EMPTY_SORT);

  const filtered = useMemo(
    () => filterPokemon(baseList, { search, types, typeMode }),
    [baseList, search, types, typeMode],
  );

  const results = useMemo(() => sortPokemon(filtered, sort), [filtered, sort]);

  const typeCounts = useMemo(() => countByType(baseList), [baseList]);

  const toggleType = useCallback((name) => {
    setTypes((current) =>
      current.includes(name) ? current.filter((t) => t !== name) : [...current, name],
    );
  }, []);

  const clearTypes = useCallback(() => setTypes([]), []);

  const sortBy = useCallback((field) => {
    setSort((current) =>
      current.field === field
        ? { field, direction: current.direction === "asc" ? "desc" : "asc" }
        : { field, direction: defaultDirectionOf(field) },
    );
  }, []);

  const toggleDirection = useCallback(() => {
    setSort((current) => ({
      ...current,
      direction: current.direction === "asc" ? "desc" : "asc",
    }));
  }, []);

  const reset = useCallback(() => {
    setSearch("");
    setTypes([]);
    setTypeMode("all");
    setSort(EMPTY_SORT);
  }, []);

  const clearFilters = useCallback(() => {
    setSearch("");
    setTypes([]);
  }, []);

  return {
    search,
    setSearch,
    types,
    setTypes,
    toggleType,
    clearTypes,
    typeMode,
    setTypeMode,
    typeCounts,
    sort,
    sortBy,
    toggleDirection,
    results,
    reset,
    clearFilters,
    isFiltering: search.trim() !== "" || types.length > 0,
  };
}
