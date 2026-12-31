package com.botecodohudson.api.evento;

import com.botecodohudson.api.config.ReservaRegras;
import com.botecodohudson.api.model.EventoModel;
import com.botecodohudson.api.model.ReservaModel;
import com.botecodohudson.api.repository.EventoRepository;
import com.botecodohudson.api.repository.ReservaRepository;
import com.botecodohudson.api.util.Horario;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class EventoServiceTests {

    private final EventoRepository eventos = mock(EventoRepository.class);
    private final ReservaRepository reservas = mock(ReservaRepository.class);
    private final SymplaClient sympla = mock(SymplaClient.class);
    private final EventoService service = new EventoService(eventos, reservas, sympla,
            new ReservaRegras(4, 30, 60, 300, 7, 3, 90, "20:00", 20, 180, 3));

    @Test
    void mesaFicaGuardadaAteUmaHoraEMeiaDepoisDoInicio() {
        assertThat(limite(LocalDateTime.of(2027, 1, 3, 17, 0))).isEqualTo(LocalDateTime.of(2027, 1, 3, 18, 30));
        assertThat(limite(LocalDateTime.of(2027, 1, 4, 19, 0))).isEqualTo(LocalDateTime.of(2027, 1, 4, 20, 30));
        assertThat(limite(LocalDateTime.of(2027, 1, 4, 23, 0))).isEqualTo(LocalDateTime.of(2027, 1, 5, 0, 30));
    }

    @Test
    void mudouOHorarioNoSymplaAReservaAcompanha() {
        LocalDateTime inicio = Horario.agora().plusDays(3).withHour(18).withMinute(0).withSecond(0).withNano(0);
        EventoModel evento = new EventoModel();
        evento.setId(1L);
        ReservaModel reserva = new ReservaModel();
        reserva.setDataReserva(inicio.plusHours(2));
        reserva.setPrazoMeta(inicio.plusHours(2));
        when(sympla.configurado()).thenReturn(true);
        when(sympla.eventosFuturos()).thenReturn(List.of(new SymplaClient.EventoSympla("100", "Domingão", null, inicio, null, null, false, false, true)));
        when(eventos.findByIdExterno("100")).thenReturn(Optional.of(evento));
        when(eventos.save(any())).thenReturn(evento);
        when(reservas.travarAtivasDoEvento(1L)).thenReturn(List.of(reserva));

        service.sincronizarSympla();

        assertThat(reserva.getDataReserva()).isEqualTo(inicio.plusMinutes(90));
        assertThat(reserva.getPrazoMeta()).isEqualTo(inicio.plusMinutes(90));
    }

    private LocalDateTime limite(LocalDateTime inicio) {
        EventoModel e = new EventoModel();
        e.setDataInicio(inicio);
        return service.limiteDeChegada(e);
    }
}
