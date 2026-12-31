package com.botecodohudson.api.email;

import com.botecodohudson.api.config.AppProperties;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** E-mails com cara de mensagem comum, para não caírem na aba Promoções. */
class EmailServiceTests {

    private final List<Email> enviados = new ArrayList<>();
    private final AppProperties app = mock(AppProperties.class);
    private final EmailService service = new EmailService(enviados::add, app);

    @Test
    void reservaSaiSemImagemESemEmojiComTextoPuro() {
        Email e = reserva("joao <b>x</b>");

        assertThat(e.assunto()).isEqualTo("Sua reserva para domingo, 03 de janeiro");
        assertThat(e.html()).doesNotContain("<img").doesNotContain("🎉").doesNotContain("🍺").contains("Reserva criada, Joao!");
        assertThat(e.texto()).contains("Reserva criada, Joao!").contains("4 ingressos, contando o seu")
                .contains("https://boteco.teste/c/abc123").contains("Quando: domingo, 03 de janeiro")
                .doesNotContain("<").doesNotContain("&");
    }

    @Test
    void mensagemLevaTextoEHtmlNaMesmaMensagem() throws Exception {
        var saida = new ByteArrayOutputStream();
        var partes = CorreioSmtp.textoEHtml(reserva("joao"));
        partes.writeTo(saida);

        assertThat(partes.getContentType()).startsWith("multipart/alternative");
        assertThat(partes.getCount()).isEqualTo(2);
        assertThat(partes.getBodyPart(0).getContent().toString()).startsWith("Reserva criada");
        assertThat(partes.getBodyPart(1).getContent().toString()).contains("<html");
    }

    private Email reserva(String nome) {
        when(app.urlBase()).thenReturn("https://boteco.teste");
        service.reservaCriada("joao@x.com", nome, new ResumoReserva("Joao", "31999990000", "Ressaca",
                "domingo, 03 de janeiro · chegada até 18h30", 4, 1, 4, true, false,
                "domingo, 03 de janeiro, às 18h30", "abc123", true, "https://www.sympla.com.br/x"));
        return enviados.getLast();
    }
}
