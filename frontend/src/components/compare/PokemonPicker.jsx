import { useMemo, useState } from "react";
import { filterPokemon } from "../../services/pokedexQuery";
import { allPokemon } from "../../services/pokedexRepository";
import EmptyState from "../ui/EmptyState";
import Modal from "../ui/Modal";
import SmartImage from "../ui/SmartImage";
import SearchField from "../pokemon/SearchField";
import "./PokemonPicker.css";

export default function PokemonPicker({ open, onClose, onSelect, excludeId, title }) {
  const [search, setSearch] = useState("");

  const options = useMemo(() => {
    const base = allPokemon().filter((pokemon) => pokemon.id !== excludeId);
    return filterPokemon(base, { search });
  }, [search, excludeId]);

  function choose(id) {
    onSelect(id);
    setSearch("");
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} size="md" labelledBy="picker-title">
      <div className="picker">
        <h2 className="picker__title" id="picker-title">
          {title}
        </h2>

        <SearchField value={search} onChange={setSearch} placeholder="Nome ou número..." />

        {options.length === 0 ? (
          <EmptyState
            icon="search"
            title="Nenhum Pokémon encontrado"
            description="Verifique a grafia ou pesquise pelo número do Pokémon."
            actions={[{ label: "Limpar pesquisa", onClick: () => setSearch(""), primary: true }]}
          />
        ) : (
          <ul className="picker__list">
            {options.map((pokemon) => (
              <li key={pokemon.id}>
                <button
                  type="button"
                  className="picker__item"
                  style={{ "--type-rgb": pokemon.types[0].rgb }}
                  onClick={() => choose(pokemon.id)}
                >
                  <SmartImage
                    sources={[pokemon.sprite]}
                    alt=""
                    width={44}
                    height={44}
                    pixelated
                  />
                  <span className="picker__item-name">{pokemon.name}</span>
                  <span className="picker__item-id numeric">#{pokemon.number}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
