package br.pucminas.diaw.pokedex;

import br.pucminas.diaw.pokedex.repository.PokemonRepository;
import br.pucminas.diaw.pokedex.repository.PokemonTypeRepository;
import br.pucminas.diaw.pokedex.repository.TrainerRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@EnabledIfEnvironmentVariable(named = "MONGODB_TEST_URI", matches = ".+")
class PokedexIntegrationTest {

    @DynamicPropertySource
    static void mongoProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", () -> System.getenv("MONGODB_TEST_URI"));
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PokemonRepository pokemonRepository;

    @Autowired
    private PokemonTypeRepository typeRepository;

    @Autowired
    private TrainerRepository trainerRepository;

    @Test
    void cicloCompletoContraOMongo() throws Exception {
        assertThat(pokemonRepository.count()).isEqualTo(151);
        assertThat(typeRepository.count()).isEqualTo(18);
        assertThat(trainerRepository.count()).isEqualTo(12);

        mockMvc.perform(get("/api/pokemons").param("type", "fire"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(12)));

        mockMvc.perform(get("/api/pokemons").param("name", "char"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)));

        String body = """
                {"id": 900, "name": "Testemon", "hp": 50, "attack": 50, "defense": 50,
                 "specialAttack": 50, "specialDefense": 50, "speed": 50, "types": ["water"]}
                """;
        mockMvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.types[0]").value("Water"));

        mockMvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict());

        mockMvc.perform(put("/api/pokemons/900").contentType(MediaType.APPLICATION_JSON)
                        .content(body.replace("\"hp\": 50", "\"hp\": 99")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hp").value(99));

        mockMvc.perform(delete("/api/pokemons/900")).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/pokemons/900")).andExpect(status().isNotFound());

        mockMvc.perform(get("/api/trainers/1/pokemons"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(6)))
                .andExpect(jsonPath("$[0].name").value("Pikachu"));
    }
}
