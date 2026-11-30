import { createPokemon } from "../domain/pokemon";
import { createPokemonType, TYPELESS } from "../domain/pokemonTypes";
import { createTrainer } from "../domain/trainer";
import { STAT_KEYS } from "../domain/stats";
import { fetchPokemons, fetchTrainers, fetchTypes } from "./pokedexApi";

function toRawPokemon(doc, typeIdByName) {
  return {
    id: doc.id,
    name: doc.name,
    imageUrl: doc.imageUrl ?? null,
    stats: Object.fromEntries(STAT_KEYS.map((key) => [key, doc[key]])),
    types: (doc.types ?? []).map((name) => ({ id: typeIdByName.get(name) ?? TYPELESS.id, name })),
  };
}

function build({ pokemons = [], types = [], trainers = [] }) {
  const typeIdByName = new Map(types.map((t) => [t.name, t.id]));

  const pokemon = Object.freeze(
    pokemons.map((doc) => createPokemon(toRawPokemon(doc, typeIdByName))).sort((a, b) => a.id - b.id),
  );
  const pokemonById = new Map(pokemon.map((p) => [p.id, p]));

  const trainerList = Object.freeze(
    trainers.map((raw) => createTrainer(raw, (id) => pokemonById.get(id))),
  );

  const used = new Set(pokemon.flatMap((p) => p.types.map((t) => t.name)));
  const catalog = Object.freeze([...types].sort((a, b) => a.id - b.id).map(createPokemonType));
  const usedTypes = Object.freeze(catalog.filter((t) => used.has(t.name)));
  const typeByName = new Map(catalog.map((t) => [t.name, t]));

  const trainersByPokemon = new Map();
  for (const trainer of trainerList) {
    for (const id of new Set(trainer.pokemonIds)) {
      if (!trainersByPokemon.has(id)) trainersByPokemon.set(id, []);
      trainersByPokemon.get(id).push(trainer);
    }
  }

  return {
    pokemon,
    pokemonById,
    trainers: trainerList,
    catalog,
    usedTypes,
    typeByName,
    trainersByPokemon,
    ids: Object.freeze(pokemon.map((p) => p.id)),
  };
}

let state = build({});
let version = 0;
const listeners = new Set();

export function hydrate(data) {
  state = build(data);
  version += 1;
  listeners.forEach((listener) => listener());
}

export async function loadFromApi() {
  const [types, pokemons, trainers] = await Promise.all([fetchTypes(), fetchPokemons(), fetchTrainers()]);
  hydrate({ types, pokemons, trainers });
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getVersion = () => version;

export const allPokemon = () => state.pokemon;
export const allTrainers = () => state.trainers;
export const allTypes = () => state.usedTypes;
export const typeCatalog = () => state.catalog;
export const allPokemonIds = () => state.ids;
export const pokemonCount = () => state.pokemon.length;

export const pokemonById = (id) => state.pokemonById.get(Number(id)) ?? null;
export const typeByName = (name) => state.typeByName.get(name) ?? null;
export const trainersOf = (pokemonId) => state.trainersByPokemon.get(Number(pokemonId)) ?? [];
