package br.pucminas.diaw.pokedex.config;

import br.pucminas.diaw.pokedex.model.Pokemon;
import br.pucminas.diaw.pokedex.model.PokemonType;
import br.pucminas.diaw.pokedex.model.Trainer;
import br.pucminas.diaw.pokedex.repository.PokemonRepository;
import br.pucminas.diaw.pokedex.repository.PokemonTypeRepository;
import br.pucminas.diaw.pokedex.repository.TrainerRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final PokemonRepository pokemonRepository;
    private final PokemonTypeRepository typeRepository;
    private final TrainerRepository trainerRepository;
    private final ObjectMapper objectMapper;

    public DataSeeder(PokemonRepository pokemonRepository, PokemonTypeRepository typeRepository,
                      TrainerRepository trainerRepository, ObjectMapper objectMapper) {
        this.pokemonRepository = pokemonRepository;
        this.typeRepository = typeRepository;
        this.trainerRepository = trainerRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public void run(String... args) throws IOException {
        seed("types", "data/types.json", typeRepository, new TypeReference<List<PokemonType>>() { });
        seed("pokemons", "data/pokemons.json", pokemonRepository, new TypeReference<List<Pokemon>>() { });
        seed("trainers", "data/trainers.json", trainerRepository, new TypeReference<List<Trainer>>() { });
    }

    private <T> void seed(String collection, String path, MongoRepository<T, Integer> repository,
                          TypeReference<List<T>> type) throws IOException {
        long existing = repository.count();
        if (existing > 0) {
            log.info("Colecao {} ja possui {} documentos, carga ignorada", collection, existing);
            return;
        }
        try (InputStream input = new ClassPathResource(path).getInputStream()) {
            List<T> documents = objectMapper.readValue(input, type);
            repository.saveAll(documents);
            log.info("Colecao {} populada com {} documentos de {}", collection, documents.size(), path);
        }
    }
}
