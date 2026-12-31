package com.botecodohudson.api.repository;

import com.botecodohudson.api.model.AlbumModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlbumRepository extends JpaRepository<AlbumModel, Long> {

    List<AlbumModel> findAllByOrderByDataDescIdDesc();
}
