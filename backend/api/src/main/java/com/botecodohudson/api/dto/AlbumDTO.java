package com.botecodohudson.api.dto;

import com.botecodohudson.api.model.AlbumModel;
import com.botecodohudson.api.model.FotoModel;

import java.time.LocalDate;
import java.util.List;

/** Álbum como aparece no site. Na lista vêm só as primeiras fotos; aberto, vêm todas. */
public record AlbumDTO(Long id, String nome, LocalDate data, int total, List<Foto> fotos) {

    public record Foto(Long id, String url, String miniaturaUrl) {
        public static Foto de(FotoModel f) {
            return new Foto(f.getId(), ImagemUrls.de(f.getImagemId()), ImagemUrls.de(f.getMiniaturaId()));
        }
    }

    public static AlbumDTO de(AlbumModel a, List<FotoModel> fotos, int limite) {
        return new AlbumDTO(a.getId(), a.getNome(), a.getData(), fotos.size(),
                fotos.stream().limit(limite).map(Foto::de).toList());
    }
}
