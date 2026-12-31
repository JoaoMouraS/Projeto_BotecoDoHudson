import { BOTECO } from "../../utils/boteco";
import Header from "../../components/Header/Header";
import "./Privacidade.css";

/*
 * Política de Privacidade (LGPD — Lei 13.709/2018).
 * ATENÇÃO: peça a revisão de um advogado.
 * Ao mudar o texto, atualize também VERSAO_PRIVACIDADE no backend (UsuarioController).
 */
const VERSAO = "31 de dezembro de 2026 (4ª versão do dia)";

export default function Privacidade() {
  return (
    <>
      <Header />
      <main className="privacidade">
        <span className="subtitle">LGPD</span>
        <h1>Política de <span className="text-orange">Privacidade.</span></h1>
        <p className="privacidade__versao">Versão de {VERSAO}</p>

        <section>
          <h2>1. Quem cuida dos seus dados</h2>
          <p>
            O controlador dos dados é o <strong>Boteco do Hudson</strong> ({BOTECO.razaoSocial}, CNPJ {BOTECO.cnpj}).
            Encarregado (DPO) e canal para assuntos de privacidade: <a href={`mailto:${BOTECO.emailPrivacidade}`}>{BOTECO.emailPrivacidade}</a>.
          </p>
        </section>

        <section>
          <h2>2. Quais dados coletamos e para quê</h2>
          <table>
            <thead><tr><th>Dado</th><th>Para quê</th><th>Base legal (LGPD art. 7º)</th></tr></thead>
            <tbody>
              <tr><td>Nome, e-mail e senha (guardada só como hash BCrypt, impossível de reverter)</td><td>Criar e proteger sua conta</td><td>Execução de contrato (V)</td></tr>
              <tr><td>WhatsApp e data de aniversário (opcionais)</td><td>Contato sobre a reserva e preencher formulários</td><td>Execução de contrato (V)</td></tr>
              <tr><td>Foto de perfil e foto de capa (opcionais)</td><td>Aparecer no link de convite que você compartilha</td><td>Consentimento (I) — você envia e pode remover</td></tr>
              <tr><td>Fotos tiradas nos nossos eventos</td><td>Mostrar as noites da casa e deixar você baixar as suas</td><td>Legítimo interesse (IX) — peça e nós tiramos</td></tr>
              <tr><td>Reservas: nome do responsável, WhatsApp, data, nº de pessoas, recado</td><td>Organizar sua mesa ou evento</td><td>Execução de contrato (V)</td></tr>
              <tr><td>Convidados: nome, e-mail e WhatsApp (opcional)</td><td>Confirmar presença e enviar o ingresso</td><td>Procedimentos a pedido do titular (V)</td></tr>
              <tr><td>Quantidade de ingressos do Sympla ligados ao seu e-mail</td><td>Saber se a mesa atingiu o mínimo para ser liberada</td><td>Execução de contrato (V)</td></tr>
              <tr><td>Endereço IP (só em memória, por poucos minutos)</td><td>Bloquear tentativas repetidas de senha e spam</td><td>Legítimo interesse — segurança (IX)</td></tr>
            </tbody>
          </table>
          <p>Não vendemos dados, não usamos para publicidade de terceiros e não fazemos perfilamento.</p>
        </section>

        <section>
          <h2>3. O que fica público</h2>
          <p>
            No link de convite aparecem apenas o <strong>primeiro nome</strong> e a foto de quem reservou, a foto de capa
            (se enviada), o recado e os <strong>primeiros nomes</strong> de quem confirmou presença. E-mails, WhatsApp e
            sobrenomes nunca aparecem. Os links e fotos usam códigos aleatórios impossíveis de adivinhar.
          </p>
          <p>
            As <strong>fotos dos eventos</strong> ficam na página <em>Fotos</em> e qualquer pessoa pode ver e baixar. Não escrevemos o nome
            de quem aparece e <strong>não usamos reconhecimento facial</strong>.
          </p>
        </section>

        <section>
          <h2>4. Com quem compartilhamos</h2>
          <p>
            Quando você reserva, cancela ou a turma confirma, o <strong>responsável pela casa</strong> recebe um e-mail com o nome e o
            WhatsApp de quem reservou, a data, o número de pessoas e quantas confirmaram. Os dados dos convidados não vão nesse aviso.
          </p>
          <ul>
            <li><strong>Neon</strong> — banco de dados onde as informações ficam guardadas, com criptografia (servidor na Virgínia, Estados Unidos).</li>
            <li><strong>Brevo</strong> — envio dos e-mails do site (confirmação, ingressos, troca de senha, avisos e lembretes da reserva).</li>
            <li><strong>Render</strong> — servidor onde o site roda, na Virgínia, Estados Unidos.</li>
            <li><strong>Sympla</strong> — lemos a agenda e a lista de ingressos dos nossos eventos para contar quantos estão no seu e-mail e no dos amigos que entraram na sua reserva. Guardamos só a quantidade, e não enviamos seus dados ao Sympla.</li>
          </ul>
          <p>
            Alguns desses serviços podem processar dados fora do Brasil. Nesses casos, a transferência segue o art. 33 da
            LGPD, com cláusulas contratuais de proteção de dados oferecidas pelos fornecedores.
          </p>
        </section>

        <section>
          <h2>5. Por quanto tempo guardamos</h2>
          <ul>
            <li>Conta: enquanto você quiser. Você pode excluí-la a qualquer momento em <em>Meu perfil</em>.</li>
            <li>Contas que nunca confirmaram o e-mail: apagadas em <strong>30 dias</strong>.</li>
            <li>Convites não confirmados: apagados quando o link vence (24 horas).</li>
            <li>Nome, e-mail e WhatsApp de convidados: anonimizados <strong>180 dias</strong> após a data da reserva.</li>
            <li>Fotos dos eventos: até a casa apagar o álbum ou alguém que aparece pedir a retirada.</li>
            <li>Reservas e fotos de capa: apagadas <strong>2 anos</strong> após a data da reserva.</li>
          </ul>
        </section>

        <section>
          <h2>6. Cookies</h2>
          <p>
            Usamos só cookies <strong>essenciais</strong>: <code>boteco_sessao</code> (manter você logado, protegido contra
            leitura por scripts) e <code>XSRF-TOKEN</code> (proteção contra ataques de falsificação). Não usamos cookies de
            propaganda nem de rastreamento.
          </p>
        </section>

        <section>
          <h2>7. Seus direitos (LGPD art. 18)</h2>
          <ul>
            <li><strong>Acesso e portabilidade:</strong> baixe todos os seus dados em <em>Meu perfil → Baixar meus dados</em>.</li>
            <li><strong>Correção:</strong> edite seus dados em <em>Meu perfil</em>.</li>
            <li><strong>Exclusão:</strong> <em>Meu perfil → Excluir minha conta</em> apaga conta, fotos e reservas.</li>
            <li><strong>Revogar consentimento das fotos:</strong> remova a foto a qualquer momento.</li>
            <li><strong>Apareceu numa foto de evento e não quer?</strong> Abra a foto e toque em <em>Pedir para tirar do site</em>, ou escreva para o encarregado.</li>
            <li>Para qualquer outro pedido ou dúvida, fale com o encarregado pelo e-mail acima. Você também pode reclamar à ANPD.</li>
          </ul>
        </section>

        <section>
          <h2>8. Segurança</h2>
          <p>
            Senhas com hash BCrypt, conexão criptografada (HTTPS), sessão em cookie protegido, limite de tentativas de login,
            confirmação de e-mail por link e banco de dados sem acesso público. Em caso de incidente de segurança que
            possa causar risco a você, avisaremos você e a ANPD conforme a lei.
          </p>
        </section>
      </main>
    </>
  );
}
