package com.botecodohudson.api.controller;

import com.botecodohudson.api.dto.AlbumDTO;
import com.botecodohudson.api.dto.AlbumRequestDTO;
import com.botecodohudson.api.model.UsuarioModel;
import com.botecodohudson.api.service.AlbumService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/** Ver é público; criar, enviar e apagar é só do ADMIN (SecurityConfig). */
@RestController
@RequestMapping("/api/albuns")
public class AlbumController {

    private final AlbumService albuns;

    public AlbumController(AlbumService albuns) {
        this.albuns = albuns;
    }

    @GetMapping
    public List<AlbumDTO> listar() {
        return albuns.listar();
    }

    @GetMapping("/{id}")
    public AlbumDTO abrir(@PathVariable Long id) {
        return albuns.abrir(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AlbumDTO criar(@Valid @RequestBody AlbumRequestDTO dto) {
        return albuns.criar(dto);
    }

    @PostMapping(value = "/{id}/fotos", consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    public AlbumDTO.Foto adicionar(@PathVariable Long id, @RequestParam("arquivo") MultipartFile arquivo,
                                   @AuthenticationPrincipal UsuarioModel admin) {
        return albuns.adicionar(id, arquivo, admin.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void apagarAlbum(@PathVariable Long id) {
        albuns.apagarAlbum(id);
    }

    @DeleteMapping("/fotos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void apagarFoto(@PathVariable Long id) {
        albuns.apagarFoto(id);
    }
}
