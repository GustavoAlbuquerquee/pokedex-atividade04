package br.pucminas.diaw.pokedex.repository;

import br.pucminas.diaw.pokedex.model.Trainer;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TrainerRepository extends MongoRepository<Trainer, Integer> {

    List<Trainer> findAllByOrderByIdAsc();

    List<Trainer> findByPokemonIdsContaining(Integer pokemonId);
}
