package com.botecodohudson.api.email;

/**
 * Mensagem pronta para envio (dados já copiados: nada de entidade JPA em outra thread).
 *
 * @param tag categoria do e-mail. Vai no cabeçalho X-Mailin-Tag, que o Brevo usa para
 *            separar estatísticas e logs por tipo (verificacao, senha, convite, ingresso...).
 */
public record Email(String para, String assunto, String html, String linkPrincipal, String tag) {
}
