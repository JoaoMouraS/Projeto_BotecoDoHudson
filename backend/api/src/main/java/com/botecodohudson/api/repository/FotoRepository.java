package com.botecodohudson.api.repository;

import com.botecodohudson.api.model.FotoModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FotoRepository extends JpaRepository<FotoModel, Long> {

    List<FotoModel> findByAlbumIdOrderByIdAsc(Long albumId);

    List<FotoModel> findAllByOrderByIdAsc();
}
