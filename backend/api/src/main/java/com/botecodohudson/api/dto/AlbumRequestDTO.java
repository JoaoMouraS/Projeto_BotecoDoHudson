package com.botecodohudson.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AlbumRequestDTO(@NotBlank @Size(max = 200) String nome, @NotNull LocalDate data) {
}
