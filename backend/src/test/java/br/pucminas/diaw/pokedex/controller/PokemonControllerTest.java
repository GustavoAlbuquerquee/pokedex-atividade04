package br.pucminas.diaw.pokedex.controller;

import br.pucminas.diaw.pokedex.exception.ResourceNotFoundException;
import br.pucminas.diaw.pokedex.model.Pokemon;
import br.pucminas.diaw.pokedex.service.PokemonService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PokemonController.class)
class PokemonControllerTest {

    private static final String VALID_BODY = """
            {"id": 25, "name": "Pikachu", "hp": 35, "attack": 55, "defense": 40,
             "specialAttack": 50, "specialDefense": 50, "speed": 90, "types": ["Electric"]}
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PokemonService pokemonService;

    private Pokemon pikachu() {
        return new Pokemon(25, "Pikachu", 35, 55, 40, 50, 50, 90, List.of("Electric"));
    }

    @Test
    void listaPokemons() throws Exception {
        when(pokemonService.findAll(null, null)).thenReturn(List.of(pikachu()));

        mockMvc.perform(get("/api/pokemons"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Pikachu"))
                .andExpect(jsonPath("$[0].types[0]").value("Electric"));
    }

    @Test
    void buscaInexistenteRetorna404() throws Exception {
        when(pokemonService.findById(999)).thenThrow(new ResourceNotFoundException("Pokémon 999 não encontrado"));

        mockMvc.perform(get("/api/pokemons/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void cadastroRetorna201ComLocation() throws Exception {
        when(pokemonService.create(any(Pokemon.class))).thenReturn(pikachu());

        mockMvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "http://localhost/api/pokemons/25"))
                .andExpect(jsonPath("$.id").value(25));
    }

    @Test
    void cadastroInvalidoRetorna400ComCampos() throws Exception {
        mockMvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"\", \"hp\": 0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.name").exists())
                .andExpect(jsonPath("$.fields.hp").exists())
                .andExpect(jsonPath("$.fields.speed").exists());
    }

    @Test
    void atualizacaoRetorna200() throws Exception {
        when(pokemonService.update(eq(25), any(Pokemon.class))).thenReturn(pikachu());

        mockMvc.perform(put("/api/pokemons/25").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Pikachu"));
    }

    @Test
    void exclusaoRetorna204() throws Exception {
        mockMvc.perform(delete("/api/pokemons/25"))
                .andExpect(status().isNoContent());
    }

    @Test
    void exclusaoInexistenteRetorna404() throws Exception {
        doThrow(new ResourceNotFoundException("Pokémon 999 não encontrado")).when(pokemonService).delete(999);

        mockMvc.perform(delete("/api/pokemons/999"))
                .andExpect(status().isNotFound());
    }
}
