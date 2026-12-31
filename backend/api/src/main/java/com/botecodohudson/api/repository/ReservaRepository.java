package com.botecodohudson.api.repository;

import com.botecodohudson.api.model.EventoModel;
import com.botecodohudson.api.model.ReservaModel;
import com.botecodohudson.api.model.StatusReserva;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReservaRepository extends JpaRepository<ReservaModel, Long> {

    List<StatusReserva> ATIVOS = List.of(StatusReserva.AGUARDANDO_CONVIDADOS, StatusReserva.CONFIRMADA);

    @EntityGraph(attributePaths = {"convidados", "evento"})
    List<ReservaModel> findByUsuarioIdOrderByDataReservaDesc(Long usuarioId);

    @EntityGraph(attributePaths = {"convidados", "evento", "usuario"})
    List<ReservaModel> findAllByOrderByDataReservaDesc();

    @EntityGraph(attributePaths = {"convidados", "evento", "usuario"})
    Optional<ReservaModel> findByCodigoConvite(String codigoConvite);

    /**
     * Trava a linha da reserva enquanto um convidado é adicionado, para dois amigos
     * confirmando ao mesmo tempo não estourarem o limite de vagas.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ReservaModel r where r.codigoConvite = :codigo")
    Optional<ReservaModel> travarPorCodigo(@Param("codigo") String codigo);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ReservaModel r where r.idReserva = :id")
    Optional<ReservaModel> travarPorId(@Param("id") Long id);

    long countByUsuarioIdAndStatusInAndDataReservaAfter(Long usuarioId, Collection<StatusReserva> status, LocalDateTime depoisDe);

    long countByEventoIdAndStatusIn(Long eventoId, Collection<StatusReserva> status);

    boolean existsByUsuarioIdAndEventoIdAndStatusIn(Long usuarioId, Long eventoId, Collection<StatusReserva> status);

    @Query("select count(r) > 0 from ReservaModel r where r.exclusiva = true and r.status in :status "
            + "and r.dataReserva >= :inicio and r.dataReserva < :fim")
    boolean existeExclusivaNoDia(@Param("inicio") LocalDateTime inicio, @Param("fim") LocalDateTime fim,
                                 @Param("status") Collection<StatusReserva> status);

    // As três rotinas abaixo travam as linhas: um amigo confirmando no mesmo instante
    // espera, e a decisão usa a contagem certa.

    /** Mesas de evento garantidas, sem check-in, cujo horário limite já passou. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ReservaModel r where r.status = 'CONFIRMADA' and r.exclusiva = false "
            + "and r.evento is not null and r.checkInEm is null and r.dataReserva < :agora")
    List<ReservaModel> semCheckIn(@Param("agora") LocalDateTime agora);

    /** Prazo vencido sem a meta (quem já fez check-in fica: a casa recebeu o grupo). */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ReservaModel r where r.status = 'AGUARDANDO_CONVIDADOS' "
            + "and r.checkInEm is null and r.prazoMeta < :agora")
    List<ReservaModel> semMetaNoPrazo(@Param("agora") LocalDateTime agora);

    /** Ainda sem a meta, com o prazo chegando e sem lembrete enviado. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ReservaModel r where r.status = 'AGUARDANDO_CONVIDADOS' and r.checkInEm is null "
            + "and r.avisoMetaEm is null and r.prazoMeta >= :agora and r.prazoMeta < :ate")
    List<ReservaModel> paraLembrar(@Param("agora") LocalDateTime agora, @Param("ate") LocalDateTime ate);

    /** Eventos do Sympla com reserva ativa cujo prazo ainda não venceu (e vence antes de "ate"). */
    @Query("select distinct e from ReservaModel r join r.evento e where e.fonte = 'SYMPLA' and e.idExterno is not null "
            + "and r.status in ('AGUARDANDO_CONVIDADOS', 'CONFIRMADA') and r.prazoMeta >= :agora and r.prazoMeta < :ate")
    List<EventoModel> eventosSymplaComPrazoAberto(@Param("agora") LocalDateTime agora, @Param("ate") LocalDateTime ate);

    /** Eventos do Sympla com reserva prestes a ser cancelada por falta de meta. */
    @Query("select distinct e from ReservaModel r join r.evento e where e.fonte = 'SYMPLA' and e.idExterno is not null "
            + "and r.status = 'AGUARDANDO_CONVIDADOS' and r.checkInEm is null and r.prazoMeta < :agora")
    List<EventoModel> eventosSymplaVencidos(@Param("agora") LocalDateTime agora);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ReservaModel r where r.evento.id = :eventoId and r.status in ('AGUARDANDO_CONVIDADOS', 'CONFIRMADA') order by r.idReserva")
    List<ReservaModel> travarAtivasDoEvento(@Param("eventoId") Long eventoId);

    boolean existsByCodigoConvite(String codigoConvite);
}
