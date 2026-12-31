package com.botecodohudson.api.evento;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

/** Usa o formato exato devolvido pela API v3 do Sympla (conta do Boteco, nov/2026). */
class SymplaClientTest {

    private static final String RESPOSTA_V3 = """
            {"data":[{"id":3667363,"start_date":"2026-11-29 17:00:00","end_date":"2026-11-30 00:00:00",
              "name":"DOMINGÃO DO BOTECO DO HUDSON  29 DE NOVEMBRO",
              "detail":"<p data-pm-slice=\\"1 1 []\\">Domingo é dia de pagode, resenha e cerveja gelada!</p><p>&nbsp;</p>",
              "private_event":0,"published":1,"cancelled":0,
              "image":"https://images.sympla.com.br/abc.png","url":"https://www.sympla.com.br/evento/x/3667363"},
             {"id":3667368,"start_date":"2026-11-30 19:00:00","name":"SEGUNDA DE PRIMEIRA","private_event":1,"published":1,"cancelled":1}],
             "pagination":{"has_next":false,"has_prev":false,"quantity":2,"offset":0,"page":1,"page_size":100,"total_page":1},
             "sort":{"field_sort":"start_date","sort":"ASC"}}
            """;

    @Test
    void leRespostaRealDaV3() {
        var pagina = SymplaClient.ler(RESPOSTA_V3);
        assertThat(pagina.temProxima()).isFalse();
        assertThat(pagina.eventos()).hasSize(2);

        var domingao = pagina.eventos().get(0);
        assertThat(domingao.id()).isEqualTo("3667363");
        assertThat(domingao.nome()).isEqualTo("DOMINGÃO DO BOTECO DO HUDSON 29 DE NOVEMBRO");
        assertThat(domingao.descricao()).isEqualTo("Domingo é dia de pagode, resenha e cerveja gelada!");
        assertThat(domingao.inicio()).isEqualTo(LocalDateTime.of(2026, 11, 29, 17, 0));
        assertThat(domingao.cancelado()).isFalse();
        assertThat(domingao.privado()).isFalse();

        var segunda = pagina.eventos().get(1);
        assertThat(segunda.cancelado()).isTrue();
        assertThat(segunda.privado()).isTrue();
    }

    @Test
    void somaIngressosPorEmailEIgnoraOsNaoAprovados() {
        var porEmail = new java.util.HashMap<String, Integer>();
        boolean temProxima = SymplaClient.somarIngressos("""
                {"data":[{"email":"Ana@x.com","order_status":"A","ticket_name":"OFF"},
                         {"email":"ana@x.com","order_status":"A","ticket_name":"OFF"},
                         {"email":"ana@x.com","order_status":"C"},
                         {"email":"bia@x.com","order_status":"A","ticket_name":"PAGO"},
                         {"email":null,"order_status":"A"}],
                 "pagination":{"has_next":true}}""", porEmail);
        assertThat(temProxima).isTrue();
        assertThat(porEmail).containsOnly(java.util.Map.entry("ana@x.com", 2), java.util.Map.entry("bia@x.com", 1));
    }

    @Test
    void entendeOsTresFormatosDeData() {
        assertThat(SymplaClient.data("2026-11-29 17:00:00")).isEqualTo(LocalDateTime.of(2026, 11, 29, 17, 0));
        assertThat(SymplaClient.data("2026-11-29T17:00:00-03:00")).isEqualTo(LocalDateTime.of(2026, 11, 29, 17, 0));
        assertThat(SymplaClient.data("2026-11-29T20:00:00Z")).isEqualTo(LocalDateTime.of(2026, 11, 29, 17, 0));
    }
}
