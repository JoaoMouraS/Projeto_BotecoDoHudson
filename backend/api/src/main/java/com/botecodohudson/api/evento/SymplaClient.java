package com.botecodohudson.api.evento;

import com.botecodohudson.api.config.AppProperties;
import com.botecodohudson.api.util.Horario;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Lê os eventos publicados do organizador na API pública do Sympla
 * (header s_token, gerado em Minha Conta > Integrações).
 */
@Component
public class SymplaClient {

    private static final Logger log = LoggerFactory.getLogger(SymplaClient.class);
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final int MAX_PAGINAS = 10;
    private static final java.time.format.DateTimeFormatter FORMATO_SYMPLA =
            java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    public record EventoSympla(String id, String nome, String descricao, LocalDateTime inicio,
                               String imagem, String url, boolean cancelado, boolean privado, boolean publicado) {
    }

    private final AppProperties app;
    private final RestClient http = RestClient.builder().requestFactory(comLimiteDeTempo()).build();

    public SymplaClient(AppProperties app) {
        this.app = app;
    }

    public boolean configurado() {
        return app.symplaToken() != null && !app.symplaToken().isBlank();
    }

    public List<EventoSympla> eventosFuturos() {
        List<EventoSympla> eventos = new ArrayList<>();
        // API v3: datas no formato "yyyy-MM-dd HH:mm:ss" (horário de Brasília) e traz a descrição.
        String desde = LocalDate.now(Horario.FUSO).atStartOfDay().format(FORMATO_SYMPLA);
        for (int pagina = 1; pagina <= MAX_PAGINAS; pagina++) {
            String uri = UriComponentsBuilder.fromUriString(app.symplaUrl())
                    .queryParam("published", "true")
                    .queryParam("from", desde)
                    .queryParam("sort", "ASC")
                    .queryParam("field_sort", "start_date")
                    .queryParam("page", pagina)
                    .queryParam("page_size", 100)
                    .encode()
                    .build().toUriString();
            String corpo = http.get().uri(java.net.URI.create(uri)).header("s_token", app.symplaToken())
                    .retrieve().body(String.class);
            Pagina p = ler(corpo);
            eventos.addAll(p.eventos());
            if (!p.temProxima()) break;
        }
        log.info("Sympla: {} eventos lidos.", eventos.size());
        return eventos;
    }

    /**
     * Quantos ingressos aprovados (off ou pagos) cada e-mail tem no evento. No Sympla, um pedido
     * com 5 ingressos costuma vir com o e-mail de quem pediu nos 5: por isso a quantidade.
     */
    public Map<String, Integer> ingressosPorEmail(String eventoId) {
        Map<String, Integer> porEmail = new HashMap<>();
        for (int pagina = 1; pagina <= MAX_PAGINAS; pagina++) {
            String uri = UriComponentsBuilder.fromUriString(app.symplaUrl())
                    .pathSegment(eventoId, "participants")
                    .queryParam("page", pagina).queryParam("page_size", 200)
                    .encode().build().toUriString();
            String corpo = http.get().uri(java.net.URI.create(uri)).header("s_token", app.symplaToken())
                    .retrieve().body(String.class);
            if (!somarIngressos(corpo, porEmail)) break;
        }
        return porEmail;
    }

    /** Soma uma página de participantes e diz se há próxima (separado para poder testar). */
    static boolean somarIngressos(String json, Map<String, Integer> porEmail) {
        JsonNode raiz = JSON.readTree(json);
        for (JsonNode p : raiz.path("data")) {
            String email = texto(p, "email");
            // "A" = aprovado; pendente, cancelado ou estornado não ocupa lugar.
            if (email == null || email.isBlank() || !"A".equals(texto(p, "order_status"))) continue;
            porEmail.merge(email.trim().toLowerCase(), 1, Integer::sum);
        }
        return raiz.path("pagination").path("has_next").asBoolean(false);
    }

    private static org.springframework.http.client.SimpleClientHttpRequestFactory comLimiteDeTempo() {
        var f = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        f.setConnectTimeout(java.time.Duration.ofSeconds(5));
        f.setReadTimeout(java.time.Duration.ofSeconds(15));
        return f;
    }

    record Pagina(List<EventoSympla> eventos, boolean temProxima) {
    }

    /** Converte uma página da resposta do Sympla (separado para poder testar). */
    static Pagina ler(String json) {
        JsonNode raiz = JSON.readTree(json);
        List<EventoSympla> eventos = new ArrayList<>();
        for (JsonNode e : raiz.path("data")) {
            eventos.add(new EventoSympla(
                    texto(e, "id"),
                    texto(e, "name") == null ? null : texto(e, "name").trim().replaceAll("\\s{2,}", " "),
                    semHtml(texto(e, "detail")),
                    data(texto(e, "start_date")),
                    texto(e, "image"),
                    texto(e, "url"),
                    e.path("cancelled").asInt(0) == 1,
                    e.path("private_event").asInt(0) == 1,
                    e.path("published").asInt(1) == 1));
        }
        return new Pagina(eventos, raiz.path("pagination").path("has_next").asBoolean(false));
    }

    private static String texto(JsonNode n, String campo) {
        JsonNode v = n.get(campo);
        return v == null || v.isNull() ? null : v.asString();
    }

    /** Aceita "2026-06-18T19:12:37Z" (UTC), "2026-06-18T19:12:37" e "2026-06-18 19:12:37" (horário de Brasília). */
    static LocalDateTime data(String s) {
        if (s == null) return null;
        String v = s.trim().replace(' ', 'T');
        if (v.endsWith("Z") || v.matches(".*[+-]\\d{2}:?\\d{2}$")) {
            return OffsetDateTime.parse(v).atZoneSameInstant(Horario.FUSO).toLocalDateTime();
        }
        return LocalDateTime.parse(v);
    }

    private static String semHtml(String s) {
        if (s == null) return null;
        String t = s.replaceAll("(?s)<[^>]*>", " ").replaceAll("&nbsp;", " ").replaceAll("\\s+", " ").trim();
        return t.length() > 2000 ? t.substring(0, 2000) : t;
    }
}
