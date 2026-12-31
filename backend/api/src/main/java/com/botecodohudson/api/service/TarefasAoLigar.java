package com.botecodohudson.api.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Na hospedagem grátis o servidor desliga quando ninguém visita o site, e as rotinas
 * com hora marcada não rodam. Por isso elas também rodam toda vez que ele liga.
 * (A sincronização do Sympla já faz isso no EventoService.)
 */
@Component
public class TarefasAoLigar {

    private static final Logger log = LoggerFactory.getLogger(TarefasAoLigar.class);

    private final ReservaService reservaService;
    private final RetencaoService retencaoService;

    public TarefasAoLigar(ReservaService reservaService, RetencaoService retencaoService) {
        this.reservaService = reservaService;
        this.retencaoService = retencaoService;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void executar() {
        tentar("encerrar reservas vencidas", reservaService::encerrarVencidas);
        tentar("lembrar metas", reservaService::lembrarMetas);
        tentar("retenção LGPD", retencaoService::executar);
    }

    /** Uma falha aqui não pode impedir o site de abrir, nem a tarefa seguinte. */
    private static void tentar(String nome, Runnable tarefa) {
        try {
            tarefa.run();
        } catch (Exception ex) {
            log.warn("Tarefa ao ligar falhou ({}): {}", nome, ex.getClass().getSimpleName());
        }
    }
}
