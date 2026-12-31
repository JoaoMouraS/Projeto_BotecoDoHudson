package com.botecodohudson.api.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "reservas")
public class ReservaModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idReserva;

    // Dono da reserva (usuário logado que criou). Nunca vem do corpo da requisição.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private UsuarioModel usuario;

    @Column(nullable = false, length = 120)
    private String nomeCliente;

    @Column(nullable = false, length = 20)
    private String telefone;

    /** Tamanho da mesa (anfitrião + convidados). */
    @Column(nullable = false)
    private Integer quantidadePessoas;

    /** Quantas pessoas (anfitrião incluso) precisam confirmar para a reserva valer. */
    @Column(nullable = false)
    private Integer metaMinima;

    /** Dia de evento: horário limite de chegada (1h30 após o início). Reserva exclusiva: o dia da festa. */
    @Column(nullable = false)
    private LocalDateTime dataReserva;

    /** Até quando a meta precisa bater. Passou sem a meta → CANCELADA. */
    @Column(nullable = false)
    private LocalDateTime prazoMeta;

    /** Quando saiu o lembrete da véspera do prazo (null = ainda não saiu). */
    private Instant avisoMetaEm;

    /** Evento do Sympla: ingressos retirados lá por quem reservou e pelos amigos da lista. */
    @Column(nullable = false)
    private Integer ingressosSympla = 0;

    /** Evento do boteco para o qual a mesa foi reservada (null = reserva exclusiva ou antiga). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evento_id")
    private EventoModel evento;

    /** Dia sem evento: a casa fica só para o grupo (mínimo maior de pessoas). */
    @Column(nullable = false)
    private Boolean exclusiva = false;

    /** Foto de capa do link de aniversário. */
    private UUID capaId;

    @Column(length = 280)
    private String mensagem;

    /** Quando o grupo chegou (marcado pelo admin). Sem check-in até o limite → EXPIRADA. */
    private Instant checkInEm;

    @Column(nullable = false)
    private Boolean aniversario = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusReserva status = StatusReserva.AGUARDANDO_CONVIDADOS;

    @Column(nullable = false, unique = true, length = 16)
    private String codigoConvite;

    @OneToMany(mappedBy = "reserva", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<ConvidadoModel> convidados = new ArrayList<>();

    /** Imagem usada nos e-mails/prévias: capa do aniversário, senão a imagem do evento. */
    public String imagemDivulgacao() {
        if (capaId != null) return "/api/imagens/" + capaId;
        return evento == null ? null : evento.getImagemUrl();
    }

    public String nomeEvento() {
        return evento == null ? null : evento.getNome();
    }

    /** Evento do Sympla: a meta conta ingressos retirados lá (um estoque só), e não nomes na lista. */
    public boolean isPorIngresso() {
        return evento != null && evento.getFonte() == EventoModel.Fonte.SYMPLA && evento.getIdExterno() != null;
    }

    /** Página de ingressos do evento (null quando a reserva não é por ingresso). */
    public String linkIngressos() {
        return isPorIngresso() ? evento.getUrl() : null;
    }

    /**
     * Evento do Sympla: ingressos retirados, até o tamanho da mesa. Nos outros casos, o anfitrião
     * conta como confirmado e os convidados só depois de confirmar o e-mail.
     */
    public int getConfirmados() {
        if (isPorIngresso()) return Math.min(ingressosSympla, quantidadePessoas);
        return 1 + (int) convidados.stream().filter(ConvidadoModel::isConfirmado).count();
    }

    public List<ConvidadoModel> getConvidadosConfirmados() {
        return convidados.stream().filter(ConvidadoModel::isConfirmado).toList();
    }

    public boolean isLotada() {
        return getConfirmados() >= quantidadePessoas || 1 + getConvidadosConfirmados().size() >= quantidadePessoas;
    }

    public boolean isPassada() {
        return dataReserva.isBefore(com.botecodohudson.api.util.Horario.agora());
    }

    public boolean isPrazoVencido() {
        return prazoMeta.isBefore(com.botecodohudson.api.util.Horario.agora());
    }

    /**
     * Recalcula o status a partir do número de confirmados (não mexe em canceladas/expiradas).
     * Quem bateu a meta dentro do prazo não perde a reserva se alguém sair depois.
     */
    public void atualizarStatus() {
        if (!status.ativa()) return;
        if (status == StatusReserva.CONFIRMADA && isPrazoVencido()) return;
        status = getConfirmados() >= metaMinima ? StatusReserva.CONFIRMADA : StatusReserva.AGUARDANDO_CONVIDADOS;
    }
}
