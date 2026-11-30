export const STATS = Object.freeze([
  { key: "hp", label: "HP", short: "HP", icon: "heart" },
  { key: "attack", label: "Ataque", short: "ATQ", icon: "sword" },
  { key: "defense", label: "Defesa", short: "DEF", icon: "shield" },
  { key: "specialAttack", label: "Ataque Especial", short: "AT.E", icon: "spark" },
  { key: "specialDefense", label: "Defesa Especial", short: "DF.E", icon: "aegis" },
  { key: "speed", label: "Velocidade", short: "VEL", icon: "bolt" },
]);

export const STAT_BY_KEY = Object.freeze(
  Object.fromEntries(STATS.map((stat) => [stat.key, stat])),
);

export const STAT_KEYS = Object.freeze(STATS.map((stat) => stat.key));
