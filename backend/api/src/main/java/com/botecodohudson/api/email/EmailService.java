package com.botecodohudson.api.email;

import com.botecodohudson.api.config.AppProperties;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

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

    /** Caminho relativo (/api/imagens/...) vira absoluto; URLs https externas (Sympla) passam direto. */
    public String imagemAbsoluta(String url) {
        if (url == null) return null;
        return url.startsWith("/") ? app.urlBase() + url : url.startsWith("https://") ? url : null;
    }

    @Async
    public void verificarEmail(String para, String nome, String token) {
        String url = link("/verificar-email?token=" + token);
        enviar(para, "Confirme seu e-mail no Boteco do Hudson", "verificacao", url, null,
                "Bem-vindo à roda, " + esc(primeiro(nome)) + "!",
                "Falta só confirmar que este e-mail é seu. Depois disso você já pode reservar mesas e guardar seus ingressos.",
                null, "CONFIRMAR MEU E-MAIL",
                "O link vale por 24 horas. Se você não criou conta no Boteco do Hudson, ignore este e-mail.");
    }

    @Async
    public void redefinirSenha(String para, String nome, String token) {
        String url = link("/redefinir-senha?token=" + token);
        enviar(para, "Link para trocar sua senha", "senha", url, null,
                "Trocar senha",
                "Oi, " + esc(primeiro(nome)) + ". Use o botão abaixo para criar uma nova senha. "
                        + "Ao trocar, você sai de todos os outros aparelhos.",
                null, "CRIAR NOVA SENHA",
                "O link vale por 30 minutos e só funciona uma vez. Não pediu? Ignore: sua senha continua a mesma.");
    }

    @Async
    public void confirmarConvite(String para, String nome, String anfitriao, String evento, String quando, String imagem, String token,
                                 boolean porIngresso) {
        String url = link("/confirmar-convite?token=" + token);
        enviar(para, primeiro(anfitriao) + " te chamou pro Boteco do Hudson", "convite", url, imagem,
                "Confirma tua presença, " + esc(primeiro(nome)) + "!",
                esc(primeiro(anfitriao)) + " reservou mesa e te colocou na roda. Clique para confirmar e "
                        + (porIngresso ? "retirar seu ingresso no Sympla: é ele que conta para garantir a mesa."
                                : "receber seu ingresso: o convite só conta para a meta depois disso."),
                detalhes(evento, quando), "CONFIRMAR E PEGAR INGRESSO",
                "O link vale por 24 horas. Não sabe do que se trata? Ignore este e-mail.");
    }

    @Async
    public void ingresso(String para, String nome, String anfitriao, String evento, String quando, String imagem, String codigo) {
        String url = link("/ingresso/" + codigo);
        String titulo = evento != null ? evento : "Roda de " + primeiro(anfitriao);
        enviar(para, "Seu ingresso: " + titulo, "ingresso", url, imagem,
                "Ingresso garantido! 🍻",
                "Tá na lista, " + esc(primeiro(nome)) + ". Apresente o QR code do ingresso na entrada.",
                detalhes(titulo, quando) + linha("Código", esc(codigo)), "VER MEU INGRESSO",
                "Se você tiver conta no site com este e-mail, o ingresso também aparece em Meu perfil.");
    }

    /** Evento do Sympla: o ingresso de entrada é o de lá. */
    @Async
    public void retirarNoSympla(String para, String nome, String anfitriao, ResumoReserva r) {
        String url = r.linkIngressos() == null ? link("/eventos") : r.linkIngressos();
        enviar(para, "Falta retirar seu ingresso: " + r.evento(), "ingresso", url, r.imagem(),
                "Agora retire seu ingresso, " + esc(primeiro(nome)) + "!",
                "Você está na mesa de " + esc(primeiro(anfitriao)) + ". Para entrar e contar na mesa, retire o ingresso no Sympla usando "
                        + "<strong>este mesmo e-mail</strong> (" + esc(para) + "). Se o off tiver esgotado, o ingresso pago conta igual.",
                detalhes(r.evento(), r.quando()), "RETIRAR NO SYMPLA",
                "Já retirou com este e-mail? Então está tudo certo, não precisa fazer mais nada.");
    }

    @Async
    public void reservaCriada(String para, String nome, ResumoReserva r) {
        String url = link("/c/" + r.codigoConvite());
        enviar(para, "Sua reserva no Boteco do Hudson: agora chama a roda!", "reserva", url, r.imagem(),
                "Reserva criada, " + esc(primeiro(nome)) + "!",
                (r.porIngresso()
                        ? "Agora garanta os ingressos no Sympla, usando <strong>este mesmo e-mail</strong> (" + esc(para) + "). Você pode retirar "
                                + "vários de uma vez ou mandar o link abaixo para cada amigo retirar o seu. Vale off ou pago: com <strong>"
                                + r.meta() + " ingressos</strong>, contando o seu, a mesa é sua"
                        : "Agora é com a turma: mande o link abaixo no grupo do WhatsApp. Quando <strong>" + r.meta()
                                + " pessoas</strong> (contando você) confirmarem, " + (r.exclusiva() ? "a casa é sua" : "a mesa é sua"))
                        + ".<br><br><strong>Atenção ao prazo:</strong> se a meta não bater até <strong>" + esc(r.prazo())
                        + "</strong>, a reserva é cancelada automaticamente.",
                detalhes(r.evento(), r.quando()) + linha("Prazo para confirmar", esc(r.prazo()))
                        + (r.linkIngressos() == null ? "" : linha("Ingressos no Sympla", "<a href=\"" + esc(r.linkIngressos()) + "\" style=\"color:#ffb627\">" + esc(r.linkIngressos()) + "</a>"))
                        + linha("Link para os amigos", "<a href=\"" + esc(url) + "\" style=\"color:#ffb627\">" + esc(url) + "</a>"),
                "ABRIR MEU LINK DE CONVITE",
                "Acompanhe quem já confirmou em Meu perfil, no site.");
    }

    @Async
    public void mesaLiberada(String para, String nome, String evento, String quando, String imagem, boolean exclusiva) {
        String url = link("/perfil");
        String extra = exclusiva
                ? "Nossa equipe vai falar com você pelo WhatsApp para acertar os detalhes da festa."
                : "Chegue no horário: depois do limite, mesas sem check-in são liberadas para outros clientes.";
        enviar(para, "Mesa liberada! 🎉", "mesa-liberada", url, imagem,
                "Meta batida, " + esc(primeiro(nome)) + "!",
                "A turma confirmou e sua reserva está garantida. " + extra,
                detalhes(evento, quando), "VER MINHA RESERVA", "");
    }

    /** Véspera do prazo: ainda dá tempo de chamar mais gente. */
    @Async
    public void lembreteMeta(String para, String nome, ResumoReserva r) {
        int faltam = r.meta() - r.confirmados();
        String url = link("/c/" + r.codigoConvite());
        enviar(para, (faltam == 1 ? "Falta 1 " : "Faltam " + faltam + " ") + (r.porIngresso() ? (faltam == 1 ? "ingresso" : "ingressos") : (faltam == 1 ? "pessoa" : "pessoas")) + " para garantir sua reserva", "lembrete-meta",
                url, r.imagem(),
                "Chama mais gente, " + esc(primeiro(nome)) + "!",
                "Sua reserva tem <strong>" + r.confirmados() + " de " + r.meta() + "</strong> " + r.unidade() + ". Se a meta não bater até <strong>"
                        + esc(r.prazo()) + "</strong>, ela é cancelada automaticamente. Mande o link de novo no grupo.",
                detalhes(r.evento(), r.quando()) + linha("Prazo para confirmar", esc(r.prazo())),
                "ABRIR MEU LINK DE CONVITE",
                r.porIngresso() ? "Contam os ingressos do Sympla no seu e-mail e no dos amigos que confirmaram pelo link. Esgotou o off? O pago conta igual."
                        : "Quem recebeu o e-mail de confirmação precisa clicar no botão dele para contar na meta.");
    }

    @Async
    public void metaNaoBatida(String para, String nome, ResumoReserva r) {
        enviar(para, "Sua reserva foi cancelada: a meta não bateu", "reserva-cancelada", link("/reservar"), null,
                "Não foi dessa vez, " + esc(primeiro(nome)),
                "O prazo terminou com <strong>" + r.confirmados() + " de " + r.meta() + "</strong> " + r.unidade() + ", então "
                        + "a reserva da mesa foi cancelada. Os amigos que já tinham confirmado não são avisados pelo site: dê um toque neles."
                        + (r.porIngresso() ? " Os ingressos retirados no Sympla continuam valendo para a entrada." : ""),
                detalhes(r.evento(), r.quando()), "FAZER OUTRA RESERVA", "A reserva não tem custo.");
    }

    @Async
    public void reservaCancelada(String para, String nome, ResumoReserva r, boolean peloCliente) {
        enviar(para, "Reserva cancelada no Boteco do Hudson", "reserva-cancelada", link("/reservar"), null,
                "Reserva cancelada",
                "Oi, " + esc(primeiro(nome)) + ". " + (peloCliente ? "Cancelamos sua reserva, como você pediu."
                        : "A casa precisou cancelar sua reserva.") + " O link de convite não funciona mais.",
                detalhes(r.evento(), r.quando()), "FAZER OUTRA RESERVA", "");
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
                "https://wa.me/55" + r.telefone(), null, titulo, texto,
                linha("Cliente", esc(r.cliente()) + (r.aniversario() ? " · aniversário 🎂" : ""))
                        + linha("WhatsApp", esc(r.telefone()))
                        + linha("Para", esc(para)) + linha("Quando", esc(r.quando()))
                        + linha("Pessoas", r.pessoas() + " lugares")
                        + linha(r.porIngresso() ? "Ingressos do Sympla" : "Confirmados", r.confirmados() + " de " + r.meta()),
                "CHAMAR O CLIENTE NO WHATSAPP",
                "Todas as reservas ficam no painel do site: " + esc(link("/dashboard")));
    }

    // ---------------------------------------------------------------- layout

    private void enviar(String para, String assunto, String tag, String url, String imagem,
                        String titulo, String texto, String blocoDetalhes, String botao, String rodape) {
        correio.enviar(new Email(para, limparAssunto(assunto),
                layout(titulo, texto, blocoDetalhes, botao, url, rodape, imagemAbsoluta(imagem)), url, tag));
    }

    /**
     * HTML de e-mail usa tabelas e estilos inline (Gmail/Outlook ignoram CSS externo).
     * Cores da marca: fundo madeira escura, botão brasa, destaque âmbar.
     */
    private String layout(String titulo, String texto, String detalhes, String botao, String url, String rodape, String banner) {
        String img = banner == null ? "" : """
                <tr><td><img src="%s" alt="" width="560" style="display:block;width:100%%;max-width:560px;height:auto;border:0"></td></tr>
                """.formatted(esc(banner));
        String blocoDetalhes = detalhes == null || detalhes.isBlank() ? "" : """
                <table width="100%%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;background:#2a1c12;border-radius:8px">
                  <tr><td style="padding:16px 18px">%s</td></tr></table>
                """.formatted(detalhes);
        return """
                <!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
                <meta name="color-scheme" content="dark light"><title>Boteco do Hudson</title></head>
                <body style="margin:0;background:#120c08;font-family:Arial,Helvetica,sans-serif">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background:#120c08;padding:28px 12px"><tr><td align="center">
                <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%%;background:#1e140d;border-radius:14px;overflow:hidden">
                  <tr><td style="background:#ff5a1f;background-image:linear-gradient(135deg,#ff4d1a,#ff7a1f 55%%,#ffb627);padding:18px 28px">
                    <span style="color:#160d07;font-weight:bold;letter-spacing:3px;font-size:13px">🍺 BOTECO DO HUDSON</span></td></tr>
                  %s
                  <tr><td style="padding:32px 28px 8px;color:#fbf4ea">
                    <h1 style="margin:0 0 14px;font-size:26px;line-height:1.2;color:#ffffff">%s</h1>
                    <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#d9cbb8">%s</p>
                    %s
                    <a href="%s" style="display:inline-block;background:#ff5a1f;color:#160d07;text-decoration:none;font-weight:bold;padding:15px 28px;border-radius:8px;letter-spacing:1px;font-size:14px">%s</a>
                    <p style="margin:26px 0 0;font-size:12px;line-height:1.5;color:#9b8a77;word-break:break-all">Se o botão não funcionar, copie e cole: %s</p>
                    <p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#9b8a77">%s</p>
                  </td></tr>
                  <tr><td style="padding:22px 28px 26px;border-top:1px solid #3a2717;color:#7d6c5b;font-size:11px;line-height:1.6">
                    Boteco do Hudson · e-mail automático, não responda.<br>
                    Seus dados são tratados conforme nossa <a href="%s" style="color:#c4b3a0">Política de Privacidade</a>.
                  </td></tr>
                </table></td></tr></table></body></html>
                """.formatted(img, titulo, texto, blocoDetalhes, esc(url), botao, esc(url), rodape, esc(link("/privacidade")));
    }

    private static String detalhes(String evento, String quando) {
        return (evento == null ? "" : linha("Evento", esc(evento))) + (quando == null ? "" : linha("Quando", esc(quando)))
                + linha("Onde", "Boteco do Hudson");
    }

    private static String linha(String rotulo, String valorHtml) {
        return "<p style=\"margin:0 0 8px;font-size:14px;color:#fbf4ea\"><span style=\"color:#ffb627;font-size:11px;letter-spacing:1px\">"
                + rotulo.toUpperCase() + "</span><br>" + valorHtml + "</p>";
    }

    private static String primeiro(String nome) {
        return nome == null || nome.isBlank() ? "" : nome.trim().split("\\s+")[0];
    }

    /** Assunto é texto puro: sem HTML e sem quebra de linha (evita injeção de cabeçalho). */
    private static String limparAssunto(String s) {
        return s.replaceAll("[\\r\\n]+", " ").trim();
    }

    private static String esc(String s) {
        return s == null ? "" : HtmlUtils.htmlEscape(s, "UTF-8");
    }
}
