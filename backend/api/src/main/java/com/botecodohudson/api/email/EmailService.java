package com.botecodohudson.api.email;

import com.botecodohudson.api.config.AppProperties;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Monta e envia os e-mails do site. O envio é assíncrono: a resposta da API não
 * espera o SMTP (e "esqueci a senha" responde igual exista ou não a conta).
 * Todo texto vindo do usuário passa por escape de HTML.
 *
 * Cada tipo tem uma TAG (X-Mailin-Tag) para o painel do Brevo separar os relatórios.
 */
@Service
public class EmailService {

    private final Correio correio;
    private final AppProperties app;

    public EmailService(Correio correio, AppProperties app) {
        this.correio = correio;
        this.app = app;
    }

    public String link(String caminho) {
        return app.urlBase() + caminho;
    }

    @Async
    public void verificarEmail(String para, String nome, String token) {
        String url = link("/verificar-email?token=" + token);
        enviar(para, "Confirme seu e-mail no Boteco do Hudson", "verificacao", url,
                "Bem-vindo à roda, " + esc(primeiro(nome)) + "!",
                "Falta só confirmar que este e-mail é seu. Depois disso você já pode reservar mesas e guardar seus ingressos.",
                null, "Confirmar meu e-mail",
                "O link vale por 24 horas. Se você não criou conta no Boteco do Hudson, ignore este e-mail.");
    }

    @Async
    public void redefinirSenha(String para, String nome, String token) {
        String url = link("/redefinir-senha?token=" + token);
        enviar(para, "Link para trocar sua senha", "senha", url,
                "Trocar senha",
                "Oi, " + esc(primeiro(nome)) + ". Use o botão abaixo para criar uma nova senha. "
                        + "Ao trocar, você sai de todos os outros aparelhos.",
                null, "Criar nova senha",
                "O link vale por 30 minutos e só funciona uma vez. Não pediu? Ignore: sua senha continua a mesma.");
    }

    @Async
    public void confirmarConvite(String para, String nome, String anfitriao, String evento, String quando, String token,
                                 boolean porIngresso) {
        String url = link("/confirmar-convite?token=" + token);
        enviar(para, primeiro(anfitriao) + " te chamou pro Boteco do Hudson", "convite", url,
                "Confirma tua presença, " + esc(primeiro(nome)) + "!",
                esc(primeiro(anfitriao)) + " reservou mesa e te colocou na roda. Clique para confirmar e "
                        + (porIngresso ? "retirar seu ingresso no Sympla: é ele que conta para garantir a mesa."
                                : "receber seu ingresso: o convite só conta para a meta depois disso."),
                new Bloco(evento, quando, ""), "Confirmar presença",
                "O link vale por 24 horas. Não sabe do que se trata? Ignore este e-mail.");
    }

    @Async
    public void ingresso(String para, String nome, String anfitriao, String evento, String quando, String codigo) {
        String url = link("/ingresso/" + codigo);
        String titulo = evento != null ? evento : "Roda de " + primeiro(anfitriao);
        enviar(para, "Seu ingresso: " + titulo, "ingresso", url,
                "Ingresso garantido, " + esc(primeiro(nome)) + "!",
                "Você está na lista. Apresente o QR code do ingresso na entrada.",
                new Bloco(titulo, quando, linha("Código", esc(codigo))), "Ver meu ingresso",
                "Se você tiver conta no site com este e-mail, o ingresso também aparece em Meu perfil.");
    }

    /** Evento do Sympla: o ingresso de entrada é o de lá. */
    @Async
    public void retirarNoSympla(String para, String nome, String anfitriao, ResumoReserva r) {
        String url = r.linkIngressos() == null ? link("/eventos") : r.linkIngressos();
        enviar(para, "Falta retirar seu ingresso para " + dia(r.quando()), "ingresso", url,
                "Agora retire seu ingresso, " + esc(primeiro(nome)) + "!",
                "Você está na mesa de " + esc(primeiro(anfitriao)) + ". Para entrar e contar na mesa, retire o ingresso no Sympla usando "
                        + "<strong>este mesmo e-mail</strong> (" + esc(para) + "). Se o off tiver esgotado, o ingresso pago conta igual.",
                new Bloco(r.evento(), r.quando(), ""), "Retirar no Sympla",
                "Já retirou com este e-mail? Então está tudo certo, não precisa fazer mais nada.");
    }

    @Async
    public void reservaCriada(String para, String nome, ResumoReserva r) {
        String url = link("/c/" + r.codigoConvite());
        enviar(para, "Sua reserva para " + dia(r.quando()), "reserva", url,
                "Reserva criada, " + esc(primeiro(nome)) + "!",
                (r.porIngresso()
                        ? "Agora garanta os ingressos no Sympla, usando <strong>este mesmo e-mail</strong> (" + esc(para) + "). Você pode retirar "
                                + "vários de uma vez ou mandar o link abaixo para cada amigo retirar o seu. Vale off ou pago: com <strong>"
                                + r.meta() + " ingressos</strong>, contando o seu, a mesa é sua"
                        : "Agora é com a turma: mande o link abaixo no grupo do WhatsApp. Quando <strong>" + r.meta()
                                + " pessoas</strong> (contando você) confirmarem, " + (r.exclusiva() ? "a casa é sua" : "a mesa é sua"))
                        + ".<br><br><strong>Atenção ao prazo:</strong> se a meta não bater até <strong>" + esc(r.prazo())
                        + "</strong>, a reserva é cancelada automaticamente.",
                new Bloco(r.evento(), r.quando(), linha("Prazo para confirmar", esc(r.prazo()))
                        + (r.linkIngressos() == null ? "" : linha("Ingressos no Sympla", ancora(r.linkIngressos())))
                        + linha("Link para os amigos", ancora(url))),
                "Abrir meu link de convite",
                "Acompanhe quem já confirmou em Meu perfil, no site.");
    }

    @Async
    public void mesaLiberada(String para, String nome, String evento, String quando, boolean exclusiva) {
        String url = link("/perfil");
        String extra = exclusiva
                ? "Nossa equipe vai falar com você pelo WhatsApp para acertar os detalhes da festa."
                : "Chegue no horário: depois do limite, mesas sem check-in são liberadas para outros clientes.";
        enviar(para, "Mesa liberada para " + dia(quando), "mesa-liberada", url,
                "Meta batida, " + esc(primeiro(nome)) + "!",
                "A turma confirmou e sua reserva está garantida. " + extra,
                new Bloco(evento, quando, ""), "Ver minha reserva", "");
    }

    /** Véspera do prazo: ainda dá tempo de chamar mais gente. */
    @Async
    public void lembreteMeta(String para, String nome, ResumoReserva r) {
        int faltam = r.meta() - r.confirmados();
        String url = link("/c/" + r.codigoConvite());
        enviar(para, (faltam == 1 ? "Falta 1 " : "Faltam " + faltam + " ") + (r.porIngresso() ? (faltam == 1 ? "ingresso" : "ingressos") : (faltam == 1 ? "pessoa" : "pessoas")) + " para garantir sua reserva", "lembrete-meta",
                url,
                "Chama mais gente, " + esc(primeiro(nome)) + "!",
                "Sua reserva tem <strong>" + r.confirmados() + " de " + r.meta() + "</strong> " + r.unidade() + ". Se a meta não bater até <strong>"
                        + esc(r.prazo()) + "</strong>, ela é cancelada automaticamente. Mande o link de novo no grupo.",
                new Bloco(r.evento(), r.quando(), linha("Prazo para confirmar", esc(r.prazo()))),
                "Abrir meu link de convite",
                r.porIngresso() ? "Contam os ingressos do Sympla no seu e-mail e no dos amigos que confirmaram pelo link. Esgotou o off? O pago conta igual."
                        : "Quem recebeu o e-mail de confirmação precisa clicar no botão dele para contar na meta.");
    }

    @Async
    public void metaNaoBatida(String para, String nome, ResumoReserva r) {
        enviar(para, "Sua reserva foi cancelada: a meta não bateu", "reserva-cancelada", link("/reservar"),
                "Não foi dessa vez, " + esc(primeiro(nome)),
                "O prazo terminou com <strong>" + r.confirmados() + " de " + r.meta() + "</strong> " + r.unidade() + ", então "
                        + "a reserva da mesa foi cancelada. Os amigos que já tinham confirmado não são avisados pelo site: dê um toque neles."
                        + (r.porIngresso() ? " Os ingressos retirados no Sympla continuam valendo para a entrada." : ""),
                new Bloco(r.evento(), r.quando(), ""), "Fazer outra reserva", "A reserva não tem custo.");
    }

    @Async
    public void reservaCancelada(String para, String nome, ResumoReserva r, boolean peloCliente) {
        enviar(para, "Reserva cancelada no Boteco do Hudson", "reserva-cancelada", link("/reservar"),
                "Reserva cancelada",
                "Oi, " + esc(primeiro(nome)) + ". " + (peloCliente ? "Cancelamos sua reserva, como você pediu."
                        : "A casa precisou cancelar sua reserva.") + " O link de convite não funciona mais.",
                new Bloco(r.evento(), r.quando(), ""), "Fazer outra reserva", "");
    }

    // ---------------------------------------------------------------- avisos para o dono da casa

    @Async
    public void casaReservaNova(ResumoReserva r) {
        avisarCasa("Nova reserva", r, "Nova reserva no site",
                "<strong>" + esc(r.cliente()) + "</strong> fez uma reserva. Ela só vale quando " + r.meta()
                        + (r.porIngresso() ? " ingressos do Sympla saírem para a turma até " : " pessoas confirmarem até ") + esc(r.prazo()) + ". Você recebe outro e-mail quando isso mudar.");
    }

    @Async
    public void casaReservaConfirmada(ResumoReserva r) {
        avisarCasa("Reserva confirmada", r, "Meta batida: reserva confirmada",
                "A turma de <strong>" + esc(r.cliente()) + "</strong> confirmou. "
                        + (r.exclusiva() ? "Fale com o cliente para acertar os detalhes da festa." : "Pode separar a mesa."));
    }

    @Async
    public void casaMetaEmRisco(ResumoReserva r) {
        avisarCasa("Reserva ainda sem a meta", r, "Reserva ainda sem a meta",
                "A reserva de <strong>" + esc(r.cliente()) + "</strong> é cancelada automaticamente se a meta não bater até "
                        + esc(r.prazo()) + ". O cliente já recebeu um lembrete.");
    }

    @Async
    public void casaVoltouAEsperar(ResumoReserva r) {
        avisarCasa("Reserva voltou a esperar gente", r, "Saiu gente da lista",
                "A reserva de <strong>" + esc(r.cliente()) + "</strong> tinha batido a meta, mas saiu gente da lista ou um ingresso foi cancelado. "
                        + "Ela volta a valer se completar até " + esc(r.prazo()) + ".");
    }

    @Async
    public void casaReservaCancelada(ResumoReserva r, String motivo) {
        avisarCasa("Reserva cancelada", r, "Reserva cancelada",
                "A reserva de <strong>" + esc(r.cliente()) + "</strong> não vale mais. " + esc(motivo));
    }

    /** O botão abre o WhatsApp do cliente: resolve tudo do celular, sem precisar entrar no painel. */
    private void avisarCasa(String assunto, ResumoReserva r, String titulo, String texto) {
        if (app.donoEmail() == null || app.donoEmail().isBlank()) return;
        String para = r.evento() != null ? r.evento() : r.exclusiva() ? "Casa exclusiva" : "Reserva";
        enviar(app.donoEmail().trim(), assunto + ": " + r.cliente() + ", " + r.quando(), "casa",
                "https://wa.me/55" + r.telefone(), titulo, texto,
                new Bloco(null, null, linha("Cliente", esc(r.cliente()) + (r.aniversario() ? " (aniversário)" : ""))
                        + linha("WhatsApp", esc(r.telefone()))
                        + linha("Para", esc(para)) + linha("Quando", esc(r.quando()))
                        + linha("Pessoas", r.pessoas() + " lugares")
                        + linha(r.porIngresso() ? "Ingressos do Sympla" : "Confirmados", r.confirmados() + " de " + r.meta())),
                "Chamar o cliente no WhatsApp",
                "Todas as reservas ficam no painel do site: " + esc(link("/dashboard")));
    }

    // ---------------------------------------------------------------- layout

    private void enviar(String para, String assunto, String tag, String url,
                        String titulo, String texto, Bloco bloco, String botao, String rodape) {
        correio.enviar(new Email(para, limparAssunto(assunto),
                layout(titulo, texto, bloco, botao, url, rodape),
                textoPuro(titulo, texto, bloco, botao, url, rodape), url, tag));
    }

    /**
     * Cores e formas da casa, mas só com HTML: sem cartaz nem emoji, que fazem o Gmail tratar o
     * e-mail como propaganda (aba Promoções). Tabelas e estilo inline, que é o que Gmail e Outlook leem.
     */
    private String layout(String titulo, String texto, Bloco bloco, String botao, String url, String rodape) {
        String rodapeHtml = rodape.isBlank() ? "" :
                "<p style=\"margin:20px 0 0;font-size:14px;line-height:1.5;color:#6b5a4a;word-break:break-word\">" + rodape + "</p>";
        return """
                <!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
                <title>Boteco do Hudson</title></head>
                <body style="margin:0;background:#f3e9dc;font-family:Arial,Helvetica,sans-serif">
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background:#f3e9dc"><tr><td align="center" style="padding:24px 12px">
                <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="max-width:540px;background:#ffffff;border-radius:14px;overflow:hidden">
                <tr><td style="background:#1b110a;border-bottom:4px solid #ff5a1f;padding:18px 28px;font-family:Impact,'Arial Narrow',Arial,sans-serif;font-size:22px;letter-spacing:.5px;color:#fff7ea">Boteco <span style="color:#ff7a3d">do Hudson</span></td></tr>
                <tr><td style="padding:30px 28px 28px;text-align:left;color:#2a1c12">
                <h1 style="margin:0 0 12px;font-size:25px;line-height:1.25;color:#1b110a">%s</h1>
                <p style="margin:0 0 22px;font-size:16px;line-height:1.6;color:#4a392b">%s</p>
                %s
                <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#ff5a1f;border-radius:8px">
                <a href="%s" style="display:inline-block;padding:14px 26px;font-size:16px;font-weight:bold;color:#1b110a;text-decoration:none">%s</a></td></tr></table>
                %s
                </td></tr></table>
                <p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#7a6857">Boteco do Hudson, Belo Horizonte. E-mail automático.<br>
                <a href="%s" style="color:#7a6857">Política de Privacidade</a></p>
                </td></tr></table></body></html>
                """.formatted(titulo, texto, bloco == null ? "" : bloco.html(), esc(url), botao, rodapeHtml, esc(link("/privacidade")));
    }

    /** A mesma mensagem sem HTML, para programas que só mostram texto (e porque filtros esperam as duas). */
    private String textoPuro(String titulo, String texto, Bloco bloco, String botao, String url, String rodape) {
        String html = titulo + "<br><br>" + texto + "<br><br>" + (bloco == null ? "" : bloco.texto() + "<br>")
                + esc(botao + ": " + url) + "<br><br>" + rodape + "<br><br>Boteco do Hudson, Belo Horizonte. E-mail automático.";
        return HtmlUtils.htmlUnescape(html.replace("<br>", "\n").replaceAll("<[^>]+>", "")).replaceAll("\n{3,}", "\n\n").trim() + "\n";
    }

    private static String ancora(String url) {
        return "<a href=\"" + esc(url) + "\" style=\"color:#b93a0a\">" + esc(url) + "</a>";
    }

    /** "domingo, 03 de janeiro · chegada até 18h30" -> "domingo, 03 de janeiro" */
    private static String dia(String quando) {
        return quando.split(" · ")[0];
    }

    /** Quadro do e-mail: o evento como um ingresso (dia em destaque) e as linhas extras embaixo. */
    private record Bloco(String evento, String quando, String linhas) {

        private static final Pattern DIA_E_MES = Pattern.compile("(\\d{2}) de (\\p{L}{3})");

        String html() {
            String extras = linhas.isEmpty() ? "" :
                    "<p style=\"margin:0 0 22px;font-size:15px;line-height:1.7;color:#2a1c12;word-break:break-word\">" + linhas + "</p>";
            Matcher data = quando == null ? null : DIA_E_MES.matcher(quando);
            if (data == null || !data.find()) return extras;
            return """
                    <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;background:#fbf4ea;border-radius:10px"><tr>
                    <td width="78" align="center" style="background:#ffb627;border-radius:10px 0 0 10px;padding:16px 0;color:#1b110a">
                    <span style="display:block;font-size:32px;line-height:1;font-weight:bold">%s</span>
                    <span style="display:block;margin-top:4px;font-size:13px;letter-spacing:1px;font-weight:bold">%s</span></td>
                    <td style="border-left:2px dashed #ffffff;padding:14px 16px;font-size:14px;line-height:1.5;color:#4a392b">
                    <strong style="font-size:16px;line-height:1.35;color:#1b110a">%s</strong><br>%s</td>
                    </tr></table>%s
                    """.formatted(data.group(1), data.group(2).toUpperCase(), esc(evento == null ? "Boteco do Hudson" : evento),
                    esc(quando), extras);
        }

        String texto() {
            return (evento == null ? "" : linha("Evento", esc(evento)))
                    + (quando == null ? "" : linha("Quando", esc(quando)) + linha("Onde", "Boteco do Hudson")) + linhas;
        }
    }

    private static String linha(String rotulo, String valorHtml) {
        return "<strong>" + rotulo + ":</strong> " + valorHtml + "<br>";
    }

    private static String primeiro(String nome) {
        if (nome == null || nome.isBlank()) return "";
        String p = nome.trim().split("\\s+")[0];
        return p.substring(0, 1).toUpperCase() + p.substring(1);
    }

    /** Assunto é texto puro: sem HTML e sem quebra de linha (evita injeção de cabeçalho). */
    private static String limparAssunto(String s) {
        return s.replaceAll("[\\r\\n]+", " ").trim();
    }

    private static String esc(String s) {
        return s == null ? "" : HtmlUtils.htmlEscape(s, "UTF-8");
    }
}
