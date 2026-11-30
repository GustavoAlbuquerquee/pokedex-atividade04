import { artworkUrl, spriteUrl } from "../config/appConfig";
import { normalize, padId } from "../utils/text";
import { STATS } from "./stats";
import { createPokemonType, TYPELESS } from "./pokemonTypes";

export function createPokemon(raw) {
  const rawTypes = raw.types?.length ? raw.types : [TYPELESS];
  const stats = Object.fromEntries(
    STATS.map(({ key }) => [key, Number(raw.stats?.[key] ?? 0)]),
  );
  const values = Object.values(stats);

  return Object.freeze({
    id: raw.id,
    name: raw.name,
    number: padId(raw.id),
    searchName: normalize(raw.name),
    types: Object.freeze(rawTypes.map(createPokemonType)),
    stats: Object.freeze(stats),
    total: values.reduce((sum, value) => sum + value, 0),
    highest: Math.max(...values),
    lowest: Math.min(...values),
    sprite: spriteUrl(raw.id),
    artwork: raw.imageUrl || artworkUrl(raw.id),
    imageUrl: raw.imageUrl ?? null,
  });
}
