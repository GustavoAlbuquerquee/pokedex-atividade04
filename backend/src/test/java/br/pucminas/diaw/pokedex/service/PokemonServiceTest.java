package br.pucminas.diaw.pokedex.service;

import br.pucminas.diaw.pokedex.exception.BusinessException;
import br.pucminas.diaw.pokedex.exception.ConflictException;
import br.pucminas.diaw.pokedex.exception.ResourceNotFoundException;
import br.pucminas.diaw.pokedex.model.Pokemon;
import br.pucminas.diaw.pokedex.model.PokemonType;
import br.pucminas.diaw.pokedex.repository.PokemonRepository;
import br.pucminas.diaw.pokedex.repository.PokemonTypeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class PokemonServiceTest {

    @Mock
    private PokemonRepository pokemonRepository;

    @Mock
    private PokemonTypeRepository typeRepository;

    @Mock
    private TrainerService trainerService;

    private PokemonService service;

    @BeforeEach
    void setUp() {
        service = new PokemonService(pokemonRepository, new PokemonTypeService(typeRepository), trainerService);
        when(typeRepository.findByNameIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(typeRepository.findByNameIgnoreCase("electric")).thenReturn(Optional.of(new PokemonType(5, "Electric")));
        when(typeRepository.findByNameIgnoreCase("Electric")).thenReturn(Optional.of(new PokemonType(5, "Electric")));
        when(pokemonRepository.save(any(Pokemon.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    private Pokemon pikachu(Integer id) {
        return new Pokemon(id, "Pikachu", 35, 55, 40, 50, 50, 90, List.of("electric"));
    }

    @Test
    void criaComProximoIdQuandoIdNaoInformado() {
        when(pokemonRepository.findTopByOrderByIdDesc()).thenReturn(Optional.of(pikachu(151)));

        Pokemon created = service.create(pikachu(null));

        assertThat(created.getId()).isEqualTo(152);
        assertThat(created.getTypes()).containsExactly("Electric");
    }

    @Test
    void recusaIdDuplicado() {
        when(pokemonRepository.existsById(25)).thenReturn(true);

        assertThatThrownBy(() -> service.create(pikachu(25))).isInstanceOf(ConflictException.class);
        verify(pokemonRepository, never()).save(any());
    }

    @Test
    void recusaTipoInexistente() {
        Pokemon pokemon = pikachu(200);
        pokemon.setTypes(List.of("Luz"));

        assertThatThrownBy(() -> service.create(pokemon)).isInstanceOf(BusinessException.class);
    }

    @Test
    void buscaPorIdInexistenteLancaNaoEncontrado() {
        when(pokemonRepository.findById(999)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.findById(999)).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void filtroPorTipoUsaNomeCanonico() {
        when(pokemonRepository.findByTypesOrderByIdAsc("Electric")).thenReturn(List.of(pikachu(25)));

        assertThat(service.findAll("electric", null)).hasSize(1);
        assertThat(service.findAll("Luz", null)).isEmpty();
    }

    @Test
    void excluirRemoveDosTimesDosTreinadores() {
        Pokemon pokemon = pikachu(25);
        when(pokemonRepository.findById(25)).thenReturn(Optional.of(pokemon));

        service.delete(25);

        verify(pokemonRepository).delete(pokemon);
        verify(trainerService).removePokemonFromTeams(25);
    }
}
