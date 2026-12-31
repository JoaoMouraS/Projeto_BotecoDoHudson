package com.botecodohudson.api.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Regras da casa para reservas (application.properties, prefixo app.reservas).
 * Não são segredos: o front lê pela rota pública GET /api/reservas/regras.
 */
@ConfigurationProperties(prefix = "app.reservas")
public record ReservaRegras(
        /* Dia de evento: pessoas (anfitrião incluso) que precisam retirar o convite para liberar a mesa. */
        int minimoPessoas,
        int maximoPessoas,
        /* Dia sem evento: a casa fica só para o grupo (ex.: aniversário com 60+ pessoas). */
        int minimoPessoasExclusiva,
        int maximoPessoasExclusiva,
        int diasMinimosExclusiva,
        /* Casa exclusiva: a meta precisa bater até tantos dias antes da festa, senão a reserva é cancelada. */
        int diasPrazoExclusiva,
        /* Dia de evento: a mesa fica guardada até tantos minutos depois do início; sem check-in, é liberada. */
        int minutosMesaGuardada,
        /* Casa exclusiva: horário do prazo da meta. */
        String horarioLimiteChegada,
        int mesasPorEvento,
        int diasAntecedenciaMaxima,
        int reservasAtivasPorUsuario
) {
}
