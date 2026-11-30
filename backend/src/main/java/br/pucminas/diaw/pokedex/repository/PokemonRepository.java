package br.pucminas.diaw.pokedex.repository;

import br.pucminas.diaw.pokedex.model.Pokemon;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PokemonRepository extends MongoRepository<Pokemon, Integer> {

    List<Pokemon> findAllByOrderByIdAsc();

    List<Pokemon> findByNameContainingIgnoreCaseOrderByIdAsc(String name);

    List<Pokemon> findByTypesOrderByIdAsc(String type);

    List<Pokemon> findByTypesAndNameContainingIgnoreCaseOrderByIdAsc(String type, String name);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Integer id);

    Optional<Pokemon> findTopByOrderByIdDesc();
}
