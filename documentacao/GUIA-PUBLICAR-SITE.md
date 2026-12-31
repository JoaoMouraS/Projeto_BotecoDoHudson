# Guia: colocar o site no ar (botecodohudson.com.br)

Checklist na ordem certa. Cada passo diz **o que fazer** e **por quê**.
Marque `[x]` conforme for terminando.

Arquitetura final:

```
celular/navegador ──HTTPS──▶ botecodohudson.com.br (Render: site + API num serviço só)
                                     │
                                     ├──SSL──▶ Neon (PostgreSQL)
                                     ├──SMTP─▶ Brevo (e-mails)
                                     └──HTTPS▶ Sympla (agenda de eventos, só leitura)
```

Tempo estimado: 1h30 de trabalho + espera do DNS (até 2h).

---

## 1. GitHub (limpeza já feita, falta o acabamento)

O histórico foi reescrito em 24/12/2026 (sem `.env`, sem senhas antigas). Falta:

- [ ] **Secret scanning e Push protection:** no repositório → **Settings → Code security**
      → ativar *Secret scanning* e *Push protection*.
      *Por quê:* o GitHub passa a bloquear o push se alguém tentar enviar uma senha ou chave.
- [ ] **Cópias antigas no GitHub:** abrir chamado em **support.github.com** → "Remove sensitive
      data", informando o repositório `Projeto_BotecoDoHudson` e pedindo a remoção das
      referências antigas (o PR #1 ainda aponta para commits antigos).
      *Por quê:* o force push troca os branches, mas o GitHub guarda cópias de PRs em cache.
- [ ] **Backups locais:** quando o site estiver no ar e tudo certo, apague em `Documentos/Projetos/`
      os arquivos `BotecoDoHudson-BACKUP-antes-limpeza.bundle` e `BotecoDoHudson-env-backup.txt`.
      *Por quê:* o `.bundle` ainda contém as senhas antigas.
- [ ] **Senha antiga:** se você usou `senha123` (ou a senha antiga do admin) em qualquer outro
      lugar, troque lá.
- [ ] **2FA no GitHub:** Settings → Password and authentication → Two-factor authentication.

---

## 2. Banco de dados no Neon

- [ ] **Criar a conta** em **neon.com** (pode entrar com o GitHub, que já tem 2FA).
- [ ] **Criar o projeto:**
  - Name: `boteco-do-hudson`
  - Postgres version: **17** (a mesma dos testes do projeto)
  - Cloud: **AWS**, Region: **US East 1 (N. Virginia)**
  - *Por quê Virgínia e não São Paulo:* o banco precisa ficar perto do **servidor do site**, e o
    Render (passo 4) não tem servidor no Brasil. Com banco em SP e site nos EUA, cada consulta
    atravessaria o continente e o site ficaria lento. A LGPD permite (veja o guia de LGPD).
- [ ] **Copiar a conexão:** no painel do projeto → **Connect**.
  - Branch `main`, Database `neondb`, Role `neondb_owner`.
  - **Desligue "Connection pooling"** (o endereço NÃO pode ter `-pooler`).
    *Por quê:* o pooler do Neon funciona em "modo transação", que quebra o Flyway (ele usa uma
    trava de sessão para criar as tabelas). O site usa no máximo 5 conexões, então a conexão
    direta sobra.
  - Vai aparecer algo assim:
    `postgresql://neondb_owner:SENHA@ep-abc-123.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`
- [ ] **Colocar no `backend/api/.env`** (separando em 3 partes — o Java usa formato JDBC):
  ```
  DB_URL=jdbc:postgresql://ep-abc-123.us-east-1.aws.neon.tech/neondb?sslmode=require
  DB_USER=neondb_owner
  DB_PASSWORD=SENHA
  ```
  Ou seja: troque `postgresql://usuario:senha@` por `jdbc:postgresql://` e deixe só
  `?sslmode=require` no final.
- [ ] **Testar no computador:**
  ```bash
  cd backend/api && ./mvnw spring-boot:run
  ```
  No log deve aparecer `Successfully applied 3 migrations` e o admin sendo criado.
  Abra **Tables** no painel do Neon → schema `boteco`: as tabelas estão lá.
- [ ] **Segurança no Neon:** Data API desligada, Neon Auth desligado, 2FA na conta.
      Detalhes e o porquê: [guia de segurança, parte 2](GUIA-EMAIL-SEGURANCA-LGPD.md#parte-2--banco-de-dados-neon-sem-vazamento).

**Sobre o plano grátis:** são 100 horas de computação por mês e o banco "dorme" depois de
5 min sem uso (acorda sozinho em ~1 s na próxima visita). O site já foi ajustado para deixar
o banco dormir: fecha conexões paradas, sincroniza o Sympla de hora em hora só das 8h às 23h e
só verifica mesas e ingressos de 15 em 15 minutos, das 9h à 0h45. Olhe **Usage** no painel uma vez por semana no
primeiro mês. Se chegar perto do limite, o plano pago (Launch) cobra só o que usar.

### 2.1 Apagar o projeto antigo do Supabase

- [ ] Em supabase.com → projeto antigo → **Settings → General → Delete project**.
  *Por quê:* ele tem contas de teste com e-mails (dado pessoal, LGPD) e um Storage que aceitava
  upload de qualquer pessoa. Antes de apagar, confirme que nada mais usa a tabela
  `gallery_photos` de lá.

---

## 3. Domínio no Registro.br (ligar o DNS)

**Feito em 31/12/2026:** o domínio já usa os servidores do Registro.br (`b.sec.dns.br` /
`c.sec.dns.br`) no modo avançado, e os registros do Brevo (passo 5) estão publicados.

- [x] registro.br → **botecodohudson.com.br** → seção **DNS** → **Configurar zona DNS**
      (modo avançado).
- [x] Registros do site: `A` (nome em branco) → `216.24.57.1` e `CNAME` `www` → `boteco-do-hudson.onrender.com`.

**Regra de ouro no Registro.br:** no campo **nome**, coloque só a parte antes do domínio.
O Registro.br completa o resto sozinho.

| O serviço mostra | No Registro.br vai |
|---|---|
| `brevo1._domainkey.botecodohudson.com.br` | `brevo1._domainkey` |
| `_dmarc.botecodohudson.com.br` | `_dmarc` |
| `www.botecodohudson.com.br` | `www` |
| `botecodohudson.com.br` ou `@` | deixe em branco |

---

## 4. Hospedagem no Render

O `Dockerfile` na raiz já monta tudo: compila o React, embute no Spring e roda com usuário
sem privilégios. Site e API ficam no mesmo endereço (necessário para o login por cookie).

**Feito em 31/12/2026:** serviço `boteco-do-hudson` no ar em https://boteco-do-hudson.onrender.com,
no plano grátis, com as variáveis e os domínios cadastrados. Todo push na `main` publica sozinho.
A mesma conta tem a API do Kjerne, e os dois dividem as 750 horas grátis do mês.

Para refazer do zero, um dia:

- [x] **Conta:** render.com → entrar com o GitHub. Falta confirmar se o 2FA está ligado.
- [x] **New → Web Service** → escolher o repositório `Projeto_BotecoDoHudson`, branch `main`.
  - Language/Runtime: **Docker** (detecta o `Dockerfile` sozinho)
  - Region: **Virginia (US East)** — mesma região do Neon
  - Instance type: **Free** (decidido em 31/12/2026)
    *O que muda no grátis:* o servidor desliga após 15 min sem visita, e a visita seguinte espera
    ele ligar. As rotinas automáticas (reservas vencidas, lembrete da meta, Sympla, limpeza da LGPD) rodam toda vez
    que ele liga (`TarefasAoLigar`), além do horário marcado.
    *Para sair do grátis:* Settings → Instance Type → **Starter** (cerca de US$ 7/mês; confira o
    valor). A mudança é manual: o Render não troca de plano sozinho.
  - Health Check Path: `/`
- [x] **Variáveis de ambiente** (Environment → Add from .env, ou uma por uma).
      As mesmas do seu `backend/api/.env`, com estas diferenças:
  ```
  APP_URL=https://botecodohudson.com.br
  JWT_SECRET=<gere um NOVO: openssl rand -base64 48>
  ADMIN_PASSWORD=<senha forte, 12+ caracteres, diferente da do computador>
  ```
  E mais uma, que recebe os avisos de reserva (nova, confirmada, perto do prazo, cancelada):
  ```
  DONO_EMAIL=<e-mail do dono da casa>
  ```
  Sem ela o site funciona igual, só não avisa ninguém da casa.
  *Por quê um JWT novo:* se o do computador vazar, não dá acesso ao site de verdade.
  **Nunca** suba o arquivo `.env` em lugar nenhum: copie os valores para o painel.
- [x] **Deploy:** clique em Create. O primeiro build leva uns 5–10 min. No log, espere
      `Started ApiApplication`. Teste no endereço provisório `https://<nome>.onrender.com`.
- [x] **Domínio:** Settings → **Custom Domains** → adicione `botecodohudson.com.br` e
      `www.botecodohudson.com.br`. O Render mostra os registros a criar:
  - `botecodohudson.com.br` → registro **A** com o IP que o Render mostrar (nome em branco)
  - `www` → registro **CNAME** para `<nome>.onrender.com`

  Crie os dois na zona do Registro.br (passo 3). Depois que o DNS propagar, o Render emite o
  certificado HTTPS sozinho (cadeado no navegador).

---

## 5. E-mails no Brevo

Passo a passo completo (conta, remetente, chave SMTP): [guia de e-mail, parte 1](GUIA-EMAIL-SEGURANCA-LGPD.md#parte-1--e-mails-com-o-brevo).
**Feito em 31/12/2026:**

- [x] Domínio `botecodohudson.com.br` autenticado (TXT `brevo-code`, dois CNAME de DKIM e TXT `_dmarc`).
- [x] Remetente `Boteco do Hudson` / `nao-responda@botecodohudson.com.br`.
- [x] Chave SMTP `site-boteco` gravada no `backend/api/.env`.

**Feito na publicação (31/12/2026):**

- [x] Copiar as variáveis `MAIL_*` do `.env` para o Render. A porta é **2525**:
      o plano grátis do Render bloqueia a 587, e o Brevo aceita as duas.
- [x] **Autorizar os IPs do Render no Brevo** (`74.220.49.0/24` e `74.220.57.0/24`): Security → Authorized IPs → Authorize IP addresses.
      O bloqueio de IP está ligado para as chaves SMTP. Sem isso, o envio falha com
      `525 5.7.1 Unauthorized IP address`. No Render, os IPs ficam no botão **Connect** do serviço,
      em **Outbound IP Addresses**.

**Cuidados:**
- A chave SMTP vence em **31/12/2027**, ou antes, se ficar **90 dias sem enviar nada**. Quando
  vencer, gere outra em SMTP & API e troque o `MAIL_PASSWORD`.
- O IP de casa muda de tempos em tempos. Se os testes no computador voltarem a dar erro 525,
  autorize o IP novo.

- [ ] Deixe o **click tracking desligado** nos e-mails transacionais.

**Caixa de entrada:** `nao-responda@` não precisa existir para enviar. Mas, para *receber*
e-mails (ex.: `contato@` ou o e-mail de privacidade da LGPD), o domínio precisa de um serviço
de e-mail (Zoho Mail tem plano grátis; Google Workspace é pago), que vai adicionar registros MX
na mesma zona. Enquanto isso, use um e-mail que você já lê.

---

## 6. LGPD: o que só você pode preencher

**Preenchido em 31/12/2026:** razão social, CNPJ, e-mail de privacidade, banco e hospedagem.
O e-mail de privacidade (`frontend/src/utils/boteco.js`) precisa ser uma caixa que alguém lê.

- [ ] Se mudar o texto de `Privacidade.jsx`, atualize a data no topo da página e `VERSAO_PRIVACIDADE` no `UsuarioController.java`
      (ex.: a data do dia), faça commit e push: o Render publica sozinho.
- [ ] Peça para um advogado revisar a política antes de divulgar o site.

---

## 7. Teste final (no celular, fora do Wi-Fi de casa)

- [ ] `https://botecodohudson.com.br` abre com cadeado.
- [ ] Criar conta → e-mail de confirmação chega (olhe o spam na primeira vez).
- [ ] Reservar mesa num evento do Sympla → e-mail com o link chega.
- [ ] Mandar o link do convite num grupo do WhatsApp → aparece a prévia com foto e título.
- [ ] Abrir o link em outro celular → retirar convite → e-mail do ingresso chega.
- [ ] "Esqueci a senha" funciona.
- [ ] No navegador do computador: F12 → Application → Cookies → `boteco_sessao` com
      **HttpOnly** e **Secure** marcados.
- [ ] Brevo → Transactional → Logs: os envios aparecem como entregues.

Se algo falhar: Render → **Logs**. Os erros do site aparecem ali (sem senhas).
