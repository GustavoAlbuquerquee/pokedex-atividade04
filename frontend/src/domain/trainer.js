import { trainerSpriteUrls } from "../config/appConfig";

export const BADGE_SLOTS = 8;

export function createTrainer(raw, findPokemon) {
  const pokemonIds = [...raw.pokemonIds];
  const pokemon = pokemonIds.map(findPokemon).filter(Boolean);
  const initials = String(raw.name)
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return Object.freeze({
    id: raw.id,
    name: raw.name,
    initials,
    badges: Number(raw.badges ?? 0),
    pokemonIds: Object.freeze(pokemonIds),
    pokemon: Object.freeze(pokemon),
    teamSize: pokemon.length,
    sprites: Object.freeze(trainerSpriteUrls(raw.name)),
    teamPower: pokemon.reduce((sum, p) => sum + p.total, 0),
  });
}
