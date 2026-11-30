package br.pucminas.diaw.pokedex.controller;

import br.pucminas.diaw.pokedex.model.PokemonType;
import br.pucminas.diaw.pokedex.service.PokemonTypeService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/types")
public class PokemonTypeController {

    private final PokemonTypeService typeService;

    public PokemonTypeController(PokemonTypeService typeService) {
        this.typeService = typeService;
    }

    @GetMapping
    public List<PokemonType> findAll() {
        return typeService.findAll();
    }
}
