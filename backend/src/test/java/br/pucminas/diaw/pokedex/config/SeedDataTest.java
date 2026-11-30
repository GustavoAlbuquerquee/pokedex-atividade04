package br.pucminas.diaw.pokedex.config;

import br.pucminas.diaw.pokedex.model.Pokemon;
import br.pucminas.diaw.pokedex.model.PokemonType;
import br.pucminas.diaw.pokedex.model.Trainer;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class SeedDataTest {

    private final ObjectMapper mapper = new ObjectMapper();

    private <T> List<T> read(String path, TypeReference<List<T>> type) throws IOException {
        try (InputStream input = new ClassPathResource(path).getInputStream()) {
            return mapper.readValue(input, type);
        }
    }

    @Test
    void dadosConvertidosDoScriptTemAsQuantidadesEsperadas() throws IOException {
        List<Pokemon> pokemons = read("data/pokemons.json", new TypeReference<>() { });
        List<PokemonType> types = read("data/types.json", new TypeReference<>() { });
        List<Trainer> trainers = read("data/trainers.json", new TypeReference<>() { });

        assertThat(pokemons).hasSize(151);
        assertThat(types).hasSize(18);
        assertThat(trainers).hasSize(12);
    }

    @Test
    void relacoesDoScriptForamIncorporadasAosDocumentos() throws IOException {
        List<Pokemon> pokemons = read("data/pokemons.json", new TypeReference<>() { });
        List<PokemonType> types = read("data/types.json", new TypeReference<>() { });
        List<Trainer> trainers = read("data/trainers.json", new TypeReference<>() { });

        Pokemon pikachu = pokemons.stream().filter(p -> p.getId() == 25).findFirst().orElseThrow();
        assertThat(pikachu.getName()).isEqualTo("Pikachu");
        assertThat(pikachu.getTypes()).containsExactly("Electric");
        assertThat(pikachu.getSpeed()).isEqualTo(90);

        Set<String> typeNames = types.stream().map(PokemonType::getName).collect(Collectors.toSet());
        assertThat(pokemons).allSatisfy(p -> assertThat(typeNames).containsAll(p.getTypes()));

        Set<Integer> pokemonIds = pokemons.stream().map(Pokemon::getId).collect(Collectors.toSet());
        Trainer ash = trainers.get(0);
        assertThat(ash.getName()).isEqualTo("Ash");
        assertThat(ash.getPokemonIds()).containsExactly(25, 3, 6, 9, 131, 143);
        assertThat(trainers).allSatisfy(t -> assertThat(pokemonIds).containsAll(t.getPokemonIds()));
    }
}
