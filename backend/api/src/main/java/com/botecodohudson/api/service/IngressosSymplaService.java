package com.botecodohudson.api.service;

import com.botecodohudson.api.email.EmailService;
import com.botecodohudson.api.email.ResumoReserva;
import com.botecodohudson.api.evento.SymplaClient;
import com.botecodohudson.api.model.ConvidadoModel;
import com.botecodohudson.api.model.EventoModel;
import com.botecodohudson.api.model.ReservaModel;
import com.botecodohudson.api.model.StatusReserva;
import com.botecodohudson.api.model.UsuarioModel;
import com.botecodohudson.api.repository.ReservaRepository;
import com.botecodohudson.api.util.Datas;
import com.botecodohudson.api.util.Horario;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Um estoque só: em evento do Sympla, o ingresso (off ou pago) sai sempre do Sympla, e a reserva
 * conta os ingressos no e-mail de quem reservou e dos amigos que confirmaram pelo link. Um pedido
 * com 5 ingressos vale 5 pessoas. A API do Sympla só permite leitura: o site não emite nem abate
 * ingresso, só confere o que saiu.
 */
@Service
public class IngressosSymplaService {

    private static final Logger log = LoggerFactory.getLogger(IngressosSymplaService.class);
    private static final Duration ESPERA_ENTRE_CONFERENCIAS = Duration.ofSeconds(20);

    private final ReservaRepository reservas;
    private final SymplaClient sympla;
    private final EmailService emailService;
    private final TransactionTemplate tx;
    private final Map<Long, Instant> lidoEm = new ConcurrentHashMap<>();

    public IngressosSymplaService(ReservaRepository reservas, SymplaClient sympla, EmailService emailService,
                                  TransactionTemplate tx) {
        this.reservas = reservas;
        this.sympla = sympla;
        this.emailService = emailService;
        this.tx = tx;
    }

    /** De 15 em 15 minutos, só nos eventos que ainda têm reserva dentro do prazo. */
    @Scheduled(cron = "0 */15 9-23 * * *", zone = "America/Sao_Paulo")
    public void atualizarAbertas() {
        ler(reservas.eventosSymplaComPrazoAberto(Horario.agora(), LocalDateTime.of(9999, 1, 1, 0, 0)));
    }

    /** Antes do lembrete: só os eventos cujo prazo está chegando. */
    public void atualizarComPrazoAte(LocalDateTime ate) {
        ler(reservas.eventosSymplaComPrazoAberto(Horario.agora(), ate));
    }

    /**
     * Antes de cancelar por falta de meta: confere de novo. Devolve os eventos que o Sympla não
     * respondeu, para ninguém perder a mesa por uma falha de leitura.
     */
    public Set<Long> atualizarVencidas(LocalDateTime agora) {
        return ler(reservas.eventosSymplaVencidos(agora));
    }

    /** O cliente pediu para conferir agora (ou acabou de reservar). Repetições seguidas não vão ao Sympla. */
    public void conferir(EventoModel evento, boolean forcar) {
        Instant ultima = lidoEm.get(evento.getId());
        if (!forcar && ultima != null && ultima.plus(ESPERA_ENTRE_CONFERENCIAS).isAfter(Instant.now())) return;
        ler(List.of(evento));
    }

    private Set<Long> ler(List<EventoModel> eventos) {
        Set<Long> semResposta = new HashSet<>();
        for (EventoModel e : eventos) {
            try {
                Map<String, Integer> porEmail = sympla.ingressosPorEmail(e.getIdExterno());
                tx.executeWithoutResult(s -> contar(e.getId(), porEmail));
                lidoEm.put(e.getId(), Instant.now());
            } catch (Exception ex) {
                semResposta.add(e.getId());
                log.warn("Não foi possível conferir ingressos no Sympla: {}", ex.getClass().getSimpleName());
            }
        }
        return semResposta;
    }

    /** Cada ingresso vale para uma reserva só: primeiro a do próprio dono do e-mail, depois a mais antiga. */
    private void contar(Long eventoId, Map<String, Integer> porEmail) {
        List<ReservaModel> ativas = reservas.travarAtivasDoEvento(eventoId);
        Set<String> anfitrioes = ativas.stream().map(r -> r.getUsuario().getEmail().toLowerCase()).collect(Collectors.toSet());
        Set<String> usados = new HashSet<>();
        for (ReservaModel r : ativas) {
            String anfitriao = r.getUsuario().getEmail().toLowerCase();
            int total = Stream.concat(Stream.of(anfitriao),
                            r.getConvidadosConfirmados().stream().map(ConvidadoModel::getEmail)
                                    .filter(m -> m != null && !anfitrioes.contains(m.toLowerCase())).map(String::toLowerCase))
                    .filter(usados::add)
                    .mapToInt(m -> porEmail.getOrDefault(m, 0)).sum();
            StatusReserva antes = r.getStatus();
            r.setIngressosSympla(total);
            r.atualizarStatus();
            avisarMudanca(r, antes);
        }
    }

    /** E-mails de quando a meta bate, ou deixa de bater. */
    void avisarMudanca(ReservaModel r, StatusReserva antes) {
        if (antes == r.getStatus()) return;
        if (r.getStatus() == StatusReserva.CONFIRMADA) {
            UsuarioModel dono = r.getUsuario();
            emailService.mesaLiberada(dono.getEmail(), dono.getNome(), r.nomeEvento(), Datas.descrever(r),
                    r.imagemDivulgacao(), Boolean.TRUE.equals(r.getExclusiva()));
            emailService.casaReservaConfirmada(ResumoReserva.de(r));
        } else if (antes == StatusReserva.CONFIRMADA && r.getStatus() == StatusReserva.AGUARDANDO_CONVIDADOS) {
            emailService.casaVoltouAEsperar(ResumoReserva.de(r));
        }
    }
}
