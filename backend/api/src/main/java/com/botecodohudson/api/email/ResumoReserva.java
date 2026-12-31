package com.botecodohudson.api.email;

import com.botecodohudson.api.model.ReservaModel;
import com.botecodohudson.api.util.Datas;

/** Dados da reserva já copiados para os e-mails (o envio roda em outra thread, sem acesso ao banco). */
public record ResumoReserva(String cliente, String telefone, String evento, String quando, String imagem,
                            int pessoas, int confirmados, int meta, boolean aniversario, boolean exclusiva,
                            String prazo, String codigoConvite, boolean porIngresso, String linkIngressos) {

    /** "ingressos retirados" (evento do Sympla) ou "pessoas confirmadas". */
    public String unidade() {
        return porIngresso ? "ingressos retirados" : "pessoas confirmadas";
    }

    public static ResumoReserva de(ReservaModel r) {
        return new ResumoReserva(r.getNomeCliente(), r.getTelefone(), r.nomeEvento(), Datas.descrever(r),
                r.imagemDivulgacao(), r.getQuantidadePessoas(), r.getConfirmados(), r.getMetaMinima(),
                Boolean.TRUE.equals(r.getAniversario()), Boolean.TRUE.equals(r.getExclusiva()),
                Datas.diaEHora(r.getPrazoMeta()), r.getCodigoConvite(), r.isPorIngresso(), r.linkIngressos());
    }
}
