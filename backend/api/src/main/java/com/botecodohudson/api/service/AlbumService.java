package com.botecodohudson.api.service;

import com.botecodohudson.api.dto.AlbumDTO;
import com.botecodohudson.api.dto.AlbumRequestDTO;
import com.botecodohudson.api.model.AlbumModel;
import com.botecodohudson.api.model.FotoModel;
import com.botecodohudson.api.repository.AlbumRepository;
import com.botecodohudson.api.repository.FotoRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Fotos dos eventos, separadas por noite. */
@Service
public class AlbumService {

    private static final int LADO_FOTO = 1400;
    private static final int LADO_MINIATURA = 480;
    private static final int FOTOS_NA_LISTA = 4;

    private final AlbumRepository albuns;
    private final FotoRepository fotos;
    private final ImagemService imagens;
    private final int maximoDeFotos;

    public AlbumService(AlbumRepository albuns, FotoRepository fotos, ImagemService imagens,
                        @Value("${app.fotos.maximo-total}") int maximoDeFotos) {
        this.albuns = albuns;
        this.fotos = fotos;
        this.imagens = imagens;
        this.maximoDeFotos = maximoDeFotos;
    }

    @Transactional(readOnly = true)
    public List<AlbumDTO> listar() {
        Map<Long, List<FotoModel>> porAlbum = fotos.findAllByOrderByIdAsc().stream()
                .collect(Collectors.groupingBy(FotoModel::getAlbumId));
        return albuns.findAllByOrderByDataDescIdDesc().stream()
                .map(a -> AlbumDTO.de(a, porAlbum.getOrDefault(a.getId(), List.of()), FOTOS_NA_LISTA)).toList();
    }

    @Transactional(readOnly = true)
    public AlbumDTO abrir(Long id) {
        return AlbumDTO.de(buscar(id), fotos.findByAlbumIdOrderByIdAsc(id), Integer.MAX_VALUE);
    }

    @Transactional
    public AlbumDTO criar(AlbumRequestDTO dto) {
        AlbumModel a = new AlbumModel();
        a.setNome(dto.nome().trim());
        a.setData(dto.data());
        return AlbumDTO.de(albuns.save(a), List.of(), 0);
    }

    @Transactional
    public AlbumDTO.Foto adicionar(Long albumId, MultipartFile arquivo, Long donoId) {
        buscar(albumId);
        // O banco gratuito tem 0,5 GB. Se as fotos o enchessem, as reservas também parariam.
        if (fotos.count() >= maximoDeFotos) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "O site chegou ao limite de " + maximoDeFotos + " fotos. Apague um álbum antigo para enviar mais.");
        }
        FotoModel f = new FotoModel();
        f.setAlbumId(albumId);
        f.setImagemId(imagens.salvar(arquivo, donoId, LADO_FOTO));
        f.setMiniaturaId(imagens.salvar(arquivo, donoId, LADO_MINIATURA));
        return AlbumDTO.Foto.de(fotos.saveAndFlush(f));
    }

    @Transactional
    public void apagarFoto(Long id) {
        apagar(fotos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)));
    }

    @Transactional
    public void apagarAlbum(Long id) {
        AlbumModel a = buscar(id);
        fotos.findByAlbumIdOrderByIdAsc(id).forEach(this::apagar);
        albuns.delete(a);
    }

    /** Apaga também os arquivos, não só o vínculo com o álbum. */
    private void apagar(FotoModel f) {
        fotos.delete(f);
        fotos.flush();
        imagens.apagar(f.getImagemId());
        imagens.apagar(f.getMiniaturaId());
    }

    private AlbumModel buscar(Long id) {
        return albuns.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Álbum não encontrado."));
    }
}
