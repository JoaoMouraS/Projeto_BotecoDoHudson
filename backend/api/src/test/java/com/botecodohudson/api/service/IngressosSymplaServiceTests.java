package com.botecodohudson.api.service;

import com.botecodohudson.api.email.EmailService;
import com.botecodohudson.api.evento.SymplaClient;
import com.botecodohudson.api.model.ConvidadoModel;
import com.botecodohudson.api.model.EventoModel;
import com.botecodohudson.api.model.ReservaModel;
import com.botecodohudson.api.model.StatusReserva;
import com.botecodohudson.api.model.UsuarioModel;
import com.botecodohudson.api.repository.ReservaRepository;
import com.botecodohudson.api.util.Horario;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Um estoque só: a meta da reserva conta os ingressos retirados no Sympla. */
class IngressosSymplaServiceTests {

    private final ReservaRepository reservas = mock(ReservaRepository.class);
    private final SymplaClient sympla = mock(SymplaClient.class);
    private final EmailService email = mock(EmailService.class);
    private final IngressosSymplaService service = new IngressosSymplaService(reservas, sympla, email,
            new TransactionTemplate(mock(PlatformTransactionManager.class)));
    private final EventoModel evento = new EventoModel();

    @BeforeEach
    void preparar() {
        evento.setId(1L);
        evento.setIdExterno("100");
        evento.setFonte(EventoModel.Fonte.SYMPLA);
        evento.setNome("Domingão");
        evento.setDataInicio(Horario.agora().plusDays(2));
    }

    @Test
    void pedidoComVariosIngressosContaTodosELiberaAMesa() {
        ReservaModel r = reserva("ana@x.com", "bia@x.com");
        when(reservas.travarAtivasDoEvento(1L)).thenReturn(List.of(r));
        when(sympla.ingressosPorEmail("100")).thenReturn(Map.of("ana@x.com", 5, "bia@x.com", 3, "outro@x.com", 9));

        service.conferir(evento, true);

        assertThat(r.getConfirmados()).isEqualTo(8);
        assertThat(r.getStatus()).isEqualTo(StatusReserva.CONFIRMADA);
        verify(email).mesaLiberada(any(), any(), any(), any(), any(), anyBoolean());
        verify(email).casaReservaConfirmada(any());
    }

    @Test
    void entrarPeloLinkSemIngressoNaoConta() {
        ReservaModel r = reserva("ana@x.com", "b@x.com", "c@x.com", "d@x.com", "e@x.com", "f@x.com", "g@x.com", "h@x.com");
        when(reservas.travarAtivasDoEvento(1L)).thenReturn(List.of(r));
        when(sympla.ingressosPorEmail("100")).thenReturn(Map.of("ana@x.com", 1));

        service.conferir(evento, true);

        assertThat(r.getConfirmados()).isEqualTo(1);
        assertThat(r.getStatus()).isEqualTo(StatusReserva.AGUARDANDO_CONVIDADOS);
        verify(email, never()).mesaLiberada(any(), any(), any(), any(), any(), anyBoolean());
    }

    @Test
    void omesmoIngressoNaoValeParaDuasReservas() {
        ReservaModel ana = reserva("ana@x.com", "bia@x.com", "caio@x.com");
        ReservaModel bia = reserva("bia@x.com", "caio@x.com");
        when(reservas.travarAtivasDoEvento(1L)).thenReturn(List.of(ana, bia));
        when(sympla.ingressosPorEmail("100")).thenReturn(Map.of("ana@x.com", 1, "bia@x.com", 4, "caio@x.com", 2));

        service.conferir(evento, true);

        assertThat(ana.getConfirmados()).isEqualTo(3);
        assertThat(bia.getConfirmados()).isEqualTo(4);
    }

    @Test
    void falhaDoSymplaAvisaQuaisEventosFicaramSemRespostaENaoZeraAContagem() {
        ReservaModel r = reserva("ana@x.com");
        r.setIngressosSympla(6);
        when(reservas.eventosSymplaVencidos(any())).thenReturn(List.of(evento));
        when(sympla.ingressosPorEmail("100")).thenThrow(new IllegalStateException("fora do ar"));

        assertThat(service.atualizarVencidas(Horario.agora())).containsExactly(1L);
        assertThat(r.getConfirmados()).isEqualTo(6);
    }

    @Test
    void cliquesSeguidosNaoRepetemALeitura() {
        when(reservas.travarAtivasDoEvento(1L)).thenReturn(List.of());
        when(sympla.ingressosPorEmail("100")).thenReturn(Map.of());

        service.conferir(evento, false);
        service.conferir(evento, false);

        verify(sympla, times(1)).ingressosPorEmail("100");
    }

    private ReservaModel reserva(String anfitriao, String... convidados) {
        UsuarioModel dono = new UsuarioModel();
        dono.setNome("Dono");
        dono.setEmail(anfitriao);
        ReservaModel r = new ReservaModel();
        r.setUsuario(dono);
        r.setNomeCliente("Dono");
        r.setTelefone("31999990000");
        r.setEvento(evento);
        r.setQuantidadePessoas(10);
        r.setMetaMinima(8);
        r.setDataReserva(evento.getDataInicio());
        r.setPrazoMeta(evento.getDataInicio());
        for (String e : convidados) {
            ConvidadoModel c = new ConvidadoModel();
            c.setReserva(r);
            c.setNome("Amigo");
            c.setEmail(e);
            c.setConfirmadoEm(Instant.now());
            r.getConvidados().add(c);
        }
        return r;
    }
}
