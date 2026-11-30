package br.pucminas.diaw.pokedex.repository;

import br.pucminas.diaw.pokedex.model.PokemonType;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PokemonTypeRepository extends MongoRepository<PokemonType, Integer> {

    List<PokemonType> findAllByOrderByIdAsc();

    Optional<PokemonType> findByNameIgnoreCase(String name);
}
