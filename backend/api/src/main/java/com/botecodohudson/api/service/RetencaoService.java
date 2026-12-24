package com.botecodohudson.api.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;

/**
 * LGPD (art. 15 e 16): dados pessoais não ficam guardados para sempre.
 * Roda todo dia às 4h30 (horário de Brasília):
 *  - convites nunca confirmados (link vencido) são apagados;
 *  - contas que nunca confirmaram o e-mail são apagadas após X dias;
 *  - nome/e-mail/WhatsApp de convidados são anonimizados X dias depois da reserva;
 *  - reservas muito antigas são apagadas (com a foto de capa);
 *  - links de e-mail vencidos são apagados.
 * Os prazos ficam em application.properties (app.lgpd.*) e estão na Política de Privacidade.
 */
@Service
public class RetencaoService {

    private static final Logger log = LoggerFactory.getLogger(RetencaoService.class);

    @PersistenceContext
    private EntityManager em;

    @Value("${app.lgpd.dias-conta-nao-confirmada:30}")
    private int diasContaNaoConfirmada;
    @Value("${app.lgpd.dias-anonimizar-convidados:180}")
    private int diasAnonimizarConvidados;
    @Value("${app.lgpd.dias-guardar-reservas:730}")
    private int diasGuardarReservas;

    @Scheduled(cron = "0 30 4 * * *", zone = "America/Sao_Paulo")
    @Transactional
    public void executar() {
        Instant agora = Instant.now();
        LocalDateTime hoje = LocalDateTime.now(com.botecodohudson.api.util.Horario.FUSO);

        int pendentes = em.createQuery("delete from ConvidadoModel c where c.confirmadoEm is null and c.confirmacaoExpiraEm < :limite")
                .setParameter("limite", agora.minus(Duration.ofDays(1))).executeUpdate();

        int contas = em.createQuery("delete from UsuarioModel u where u.emailVerificado = false and u.role = 'USER' and u.criadoEm < :limite")
                .setParameter("limite", agora.minus(Duration.ofDays(diasContaNaoConfirmada))).executeUpdate();

        int anonimizados = em.createQuery("""
                update ConvidadoModel c set c.nome = 'Convidado', c.email = null, c.telefone = null, c.usuario = null
                where c.email is not null and c.reserva.idReserva in
                  (select r.idReserva from ReservaModel r where r.dataReserva < :limite)""")
                .setParameter("limite", hoje.minusDays(diasAnonimizarConvidados)).executeUpdate();

        LocalDateTime limiteReservas = hoje.minusDays(diasGuardarReservas);
        int capas = em.createQuery("delete from ImagemModel i where i.id in "
                        + "(select r.capaId from ReservaModel r where r.dataReserva < :limite and r.capaId is not null)")
                .setParameter("limite", limiteReservas).executeUpdate();
        int reservas = em.createQuery("delete from ReservaModel r where r.dataReserva < :limite")
                .setParameter("limite", limiteReservas).executeUpdate();

        int tokens = em.createQuery("delete from TokenEmailModel t where t.expiraEm < :limite")
                .setParameter("limite", agora.minus(Duration.ofDays(7))).executeUpdate();

        log.info("Retenção LGPD: {} convites pendentes, {} contas não confirmadas, {} convidados anonimizados, "
                + "{} reservas antigas ({} capas), {} links vencidos.", pendentes, contas, anonimizados, reservas, capas, tokens);
    }
}
