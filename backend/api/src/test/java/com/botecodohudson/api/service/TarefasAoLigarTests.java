package com.botecodohudson.api.service;

import org.junit.jupiter.api.Test;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class TarefasAoLigarTests {

    private final ReservaService reservas = mock(ReservaService.class);
    private final RetencaoService retencao = mock(RetencaoService.class);

    @Test
    void rodaTodasAsTarefasMesmoSeAPrimeiraFalhar() {
        when(reservas.encerrarVencidas()).thenThrow(new IllegalStateException("banco fora"));

        new TarefasAoLigar(reservas, retencao).executar();

        verify(reservas).encerrarVencidas();
        verify(reservas).lembrarMetas();
        verify(retencao).executar();
    }
}
