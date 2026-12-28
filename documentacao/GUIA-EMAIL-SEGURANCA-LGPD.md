# Guia: e-mails (Brevo), segurança do banco (Neon) e LGPD

Guia prático do Boteco do Hudson. Cada seção explica **o que fazer** e **por quê**.

---

## Parte 1 — E-mails com o Brevo

O site já monta os e-mails (visual da marca, botão, banner do evento ou da capa do
aniversário, rodapé com privacidade). O Brevo só **entrega**. Tipos de e-mail que o site envia:

| Etiqueta (tag) | Quando sai | Para quem |
|---|---|---|
| `verificacao` | Cadastro / "reenviar link" | Quem criou a conta |
| `senha` | "Trocar senha" no perfil ou "Esqueci a senha" | Dono da conta |
| `reserva` | Reserva criada, com o link para mandar no grupo do WhatsApp | Anfitrião |
| `convite` | Amigo retirou convite: link para confirmar presença | Convidado |
| `ingresso` | Presença confirmada: ingresso com QR code | Convidado |
| `mesa-liberada` | Meta de confirmados atingida | Anfitrião |

Cada e-mail sai com o cabeçalho `X-Mailin-Tag`. No Brevo dá para filtrar relatórios e logs
por essa etiqueta: é isso que deixa tudo **organizado**.

### Passo 1 — Domínio próprio (recomendado)

Por quê: e-mail enviado "em nome de" `@gmail.com` por outro serviço costuma cair no spam
ou ser recusado. Com um domínio seu (ex.: `botecodohudson.com.br`, cerca de R$ 40/ano no
Registro.br) os e-mails chegam na caixa de entrada e parecem profissionais.

### Passo 2 — Criar a conta

1. Crie a conta em **brevo.com** (o plano grátis envia até 300 e-mails por dia).
2. Ative a **verificação em duas etapas** (menu do seu perfil → Segurança).

### Passo 3 — Autenticar o domínio (SPF, DKIM, DMARC)

1. Menu do perfil → **Senders, Domains & Dedicated IPs** → aba **Domains** → **Add a domain**.
2. O Brevo mostra registros DNS: um código do Brevo (TXT), DKIM e DMARC.
3. No painel onde você comprou o domínio (Registro.br, Cloudflare...), crie esses registros
   **exatamente** como o Brevo mostrar.
4. Volte ao Brevo e clique em **Authenticate**. Pode levar de minutos a algumas horas.

O que cada um faz:
- **DKIM**: assina o e-mail, provando que saiu mesmo do seu domínio.
- **SPF**: lista quem pode enviar em nome do domínio.
- **DMARC**: diz ao Gmail e ao Outlook o que fazer com e-mails falsificados. Comece com
  `p=none` e, depois de uns dias sem problemas, troque para `p=quarantine`.

### Passo 4 — Remetente

Aba **Senders** → **Add a sender**:
- Nome: `Boteco do Hudson`
- E-mail: `nao-responda@seu-dominio.com.br` (ou `contato@`, se quiser receber respostas)

### Passo 5 — Chave SMTP

1. Menu do perfil → **SMTP & API** → aba **SMTP** → **Generate a new SMTP key**.
2. Copie a chave **na hora**: ela só aparece uma vez. Trate como senha.
3. Anote o **login SMTP** que aparece na tela (algo como `xxxxxx@smtp-brevo.com`).

### Passo 6 — Configurar no projeto

No `backend/api/.env` (e, em produção, nas variáveis da hospedagem):

```
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME=<login SMTP do passo 5>
MAIL_PASSWORD=<chave SMTP do passo 5>
MAIL_FROM=Boteco do Hudson <nao-responda@seu-dominio.com.br>
APP_URL=https://seu-dominio.com.br     # em dev: http://localhost:5173
```

> O `MAIL_FROM` precisa ser o mesmo remetente cadastrado no passo 4.
> O `APP_URL` define para onde os botões dos e-mails apontam.

### Passo 7 — Testar e acompanhar

1. Rode o backend e crie uma conta com seu e-mail: o e-mail de confirmação deve chegar.
2. No Brevo: **Transactional → Logs** mostra cada envio (entregue, aberto, rejeitado).
3. **Transactional → Statistics**: filtre por **tag** (`ingresso`, `convite`...) para ver,
   por exemplo, quantos ingressos foram enviados na semana.

**Dica de segurança:** se o Brevo oferecer "click tracking" (rastreamento de cliques), deixe
**desligado** para os e-mails transacionais. Com ele ligado, os links de confirmação e de
troca de senha passam pelos servidores do Brevo antes de chegar ao site.

---

## Parte 2 — Banco de dados (Neon) sem vazamento

O passo a passo de criação do banco está no
[guia de publicação](GUIA-PUBLICAR-SITE.md#2-banco-de-dados-no-neon). Aqui fica o **porquê** de cada proteção.

### Como o site já protege o banco

- O navegador **nunca** fala com o banco. Só o backend (Spring) conecta, com usuário e senha
  que ficam no `.env` (no computador) e nas variáveis da hospedagem (em produção).
- A conexão é sempre criptografada (`sslmode=require`; o Neon nem aceita sem SSL).
- As tabelas ficam no schema `boteco`, criadas e versionadas pelo Flyway
  (`backend/api/src/main/resources/db/migration`). Ninguém cria tabela "na mão".
- RLS (Row Level Security) está ligado nas tabelas, sem regras de acesso: se um dia alguém ligar
  uma API pública no banco por engano, nenhuma linha sai.
- Senhas dos usuários ficam só em hash BCrypt. Fotos são reprocessadas (sem GPS/metadados).

### O que configurar (e manter) no Neon

| Onde | O que fazer | Por quê |
|---|---|---|
| Conta | Ativar verificação em duas etapas (ou entrar pelo GitHub com 2FA) | Quem entra na conta vê todos os dados |
| Project settings → **Data API** | Deixar **desligada** | É uma API REST pública do banco; o site não usa |
| **Neon Auth** | Não ativar | O login do site é próprio (backend) |
| Roles | Uma só role (`neondb_owner`), senha só no `.env` e na hospedagem | Menos senhas = menos vazamento |
| Roles → **Reset password** | Usar se a senha aparecer em print, chat ou commit | A senha antiga para de funcionar na hora |
| **Branches** | Não criar branch do banco de produção para testes | Branch copia os dados pessoais dos clientes |
| **Usage** | Olhar uma vez por semana no 1º mês | O plano grátis tem 100 horas de computação/mês |
| Settings → **IP Allow** (planos pagos) | Liberar só o IP da hospedagem | Camada extra; exige plano pago e IP fixo |

### Backups

No Neon, o "backup" é o **histórico de restauração** (restore window): dá para voltar o banco
para um momento do passado dentro dessa janela. No plano grátis a janela é curta (horas).
Quando o site tiver clientes de verdade, vale subir para um plano pago com janela maior, ou
fazer um `pg_dump` semanal guardado em local seguro (criptografado: ele contém dados pessoais).

### Região (LGPD)

O banco deve ficar **perto da hospedagem**, não do cliente: cada página faz várias consultas,
e com o banco em São Paulo e o servidor nos EUA cada consulta atravessa o continente.
Como as hospedagens simples (Render, Railway) não têm servidor no Brasil, o recomendado é
**banco e site nos EUA (Virgínia)**. A LGPD permite isso (art. 33), desde que a Política de
Privacidade informe — a página `/privacidade` já tem o parágrafo sobre transferência internacional.

---

## Parte 3 — LGPD no site

| Exigência | Como o site atende |
|---|---|
| Transparência (art. 6º, 9º) | Página **/privacidade** com dados, finalidades, bases legais, prazos e contato |
| Consentimento registrado | Cadastro exige "Li e aceito"; guarda **data e versão** do aceite |
| Minimização (art. 6º, III) | WhatsApp, aniversário e fotos são opcionais; o link público mostra só primeiros nomes |
| Acesso e portabilidade (art. 18) | Perfil → **Baixar meus dados** (arquivo JSON) |
| Correção (art. 18) | Perfil → Meus dados |
| Eliminação (art. 18) | Perfil → **Excluir minha conta** (apaga conta, fotos e reservas) |
| Retenção limitada (art. 15/16) | Rotina diária apaga ou anonimiza dados antigos (prazos abaixo) |
| Segurança (art. 46) | BCrypt, HTTPS, cookie HttpOnly, CSRF, limite de tentativas, banco fechado, fotos sem metadados |
| Cookies | Só essenciais (sessão e proteção CSRF): não precisa de banner |

Prazos (configuráveis em `application.properties`, prefixo `app.lgpd`):
- conta que nunca confirmou o e-mail: apagada em 30 dias;
- convite não confirmado: apagado quando o link vence;
- nome, e-mail e WhatsApp de convidados: anonimizados 180 dias após a reserva;
- reservas e fotos de capa: apagadas 2 anos após a data.

**O que só você pode fazer:**
1. Preencher os campos `[PREENCHER]` da Política de Privacidade
   (`frontend/src/pages/Privacidade/Privacidade.jsx`): razão social, CNPJ, e-mail do
   encarregado, região do banco e hospedagem.
2. Pedir para um advogado revisar o texto antes de publicar. Este guia não é parecer jurídico.
3. Ao mudar o texto da política, atualizar `VERSAO_PRIVACIDADE` no `UsuarioController`.
4. Ter um plano de incidente: se houver vazamento com risco aos titulares, comunicar a ANPD
   e as pessoas afetadas (art. 48).

---

## Parte 4 — GitHub

Em 24/12/2026 o histórico do repositório foi limpo com `git filter-repo`:
- o `backend/api/.env` foi removido de **todos** os commits;
- a senha antiga do admin, o segredo antigo do JWT e o e-mail pessoal viraram `***REMOVIDO***`.

Nenhum segredo **atual** (senha do banco, JWT, token do Sympla) chegou a ir para o git.

Cuidados que continuam valendo:
- se você usou a senha antiga do admin em **qualquer outro lugar** (e-mail, redes sociais), troque lá;
- ative em **Settings → Code security** o *Secret scanning* e o *Push protection*: o GitHub
  bloqueia o push se você tentar enviar uma senha ou chave;
- quem já tinha clonado o projeto precisa clonar de novo (os commits mudaram de código);
- o GitHub ainda pode guardar cópias antigas por algum tempo (cache de pull requests). Para
  apagar de vez, abra um chamado em **support.github.com** → "Remove sensitive data" e informe
  os commits antigos.
