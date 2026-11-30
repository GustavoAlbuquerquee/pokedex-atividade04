package br.pucminas.diaw.pokedex.service;

import br.pucminas.diaw.pokedex.exception.ResourceNotFoundException;
import br.pucminas.diaw.pokedex.model.Pokemon;
import br.pucminas.diaw.pokedex.model.Trainer;
import br.pucminas.diaw.pokedex.repository.PokemonRepository;
import br.pucminas.diaw.pokedex.repository.TrainerRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TrainerService {

    private final TrainerRepository trainerRepository;
    private final PokemonRepository pokemonRepository;

    public TrainerService(TrainerRepository trainerRepository, PokemonRepository pokemonRepository) {
        this.trainerRepository = trainerRepository;
        this.pokemonRepository = pokemonRepository;
    }

    public List<Trainer> findAll() {
        return trainerRepository.findAllByOrderByIdAsc();
    }

    public Trainer findById(Integer id) {
        return trainerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Treinador " + id + " não encontrado"));
    }

    public List<Pokemon> findTeam(Integer trainerId) {
        Trainer trainer = findById(trainerId);
        Map<Integer, Pokemon> byId = pokemonRepository.findAllById(trainer.getPokemonIds()).stream()
                .collect(Collectors.toMap(Pokemon::getId, Function.identity(), (a, b) -> a));
        return trainer.getPokemonIds().stream()
                .map(byId::get)
                .filter(Objects::nonNull)
                .toList();
    }

    public void removePokemonFromTeams(Integer pokemonId) {
        List<Trainer> trainers = trainerRepository.findByPokemonIdsContaining(pokemonId);
        for (Trainer trainer : trainers) {
            trainer.getPokemonIds().removeIf(pokemonId::equals);
        }
        trainerRepository.saveAll(trainers);
    }
}
