package br.pucminas.diaw.pokedex.service;

import br.pucminas.diaw.pokedex.exception.BusinessException;
import br.pucminas.diaw.pokedex.model.PokemonType;
import br.pucminas.diaw.pokedex.repository.PokemonTypeRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class PokemonTypeService {

    private final PokemonTypeRepository typeRepository;

    public PokemonTypeService(PokemonTypeRepository typeRepository) {
        this.typeRepository = typeRepository;
    }

    public List<PokemonType> findAll() {
        return typeRepository.findAllByOrderByIdAsc();
    }

    public Optional<String> resolveName(String name) {
        if (name == null || name.isBlank()) {
            return Optional.empty();
        }
        return typeRepository.findByNameIgnoreCase(name.trim()).map(PokemonType::getName);
    }

    public List<String> normalize(List<String> names) {
        Set<String> result = new LinkedHashSet<>();
        if (names != null) {
            for (String name : names) {
                String canonical = resolveName(name)
                        .orElseThrow(() -> new BusinessException("Tipo inválido: " + name));
                result.add(canonical);
            }
        }
        return new ArrayList<>(result);
    }
}
