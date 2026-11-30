package br.pucminas.diaw.pokedex.service;

import br.pucminas.diaw.pokedex.exception.ConflictException;
import br.pucminas.diaw.pokedex.exception.ResourceNotFoundException;
import br.pucminas.diaw.pokedex.model.Pokemon;
import br.pucminas.diaw.pokedex.repository.PokemonRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PokemonService {

    private final PokemonRepository pokemonRepository;
    private final PokemonTypeService typeService;
    private final TrainerService trainerService;

    public PokemonService(PokemonRepository pokemonRepository, PokemonTypeService typeService,
                          TrainerService trainerService) {
        this.pokemonRepository = pokemonRepository;
        this.typeService = typeService;
        this.trainerService = trainerService;
    }

    public List<Pokemon> findAll(String type, String name) {
        boolean hasType = type != null && !type.isBlank();
        boolean hasName = name != null && !name.isBlank();

        if (!hasType && !hasName) {
            return pokemonRepository.findAllByOrderByIdAsc();
        }
        if (!hasType) {
            return pokemonRepository.findByNameContainingIgnoreCaseOrderByIdAsc(name.trim());
        }

        Optional<String> canonicalType = typeService.resolveName(type);
        if (canonicalType.isEmpty()) {
            return List.of();
        }
        if (!hasName) {
            return pokemonRepository.findByTypesOrderByIdAsc(canonicalType.get());
        }
        return pokemonRepository.findByTypesAndNameContainingIgnoreCaseOrderByIdAsc(canonicalType.get(), name.trim());
    }

    public Pokemon findById(Integer id) {
        return pokemonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pokémon " + id + " não encontrado"));
    }

    public int nextId() {
        return pokemonRepository.findTopByOrderByIdDesc()
                .map(pokemon -> pokemon.getId() + 1)
                .orElse(1);
    }

    public Pokemon create(Pokemon pokemon) {
        if (pokemon.getId() == null) {
            pokemon.setId(nextId());
        } else if (pokemonRepository.existsById(pokemon.getId())) {
            throw new ConflictException("Já existe um Pokémon com o ID " + pokemon.getId());
        }
        prepare(pokemon);
        if (pokemonRepository.existsByNameIgnoreCase(pokemon.getName())) {
            throw new ConflictException("Já existe um Pokémon chamado " + pokemon.getName());
        }
        return pokemonRepository.save(pokemon);
    }

    public Pokemon update(Integer id, Pokemon data) {
        Pokemon pokemon = findById(id);
        prepare(data);
        if (pokemonRepository.existsByNameIgnoreCaseAndIdNot(data.getName(), id)) {
            throw new ConflictException("Já existe um Pokémon chamado " + data.getName());
        }
        pokemon.setName(data.getName());
        pokemon.setHp(data.getHp());
        pokemon.setAttack(data.getAttack());
        pokemon.setDefense(data.getDefense());
        pokemon.setSpecialAttack(data.getSpecialAttack());
        pokemon.setSpecialDefense(data.getSpecialDefense());
        pokemon.setSpeed(data.getSpeed());
        pokemon.setTypes(data.getTypes());
        pokemon.setImageUrl(data.getImageUrl());
        return pokemonRepository.save(pokemon);
    }

    public void delete(Integer id) {
        Pokemon pokemon = findById(id);
        pokemonRepository.delete(pokemon);
        trainerService.removePokemonFromTeams(id);
    }

    private void prepare(Pokemon pokemon) {
        pokemon.setName(pokemon.getName().trim());
        pokemon.setTypes(typeService.normalize(pokemon.getTypes()));
        if (pokemon.getImageUrl() != null && pokemon.getImageUrl().isBlank()) {
            pokemon.setImageUrl(null);
        }
    }
}
