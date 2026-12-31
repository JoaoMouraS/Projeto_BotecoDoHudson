// Dados da casa num lugar só: mudou aqui, muda no site inteiro.
export const BOTECO = {
  cidade: "Belo Horizonte",
  desde: 1970,
  endereco: "Rua Demiza, 468",
  bairro: "Indústrias II, Barreiro",
  cidadeUf: "Belo Horizonte, MG",
  cep: "30514-020",
  telefones: ["(31) 98743-0786", "(31) 98488-3628"],
  // WhatsApp do Hudson: reservas pequenas (menos gente que o mínimo do site) e conversa direta.
  whatsappReservas: "(31) 98743-0786",
  emailPrivacidade: "botecodohudsonbth@gmail.com",
  instagram: "botecodohudson",
  razaoSocial: "Hudson Fernando dos Santos",
  cnpj: "28.569.356/0001-60",
  noites: [
    { dia: "Domingo", nome: "Domingão do Boteco", horario: "17h às 00h" },
    { dia: "Segunda", nome: "Segunda de Primeira", horario: "19h às 01h" },
  ],
};

export const LINK_MAPA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `Boteco do Hudson, ${BOTECO.endereco}, ${BOTECO.cidadeUf}, ${BOTECO.cep}`,
)}`;

export const LINK_INSTAGRAM = `https://www.instagram.com/${BOTECO.instagram}/`;

/** "(31) 98743-0786" -> "tel:+5531987430786" */
export const linkTelefone = (telefone) => `tel:+55${telefone.replace(/\D/g, "")}`;

/** Abre a conversa no WhatsApp já com a mensagem escrita. */
export const linkWhatsApp = (telefone, texto) =>
  `https://wa.me/55${telefone.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
