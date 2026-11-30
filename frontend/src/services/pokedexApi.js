export const API_URL = String(import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, fields = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

async function request(path, { method = "GET", body } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(`Não foi possível conectar à API em ${API_URL}. Verifique se o backend está rodando.`);
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      data?.message ?? `A API respondeu com erro ${response.status}.`,
      response.status,
      data?.fields ?? {},
    );
  }
  return data;
}

export function fetchPokemons({ type, name } = {}) {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (name) params.set("name", name);
  const query = params.toString();
  return request(`/api/pokemons${query ? `?${query}` : ""}`);
}

export const fetchPokemon = (id) => request(`/api/pokemons/${id}`);

export const fetchNextPokemonId = () => request("/api/pokemons/next-id").then((data) => data.id);

export const createPokemon = (pokemon) => request("/api/pokemons", { method: "POST", body: pokemon });

export const updatePokemon = (id, pokemon) =>
  request(`/api/pokemons/${id}`, { method: "PUT", body: pokemon });

export const deletePokemon = (id) => request(`/api/pokemons/${id}`, { method: "DELETE" });

export const fetchTypes = () => request("/api/types");

export const fetchTrainers = () => request("/api/trainers");

export const fetchTrainerTeam = (id) => request(`/api/trainers/${id}/pokemons`);
