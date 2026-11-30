export const APP = Object.freeze({
  name: "Pokédex Atlas",
  tagline: "Arquivo interativo dos 151 Pokémon de Kanto",
  version: "2.0.0",
  author: "Gustavo Albuquerque",
  course: "Desenvolvimento e Integração de Aplicações Web, PUC Minas",
  activity: "Atividade 04 · Pokédex com Spring Boot + MongoDB",
  professor: "João Paulo Aramuni",
});

export const STAT_MAX = 255;

export const PAGE_SIZE = 36;

export const SEARCH_HISTORY_SIZE = 6;

const SPRITES_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export const spriteUrl = (id) => `${SPRITES_BASE}/${id}.png`;
export const artworkUrl = (id) => `${SPRITES_BASE}/other/official-artwork/${id}.png`;

const TRAINER_SPRITES_BASE = "https://play.pokemonshowdown.com/sprites/trainers";

const TRAINER_SPRITES = {
  ash: ["ash", "ash-gen4", "red"],
  brock: ["brock", "brock-gen3"],
  misty: ["misty", "misty-gen3"],
  "lt. surge": ["ltsurge", "ltsurge-gen3"],
  erika: ["erika", "erika-gen3"],
  koga: ["koga", "koga-gen3"],
  sabrina: ["sabrina", "sabrina-gen3"],
  blaine: ["blaine", "blaine-gen3"],
  giovanni: ["giovanni", "giovanni-gen3"],
  gary: ["blue", "blue-gen3"],
  "team rocket": ["teamrocket", "rocketgrunt"],
  lance: ["lance", "lance-gen3"],
};

export function trainerSpriteUrls(name) {
  const key = String(name).trim().toLowerCase();
  const files = TRAINER_SPRITES[key] ?? [key.replace(/[^a-z0-9]/g, "")];
  return files.filter(Boolean).map((file) => `${TRAINER_SPRITES_BASE}/${file}.png`);
}

export const STORAGE_KEYS = Object.freeze({
  theme: "atlas:theme",
  favorites: "atlas:favorites",
  searchHistory: "atlas:search-history",
  compare: "atlas:compare",
  density: "atlas:density",
});

export const CREDITS = Object.freeze([
  {
    label: "Script_Pokedex.sql",
    detail: "Fonte de dados da atividade (Pokémon, atributos, tipos, treinadores e relações), convertida para documentos do MongoDB.",
    href: "https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/ATIVIDADES/ATIVIDADE%2004%20-%20SQL%20vs%20NoSQL/Script_Pokedex.sql",
  },
  {
    label: "PokéAPI, sprites",
    detail: "Artes oficiais e sprites dos Pokémon, carregados por URL montada a partir do ID.",
    href: "https://pokeapi.co/",
  },
  {
    label: "Pokémon Showdown",
    detail: "Sprites dos treinadores. Complemento visual: nenhum dado vem daqui.",
    href: "https://play.pokemonshowdown.com/sprites/trainers/",
  },
  {
    label: "Google Fonts",
    detail: "Tipografia Sora (títulos) e Inter (texto e interface).",
    href: "https://fonts.google.com/",
  },
]);
