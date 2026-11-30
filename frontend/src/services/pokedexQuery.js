import { STATS } from "../domain/stats";
import { normalize } from "../utils/text";

const ID_PATTERN = /^#?\s*0*(\d{1,3})$/;

export function filterPokemon(list, { search = "", types = [], typeMode = "all" } = {}) {
  const text = search.trim();
  const idMatch = text.match(ID_PATTERN);
  const name = normalize(text);
  const hasTypeFilter = types.length > 0;

  return list.filter((pokemon) => {
    if (hasTypeFilter) {
      const names = pokemon.types.map((t) => t.name);
      const matches =
        typeMode === "any"
          ? types.some((t) => names.includes(t))
          : types.every((t) => names.includes(t));
      if (!matches) return false;
    }

    if (!text) return true;
    if (idMatch) return pokemon.id === Number(idMatch[1]);
    return name !== "" && pokemon.searchName.includes(name);
  });
}

export const SORT_FIELDS = Object.freeze([
  { value: "id", label: "Número", defaultDirection: "asc" },
  { value: "name", label: "Nome", defaultDirection: "asc" },
  { value: "total", label: "Total de atributos", defaultDirection: "desc" },
  ...STATS.map((stat) => ({
    value: stat.key,
    label: stat.label,
    defaultDirection: "desc",
  })),
]);

const SORT_FIELD_BY_VALUE = new Map(SORT_FIELDS.map((f) => [f.value, f]));

export const sortFieldLabel = (value) => SORT_FIELD_BY_VALUE.get(value)?.label ?? value;
export const defaultDirectionOf = (value) =>
  SORT_FIELD_BY_VALUE.get(value)?.defaultDirection ?? "asc";

const nameCollator = new Intl.Collator("pt-BR", { sensitivity: "base" });

export function valueOf(pokemon, field) {
  if (field === "id") return pokemon.id;
  if (field === "total") return pokemon.total;
  return pokemon.stats[field] ?? 0;
}

export function sortPokemon(list, { field = "id", direction = "asc" } = {}) {
  const sign = direction === "desc" ? -1 : 1;
  return [...list].sort((a, b) => {
    const diff =
      field === "name"
        ? nameCollator.compare(a.name, b.name)
        : valueOf(a, field) - valueOf(b, field);
    return diff !== 0 ? diff * sign : a.id - b.id;
  });
}

export function countByType(list) {
  const counts = new Map();
  for (const pokemon of list) {
    for (const type of pokemon.types) {
      counts.set(type.name, (counts.get(type.name) ?? 0) + 1);
    }
  }
  return counts;
}
